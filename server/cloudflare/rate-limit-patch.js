/* Rate-limit patch for kc-accounts Worker.
   Add this BEFORE the ACTIONS object in worker.js.

   IP-based rate limiting for auth endpoints: prevents credential stuffing
   (many email/password combos from one IP). Uses the existing D1 database.

   DEPLOY: paste this into worker.js before the ACTIONS = { line,
   then wrap each auth action with ipLimit() as shown below. */

const AUTH_LIMIT = 30;   // max auth attempts per IP per hour
const AUTH_WINDOW = 3600e3; // 1 hour in ms

async function ipLimit(req, env, action) {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const hour = Math.floor(Date.now() / AUTH_WINDOW);
  const key = "rl:" + ip + ":" + hour;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)"
  ).run();
  // Clean old entries ~5% of the time
  if (Math.random() < 0.05)
    await env.DB.prepare("DELETE FROM rate_limits WHERE t<?").bind(hour - 2).run();
  const row = await env.DB.prepare(
    "INSERT INTO rate_limits(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n"
  ).bind(key, hour).first();
  if (row && row.n > AUTH_LIMIT)
    throw new Error("Too many requests. Try again in a few minutes.");
}

/* HOW TO APPLY:
   In each auth action (signup, login, resetPassword, sendCode, verifyCode),
   add this as the FIRST line:

   async signup(q, env, req) {        // ← add req parameter
     await ipLimit(req, env, "signup");
     // ... existing code ...
   },

   Then update the fetch handler to pass req to auth actions:
   Change:
     try { return out(await idempotent(env, q.action, q, () => fn(q, env))); }
   To:
     try { return out(await idempotent(env, q.action, q, () => fn(q, env, req))); }

   This adds IP rate limiting to: signup, login, resetPassword, sendCode, verifyCode
   30 attempts per IP per hour — enough for legit users, blocks automated attacks.
*/
