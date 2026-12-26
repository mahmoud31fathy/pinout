// A small stand-in for Supabase Auth, for local development and tests without a Supabase project.
// It covers sign-up, sign-in, refresh, "who am I" and sign-out. Never deploy it.
import http from "node:http";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL ?? "postgres://postgres@localhost:54322/pinout");
const secret = new TextEncoder().encode("local-development-only-secret-value");
const hash = (password, salt = randomBytes(16).toString("hex")) => `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
const matches = (password, saved) => timingSafeEqual(Buffer.from(hash(password, saved.split(":")[0])), Buffer.from(saved));
const publicUser = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, user_metadata: u.raw_user_meta_data, app_metadata: {}, created_at: u.created_at });

async function session(user) {
  const now = Math.floor(Date.now() / 1000);
  const access_token = await new SignJWT({ role: "authenticated", email: user.email }).setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id).setIssuedAt(now).setExpirationTime(now + 3600).sign(secret);
  return { access_token, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: `r-${user.id}`, user: publicUser(user) };
}

http.createServer(async (req, res) => {
  const send = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(body ? JSON.stringify(body) : ""); };
  try {
    const url = new URL(req.url, "http://localhost");
    let raw = ""; for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const path = url.pathname.replace("/auth/v1", "");

    if (path === "/signup") {
      const [taken] = await sql`select 1 from auth.users where email = ${body.email.toLowerCase()}`;
      if (taken) return send(422, { code: 422, error_code: "user_already_exists", msg: "User already registered" });
      const [user] = await sql`insert into auth.users (email, password_hash, raw_user_meta_data) values (${body.email.toLowerCase()}, ${hash(body.password)}, ${sql.json(body.data ?? {})}) returning *`;
      return send(200, await session(user));
    }
    if (path === "/token" && url.searchParams.get("grant_type") === "password") {
      const [user] = await sql`select * from auth.users where email = ${body.email.toLowerCase()}`;
      if (!user || !matches(body.password, user.password_hash)) return send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
      return send(200, await session(user));
    }
    if (path === "/token") {
      const [user] = await sql`select * from auth.users where id = ${body.refresh_token.slice(2)}`;
      return send(200, await session(user));
    }
    if (path === "/logout") return send(204);
    if (path === "/user") {
      const { payload } = await jwtVerify(req.headers.authorization.slice(7), secret);
      const [user] = await sql`select * from auth.users where id = ${payload.sub}`;
      return user ? send(200, publicUser(user)) : send(403, { code: 403, error_code: "user_not_found", msg: "User not found" });
    }
    send(404, { msg: "Not found" });
  } catch (error) {
    send(401, { code: 401, error_code: "bad_jwt", msg: String(error.message) });
  }
}).listen(54321, () => console.log("Local auth on http://localhost:54321"));
