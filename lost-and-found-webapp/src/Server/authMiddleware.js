const { createClient } = require('@supabase/supabase-js');
const defaultSupabase = require('./supabaseClient');

function defaultCreateScopedClient(token) {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
}

function createAuthMiddleware({
  supabaseClient = defaultSupabase,
  createScopedClient = defaultCreateScopedClient,
} = {}) {
  return async function authenticateRequest(req, res, next) {
    try {
      const authHeader = req.headers.authorization || '';
      if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid authorization token' });
      }

      const token = authHeader.slice(7).trim();
      if (!token) {
        return res.status(401).json({ error: 'Missing authorization token' });
      }

      const {
        data: { user },
        error,
      } = await supabaseClient.auth.getUser(token);

      if (error || !user) {
        return res.status(401).json({ error: 'Invalid or expired session token' });
      }

      req.user = user;
      req.supabase = createScopedClient(token, user);

      next();
    } catch (err) {
      console.error('Authentication error:', err.message);
      res.status(401).json({ error: 'Authentication failed' });
    }
  };
}

module.exports = createAuthMiddleware();
module.exports.createAuthMiddleware = createAuthMiddleware;
