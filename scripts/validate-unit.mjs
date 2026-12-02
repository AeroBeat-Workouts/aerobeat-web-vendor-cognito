// PKCE redirect, code exchange, refresh and sign-out against a fake token endpoint.
import assert from "node:assert/strict";
import { createCognitoSignIn } from "../src/index.js";
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const jwt = (exp) => `h.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.s`;
let t = 1_000_000_000_000; const nav = []; const posts = [];
const fetch = async (url, init) => { const f = Object.fromEntries(new URLSearchParams(init.body)); posts.push([url, f]);
  if (f.grant_type === "authorization_code") return new Response(JSON.stringify({ id_token: jwt(t / 1000 + 3600), refresh_token: "r1" }));
  if (f.grant_type === "refresh_token") return f.refresh_token === "r1" ? new Response(JSON.stringify({ id_token: jwt(t / 1000 + 7200) })) : new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 });
  return new Response("{}"); };
const s = createCognitoSignIn({ domain: "auth.x", clientId: "c", redirectUri: "http://l/auth/callback", logoutUri: "http://l/", storage: mem(), session: mem(), navigate: (u) => nav.push(u), fetch, now: () => t });
await s.beginSignIn({ provider: "Google" });
const q = new URL(nav[0]).searchParams;
assert.equal(q.get("code_challenge_method"), "S256"); assert.equal(q.get("identity_provider"), "Google");
await assert.rejects(() => s.completeSignIn("http://l/auth/callback?code=x&state=wrong"), "state mismatch refused");
await s.beginSignIn();
const state = new URL(nav[1]).searchParams.get("state");
await s.completeSignIn(`http://l/auth/callback?code=x&state=${state}`);
assert.ok(posts.at(-1)[1].code_verifier, "PKCE verifier sent");
const first = await s.getToken(); assert.ok(first);
t += 3600_000 - 60_000; const refreshed = await s.getToken();
assert.notEqual(refreshed, first, "refreshed near expiry");
await s.signOut(); assert.equal(await s.getToken(), null); assert.match(nav.at(-1), /\/logout\?/);
console.log("web-vendor-cognito unit checks passed");

// returnPath rides in state as <random>.<base64url(path)>
{
  let url = ""; const mem = new Map(); const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const s = createCognitoSignIn({ domain: "d", clientId: "c", redirectUri: "https://x/auth/callback", logoutUri: "https://x/", storage: st, session: st, navigate: (u) => { url = u; } });
  await s.beginSignIn({ returnPath: "/releases/0.1.0/" });
  const state = new URL(url).searchParams.get("state");
  const [, enc] = state.split(".");
  if (Buffer.from(enc, "base64url").toString() !== "/releases/0.1.0/") throw new Error("returnPath not in state");
  console.log("returnPath state ok");
}
