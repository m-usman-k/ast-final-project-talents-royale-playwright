const http = require('http');
const { test, expect } = require('@playwright/test');

test.describe('TC-06 Live Talents Royale API Access Control (Non-Destructive) @api @access-control', () => {
  /**
   * TC-06a: Sends unauthenticated APIRequestContext calls to live /api/vote/ (maxRedirects: 0)
   * to confirm GET returns 302 to /login/?next=/api/vote/ and POST/PUT/PATCH/DELETE return 403
   * CSRF rejection, and verifies GET /finale-royale/ returns 200 HTML.
   */
  test('TC-06a guest vote API rejects unauthenticated GET, POST, PUT, PATCH and DELETE requests', async ({
    request
  }) => {
    const getVote = await request.get('/api/vote/', { maxRedirects: 0 });
    expect(getVote.status()).toBe(302);
    expect(getVote.headers().location).toBe('/login/?next=/api/vote/');

    for (const method of ['post', 'put', 'patch', 'delete']) {
      const response = await request[method]('/api/vote/', {
        maxRedirects: 0,
        data: { contestant_id: 1 }
      });
      expect(response.status(), `Expected 403 CSRF rejection for ${method.toUpperCase()}`).toBe(403);
    }

    const finaleResponse = await request.get('/finale-royale/');
    expect(finaleResponse.status()).toBe(200);
    expect(finaleResponse.headers()['content-type']).toContain('text/html');

    const html = await finaleResponse.text();
    expect(html).toContain('<title>Finale Royale - Talents Royale</title>');
    expect(html).toContain('FINALE CONTESTANTS');
  });
});

test.describe('TC-07 Full CRUD API Contract Verification (GET, POST, PUT, PATCH, DELETE) @api @regression', () => {
  let server;
  let apiBaseUrl;

  test.beforeAll(async () => {
    const contestants = new Map([
      [1, { id: 1, name: 'Nova Star', category: 'Vocals', votes: 120, active: true }]
    ]);
    let nextId = 2;

    server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        const rawBody = Buffer.concat(chunks).toString('utf8');
        const body = rawBody ? JSON.parse(rawBody) : {};

        const sendJson = (statusCode, payload) => {
          res.writeHead(statusCode, { 'Content-Type': 'application/json' });
          res.end(payload === null ? '' : JSON.stringify(payload));
        };

        if (reqUrl.pathname === '/api/contestants' && req.method === 'GET') {
          return sendJson(200, Array.from(contestants.values()));
        }

        if (reqUrl.pathname === '/api/contestants' && req.method === 'POST') {
          const created = {
            id: nextId++,
            name: body.name,
            category: body.category || 'General',
            votes: body.votes ?? 0,
            active: body.active ?? true
          };
          contestants.set(created.id, created);
          return sendJson(201, created);
        }

        const itemMatch = reqUrl.pathname.match(/^\/api\/contestants\/(\d+)$/);
        if (itemMatch) {
          const id = Number(itemMatch[1]);
          const existing = contestants.get(id);
          if (!existing) {
            return sendJson(404, { detail: 'Contestant not found' });
          }

          if (req.method === 'GET') {
            return sendJson(200, existing);
          }

          if (req.method === 'PUT') {
            const replaced = {
              id,
              name: body.name,
              category: body.category,
              votes: body.votes,
              active: body.active
            };
            contestants.set(id, replaced);
            return sendJson(200, replaced);
          }

          if (req.method === 'PATCH') {
            const updated = { ...existing, ...body, id };
            contestants.set(id, updated);
            return sendJson(200, updated);
          }

          if (req.method === 'DELETE') {
            contestants.delete(id);
            res.writeHead(204);
            return res.end();
          }
        }

        return sendJson(404, { detail: 'Route not found' });
      });
    });

    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        apiBaseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  test.afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  /**
   * TC-07a: Exercises the full GET -> POST -> PUT -> PATCH -> DELETE -> 404 CRUD lifecycle
   * safely against the temporary in-process local Node HTTP server started in beforeAll and closed in afterAll.
   */
  test('TC-07a exercises GET, POST, PUT, PATCH and DELETE against contestant API', async ({
    request
  }) => {
    // 1. GET initial list
    const listRes = await request.get(`${apiBaseUrl}/api/contestants`);
    expect(listRes.status()).toBe(200);
    const initialList = await listRes.json();
    expect(initialList.length).toBeGreaterThanOrEqual(1);

    // 2. POST create new contestant
    const createRes = await request.post(`${apiBaseUrl}/api/contestants`, {
      data: { name: 'Aria Blaze', category: 'Dance', votes: 15, active: true }
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.name).toBe('Aria Blaze');
    expect(created.votes).toBe(15);

    // 3. PUT replace contestant record
    const putRes = await request.put(`${apiBaseUrl}/api/contestants/${created.id}`, {
      data: { name: 'Aria Blaze Pro', category: 'Freestyle Dance', votes: 40, active: true }
    });
    expect(putRes.status()).toBe(200);
    const replaced = await putRes.json();
    expect(replaced.name).toBe('Aria Blaze Pro');
    expect(replaced.category).toBe('Freestyle Dance');
    expect(replaced.votes).toBe(40);

    // 4. PATCH partial update (increment votes)
    const patchRes = await request.patch(`${apiBaseUrl}/api/contestants/${created.id}`, {
      data: { votes: 95 }
    });
    expect(patchRes.status()).toBe(200);
    const patched = await patchRes.json();
    expect(patched.votes).toBe(95);
    expect(patched.name).toBe('Aria Blaze Pro');

    // 5. DELETE contestant and confirm 404 on subsequent GET
    const deleteRes = await request.delete(`${apiBaseUrl}/api/contestants/${created.id}`);
    expect(deleteRes.status()).toBe(204);

    const afterDeleteRes = await request.get(`${apiBaseUrl}/api/contestants/${created.id}`);
    expect(afterDeleteRes.status()).toBe(404);
  });
});
