import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

process.env.NODE_ENV = 'test';
process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';

const { createApp } = require('./server');
const { createRateLimiter } = require('./rateLimiter');
const {
  validateFoundItemPayload,
  validateLostItemPayload,
  validateClaimPayload,
  validateFeedbackPayload,
  findPotentialMatches,
} = require('./validators');

function createMockSupabase() {
  const state = {
    found_items: [
      {
        id: 1,
        user_id: 'user-1',
        description: 'Black Dell laptop charger',
        date: '2026-12-01',
        category: 'Electronic Devices',
        subcategory: 'Charger',
        item_name: 'Dell Charger',
        place: 'Main Library',
        owner_name: '',
        details: '',
        is_identifiable: false,
        item_image: 'https://cdn.example.com/charger.jpg',
        is_claimed: false,
        claimed_by: null,
        created_at: '2026-12-01T10:00:00Z',
      },
    ],
    lost_items: [
      {
        id: 10,
        user_id: 'user-2',
        description: 'Lost my Dell laptop charger near Main Library',
        date: '2026-12-01',
        phone: '9876543210',
        name: 'Alex',
        sap_id: 'ID-10',
        category: 'Electronic Devices',
        subcategory: 'Charger',
        item_name: 'Dell Charger',
        item_image: null,
        place: 'Main Library',
        created_at: '2026-12-01T09:00:00Z',
      },
    ],
    collected_items: [],
    feedback: [],
  };

  function makeBuilder(table) {
    const query = {
      filters: [],
      action: 'select',
      payload: null,
      select() {
        return query;
      },
      eq(col, val) {
        query.filters.push((row) => row[col] === val);
        return query;
      },
      order() {
        return query;
      },
      limit() {
        return query;
      },
      insert(rows) {
        query.action = 'insert';
        query.payload = rows;
        return query;
      },
      update(values) {
        query.action = 'update';
        query.payload = values;
        return query;
      },
      async maybeSingle() {
        const rows = state[table].filter((r) => query.filters.every((fn) => fn(r)));
        return { data: rows[0] || null, error: null };
      },
      async single() {
        const res = await query.execute();
        return { data: Array.isArray(res.data) ? res.data[0] : res.data, error: res.error };
      },
      async execute() {
        if (query.action === 'insert') {
          const inserted = query.payload.map((row, idx) => ({
            id: state[table].length + idx + 100,
            created_at: new Date().toISOString(),
            claimed_at: new Date().toISOString(),
            is_claimed: false,
            ...row,
          }));
          state[table].push(...inserted);
          return { data: inserted, error: null };
        }
        if (query.action === 'update') {
          const matched = state[table].filter((r) => query.filters.every((fn) => fn(r)));
          matched.forEach((row) => Object.assign(row, query.payload));
          return { data: matched, error: null };
        }
        const rows = state[table].filter((r) => query.filters.every((fn) => fn(r)));
        return { data: rows, error: null };
      },
      then(resolve, reject) {
        return query.execute().then(resolve, reject);
      },
    };
    return query;
  }

  return {
    state,
    storage: {
      from() {
        return {
          async upload(filePath) {
            return { data: { path: filePath }, error: null };
          },
          getPublicUrl(filePath) {
            return { data: { publicUrl: `https://cdn.example.com/${filePath}` } };
          },
        };
      },
    },
    from(table) {
      return makeBuilder(table);
    },
  };
}

async function request(baseUrl, method, urlPath, { headers = {}, body } = {}) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, headers: res.headers, body: json };
}

describe('Validators & Matching Logic', () => {
  it('validates found items and rejects missing fields', () => {
    assert.ok(validateFoundItemPayload({}).error);
    const valid = validateFoundItemPayload({
      description: 'Blue water bottle',
      date: '2026-12-10',
      category: 'Others',
      subcategory: 'Bottle',
      place: 'Cafeteria',
      isIdentifiable: false,
    });
    assert.equal(valid.error, undefined);
    assert.equal(valid.value.description, 'Blue water bottle');
  });

  it('validates lost items, claims, and feedback emails', () => {
    assert.ok(validateLostItemPayload({ description: 'Only description' }).error);
    assert.ok(validateClaimPayload({ details: 'a', name: 'b', email: 'bad-email', sapId: '1', contactNumber: '123' }).error);
    assert.ok(validateFeedbackPayload({ email: 'not-an-email', feedback: 'hi' }).error);

    const okFeedback = validateFeedbackPayload({ email: 'User@Example.com', feedback: 'Helpful app!' });
    assert.equal(okFeedback.value.email, 'user@example.com');
  });

  it('scores lost-to-found item matches accurately', () => {
    const matches = findPotentialMatches(
      [{ id: 1, category: 'Cards', subcategory: 'Wallet', description: 'Brown leather wallet near gate', place: 'Main Gate' }],
      [{ id: 2, category: 'Cards', subcategory: 'Wallet', description: 'Found brown leather wallet', place: 'Main Gate', date: '2026-12-09' }]
    );
    assert.equal(matches.length, 1);
    assert.ok(matches[0].score >= 80);
  });
});

describe('Express API Integration', () => {
  let server;
  let baseUrl;
  let mockDb;

  before(async () => {
    mockDb = createMockSupabase();
    const authMiddleware = (req, res, next) => {
      if (req.headers.authorization !== 'Bearer valid-token') {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      req.user = { id: 'user-2', email: 'alex@example.com' };
      req.supabase = mockDb;
      next();
    };

    const app = createApp({
      authMiddleware,
      generalLimiter: createRateLimiter({ windowMs: 60_000, max: 100 }),
      writeLimiter: createRateLimiter({ windowMs: 60_000, max: 50 }),
    });

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('returns health status with security headers and hides x-powered-by', async () => {
    const res = await request(baseUrl, 'GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(baseUrl, 'POST', '/getAllItems');
    assert.equal(res.status, 401);
  });

  it('returns unclaimed found items and lost items for authenticated users', async () => {
    const foundRes = await request(baseUrl, 'POST', '/getAllItems', {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(foundRes.status, 200);
    assert.equal(foundRes.body.length, 1);
    assert.equal(foundRes.body[0]._id, '1');

    const lostRes = await request(baseUrl, 'POST', '/getLostItems', {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(lostRes.status, 200);
    assert.equal(lostRes.body.length, 1);
  });

  it('returns potential matches and user activity', async () => {
    const matchesRes = await request(baseUrl, 'GET', '/api/matches', {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(matchesRes.status, 200);
    assert.equal(matchesRes.body.matches.length, 1);

    const activityRes = await request(baseUrl, 'GET', '/api/myActivity', {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(activityRes.status, 200);
    assert.equal(activityRes.body.lostReports.length, 1);
  });

  it('rejects invalid feedback payload with 400 and accepts valid feedback', async () => {
    const badRes = await request(baseUrl, 'POST', '/feedback', {
      headers: { Authorization: 'Bearer valid-token' },
      body: { email: 'bad', feedback: '' },
    });
    assert.equal(badRes.status, 400);

    const okRes = await request(baseUrl, 'POST', '/feedback', {
      headers: { Authorization: 'Bearer valid-token' },
      body: { email: 'alex@example.com', feedback: 'Great platform!' },
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.feed.feedback, 'Great platform!');
  });

  it('claims an available found item and hides it from subsequent gallery fetches', async () => {
    const claimRes = await request(baseUrl, 'POST', '/claimItem/1', {
      headers: { Authorization: 'Bearer valid-token' },
      body: {
        details: 'Black USB-C tip, serial 4412',
        name: 'Alex',
        email: 'alex@example.com',
        sapId: 'ID-10',
        contactNumber: '9876543210',
      },
    });
    assert.equal(claimRes.status, 200);

    const afterRes = await request(baseUrl, 'POST', '/getAllItems', {
      headers: { Authorization: 'Bearer valid-token' },
    });
    assert.equal(afterRes.status, 200);
    assert.equal(afterRes.body.length, 0);
  });

  it('enforces rate limiting with 429', async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    const app = createApp({ generalLimiter: limiter });
    const limitedServer = await new Promise((resolve) => {
      const s = http.createServer(app);
      s.listen(0, '127.0.0.1', () => resolve(s));
    });
    const url = `http://127.0.0.1:${limitedServer.address().port}`;
    try {
      assert.equal((await request(url, 'GET', '/health')).status, 200);
      assert.equal((await request(url, 'GET', '/health')).status, 200);
      assert.equal((await request(url, 'GET', '/health')).status, 429);
    } finally {
      await new Promise((resolve) => limitedServer.close(resolve));
    }
  });
});
