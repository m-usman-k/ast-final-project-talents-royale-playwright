const http = require('http');
const { test, expect } = require('@playwright/test');

test.describe('Live HTTP Health, Auth Guards & Local CRUD Edge Cases @api @regression', () => {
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

          if (req.method === 'GET') return sendJson(200, existing);
          if (req.method === 'PUT') {
            const replaced = { id, ...body };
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
        apiBaseUrl = `http://127.0.0.1:${server.address().port}`;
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
   * TC-24: Verifies all 4 core public routes (/, /finale-royale/, /login/, /signup/)
   * return HTTP 200 with text/html content-type and non-trivial HTML body size.
   */
  test('TC-24 live core pages return 200 text/html responses', async ({ request }) => {
    for (const routePath of ['/', '/finale-royale/', '/login/', '/signup/']) {
      const res = await request.get(routePath);
      expect(res.status(), `Status for ${routePath}`).toBe(200);
      expect(res.headers()['content-type']).toContain('text/html');
      const body = await res.text();
      expect(body.length).toBeGreaterThan(500);
    }
  });

  /**
   * TC-25: Sends unauthenticated GET requests to /profile and /profile?tab=settings
   * (maxRedirects: 0) and confirms both return 302 redirecting to /login/?next=...
   */
  test('TC-25 unauthenticated /profile endpoints redirect 302 to login', async ({ request }) => {
    const profileRes = await request.get('/profile', { maxRedirects: 0 });
    expect(profileRes.status()).toBe(302);
    expect(profileRes.headers().location).toMatch(/\/login\/?\?next=\/profile/);

    const settingsRes = await request.get('/profile?tab=settings', { maxRedirects: 0 });
    expect(settingsRes.status()).toBe(302);
    expect(settingsRes.headers().location).toMatch(/\/login\/?\?next=\/profile/);
  });

  /**
   * TC-26: Sends a GET request to an unknown live URL and confirms HTTP 404 is returned.
   */
  test('TC-26 unknown live route returns HTTP 404 via APIRequestContext', async ({ request }) => {
    const res = await request.get('/non-existent-qa-route-404/');
    expect(res.status()).toBe(404);
  });

  /**
   * TC-27: Exercises negative 404 handling on the local CRUD server by sending GET, PUT, PATCH,
   * and DELETE to a non-existent contestant ID (/api/contestants/9999).
   */
  test('TC-27 local CRUD API returns 404 for GET, PUT, PATCH, and DELETE on missing ID', async ({
    request
  }) => {
    const missingUrl = `${apiBaseUrl}/api/contestants/9999`;

    expect((await request.get(missingUrl)).status()).toBe(404);
    expect((await request.put(missingUrl, { data: { name: 'None' } })).status()).toBe(404);
    expect((await request.patch(missingUrl, { data: { votes: 1 } })).status()).toBe(404);
    expect((await request.delete(missingUrl)).status()).toBe(404);
  });

  /**
   * TC-28: Creates two contestants via POST on the local CRUD server, verifies unique IDs
   * and incremented list count via GET, then deletes both (204) and confirms count returns to baseline.
   */
  test('TC-28 local CRUD API supports creating multiple records and restoring baseline', async ({
    request
  }) => {
    const initialList = await (await request.get(`${apiBaseUrl}/api/contestants`)).json();
    const initialCount = initialList.length;

    const first = await (
      await request.post(`${apiBaseUrl}/api/contestants`, {
        data: { name: 'Luna Wave', category: 'Music', votes: 30, active: true }
      })
    ).json();
    const second = await (
      await request.post(`${apiBaseUrl}/api/contestants`, {
        data: { name: 'Kai Pulse', category: 'Comedy', votes: 45, active: true }
      })
    ).json();

    expect(first.id).not.toBe(second.id);

    const afterCreate = await (await request.get(`${apiBaseUrl}/api/contestants`)).json();
    expect(afterCreate.length).toBe(initialCount + 2);

    expect((await request.delete(`${apiBaseUrl}/api/contestants/${first.id}`)).status()).toBe(204);
    expect((await request.delete(`${apiBaseUrl}/api/contestants/${second.id}`)).status()).toBe(204);

    const afterCleanup = await (await request.get(`${apiBaseUrl}/api/contestants`)).json();
    expect(afterCleanup.length).toBe(initialCount);
  });
});
