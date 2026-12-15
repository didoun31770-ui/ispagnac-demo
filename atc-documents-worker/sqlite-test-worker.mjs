import {OAuthStore} from "./oauth-worker.mjs";

// Local-only test harness. Never deploy this file.
export class SQLiteTestStore {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async alarm() {
    await new OAuthStore(this.ctx, {}).alarm();
  }
  async fetch() {
    const s = this.ctx.storage;
    const checks = [];
    const check = (name, value) => { if (!value) throw new Error(name); checks.push(name); };
    const env = {
      GOOGLE_CLIENT_ID: "fictional-client",
      ATC_TOKEN_KEY: "ab".repeat(32),
      ATC_OWNER_GOOGLE_EMAIL: "owner@example.invalid"
    };
    const store = new OAuthStore(this.ctx, env);
    const call = (path, body = {}) => store.fetch(new Request("https://internal/" + path, {
      method: "POST", body: JSON.stringify(path==="start"?{authorization:"Bearer fake.fake.fake",...body}:body)
    }));
    try {
      s.sql.exec("CREATE TABLE IF NOT EXISTS test_counter (id INTEGER PRIMARY KEY, n INTEGER NOT NULL)");
      s.sql.exec("INSERT OR REPLACE INTO test_counter VALUES (1, 42)");
      check("SQLite read/write", [...s.sql.exec("SELECT n FROM test_counter WHERE id=1")][0].n === 42);
      try {
        s.transactionSync(() => {
          s.sql.exec("UPDATE test_counter SET n=99 WHERE id=1");
          throw new Error("Intentional rollback");
        });
      } catch {}
      check("SQLite rollback", [...s.sql.exec("SELECT n FROM test_counter WHERE id=1")][0].n === 42);
      await s.delete("pending");
      await s.delete("credential");
      const first = await call("start");
      check("OAuth state creation (HTTP " + first.status + ")", first.status === 200);
      const u = new URL((await first.json()).authorizationUrl);
      const state = u.searchParams.get("state");
      const pending = await s.get("pending");
      check("Stored state hash, not plaintext", pending.hash !== state && pending.hash.length === 64);
      check("Duplicate start rejected", (await call("start")).status === 409);
      check("Invalid state rejected offline", (await call("callback", {state:"0".repeat(64),code:"fictional"})).status === 400);
      await s.put("pending", {...pending, expires: Date.now()-1});
      check("Expired state rejected offline", (await call("callback", {state,code:"fictional"})).status === 400);
      await s.delete("pending");
      const a = await Promise.all([call("start"), call("start")]);
      check("Concurrent starts serialized", a.map(x=>x.status).sort().join(",")==="200,409");
      check("Probe without credential rejected", (await call("probe")).status === 409);
      return Response.json({passed:checks.length, checks, failed:0});
    } catch (e) {
      return Response.json({passed:checks.length,checks,failed:1,error:String(e.message)}, {status:500});
    } finally {
      await s.delete("pending");
      await s.delete("credential");
      await s.deleteAlarm();
      s.sql.exec("DROP TABLE IF EXISTS test_counter");
    }
  }
}
export default {
  async fetch(request,env) {
    const u = new URL(request.url);
    if (!["127.0.0.1","localhost"].includes(u.hostname) || u.pathname !== "/test" || request.method !== "GET")
      return new Response("Not found", {status:404});
    return env.TEST_STORE.get(env.TEST_STORE.idFromName("local-test")).fetch("https://internal/test");
  }
};
