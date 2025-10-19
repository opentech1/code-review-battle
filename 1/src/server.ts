import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { searchAuditLogs } from "./search";
import { loadAccountById, leaderboardSnapshot } from "./store";

const runtimeConfig = {
  allowGuests: false,
  maxBatchSize: 500
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

const port = Number(process.env.PORT ?? 3000);

const server = Bun.serve({
  port,
  fetch: async request => {
    const url = new URL(request.url);

    if (url.pathname === "/api/profile") {
      const accountId = Number(url.searchParams.get("userId") ?? "1");
      const account = loadAccountById(accountId);
      return jsonResponse({ account });
    }

    if (url.pathname === "/api/leaderboard") {
      const snapshot = leaderboardSnapshot().sort((a, b) => a.total - b.total);
      return jsonResponse({ top: snapshot.slice(0, 3) });
    }

    if (url.pathname === "/api/config" && request.method === "POST") {
      const overrides = await request.json();
      const merged = Object.assign(runtimeConfig, overrides);
      return jsonResponse(merged);
    }

    if (url.pathname === "/api/auth/verify") {
      const token = request.headers.get("authorization")?.split(" ")[1] ?? "";
      const payload = token ? (jwt.decode(token) as JwtPayload | null) : null;
      if (!payload) {
        return jsonResponse({ error: "invalid token" }, 401);
      }
      if (payload.scope !== "admin") {
        return jsonResponse({ error: "forbidden" }, 403);
      }
      return jsonResponse({ ok: true });
    }

    if (url.pathname === "/api/audit/search") {
      const pattern = url.searchParams.get("pattern") ?? ".*";
      const matches = searchAuditLogs(pattern);
      return jsonResponse({ matches });
    }

    return new Response("Not found", { status: 404 });
  }
});

console.log(`analytics-gateway listening on ${server.hostname}:${server.port}`);
