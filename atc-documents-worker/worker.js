const ORIGIN = "https://ispagnac.latelierdescuriosites.fr";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Vary": "Origin"
    };
    if (origin === ORIGIN) {
      headers["Access-Control-Allow-Origin"] = ORIGIN;
      headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    }
    const reply = (status, data) =>
      new Response(JSON.stringify(data), {status, headers});
    if (url.pathname === "/" && request.method === "GET") {
      return reply(200, {
        service: "ATC Documents",
        version: "0.5.0",
        mode: "session-test",
        drive: false
      });
    }
    if (url.pathname !== "/v1/session") {
      return reply(404, {error: "Introuvable"});
    }
    if (origin !== ORIGIN) {
      return reply(403, {error: "Origine refusee"});
    }
    if (request.method === "OPTIONS") {
      return new Response(null, {status: 204, headers});
    }
    if (request.method !== "POST") {
      return reply(405, {error: "Methode refusee"});
    }
    const auth = request.headers.get("Authorization") || "";
    const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(auth);
    if (!match || auth.length > 12000) {
      return reply(401, {error: "Session invalide"});
    }
    if (!env.FIREBASE_WEB_API_KEY) {
      return reply(503, {error: "Configuration manquante"});
    }
    try {
      const token = match[1];
      const lookup = await fetch(
        "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(env.FIREBASE_WEB_API_KEY),
        {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({idToken: token}),
          redirect: "error"
        }
      );
      if (!lookup.ok) {
        return reply(401, {error: "Session refusee"});
      }
      const user = (await lookup.json()).users?.[0];
      if (!user || user.emailVerified !== true ||
          user.disabled === true ||
          typeof user.localId !== "string" ||
          !user.localId || user.localId.includes("/")) {
        return reply(403, {error: "Compte non autorise"});
      }
      const member = await fetch(
        "https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/members/" +
        encodeURIComponent(user.localId),
        {
          headers: {Authorization: "Bearer " + token},
          redirect: "error"
        }
      );
      if (!member.ok ||
          (await member.json()).fields?.active?.booleanValue !== true) {
        return reply(403, {error: "Acces familial refuse"});
      }
      return reply(200, {authorized: true});
    } catch {
      return reply(503, {error: "Verification indisponible"});
    }
  }
};
