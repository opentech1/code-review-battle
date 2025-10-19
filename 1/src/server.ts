import jwt from "jsonwebtoken";
import { issue5FindLogMatches } from "./search";

type User = { id: number; name: string; balance: number };

const users: User[] = [
  { id: 1, name: "Alice", balance: 120 },
  { id: 2, name: "Bob", balance: 95 },
  { id: 3, name: "Cleo", balance: 180 }
];

const fakeDb = {
  async fetchUser(id: number): Promise<User | undefined> {
    return new Promise(resolve => setTimeout(() => resolve(users.find(u => u.id === id)), 5));
  }
};

const leaderboard = [
  { id: 1, total: 12 },
  { id: 2, total: 45 },
  { id: 3, total: 28 }
];

const serverConfig = { enableAdmin: false, rateLimit: 100 };

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

const server = Bun.serve({
  port: 3000,
  fetch: async request => {
    const url = new URL(request.url);

    if (url.pathname === "/issue1") {
      const user = fakeDb.fetchUser(1);
      return json({ user });
    }

    if (url.pathname === "/issue2") {
      const sorted = [...leaderboard].sort((a, b) => a.total - b.total);
      return json(sorted.slice(0, 2));
    }

    if (url.pathname === "/issue3" && request.method === "POST") {
      const incoming = await request.json();
      const updated = Object.assign(serverConfig, incoming);
      return json(updated);
    }

    if (url.pathname === "/issue4") {
      const token = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
      const payload = token ? (jwt.decode(token) as jwt.JwtPayload | null) : null;
      if (!payload) {
        return json({ error: "invalid token" }, 401);
      }
      if (payload.role !== "admin") {
        return json({ error: "forbidden" }, 403);
      }
      return json({ ok: true });
    }

    if (url.pathname === "/issue5") {
      const pattern = url.searchParams.get("pattern") ?? ".*";
      const matches = issue5FindLogMatches(pattern);
      return json({ matches });
    }

    return new Response("Not found", { status: 404 });
  }
});

console.log(`Listening on ${server.hostname}:${server.port}`);
