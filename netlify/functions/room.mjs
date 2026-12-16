import { getStore } from "@netlify/blobs";

export const config = { path: "/api/room" };

const CODE = /^[a-z0-9]{10}$/;
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const store = getStore({ name: "lifeplan-rooms", consistency: "strong" });
  if (req.method === "GET") {
    const code = new URL(req.url).searchParams.get("code") || "";
    if (!CODE.test(code)) return json({ error: "bad code" }, 400);
    const [a, b, usa, usb] = await Promise.all(
      ["a", "b", "us-a", "us-b"].map((k) => store.get(`${code}/${k}`, { type: "json" }))
    );
    if (!a && !b) return json({ error: "not found" }, 404);
    return json({ a, b, usa, usb });
  }
  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > 400000) return json({ error: "too large" }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }
    const { code, who, mine, us } = body || {};
    if (!CODE.test(code || "") || !["a", "b"].includes(who)) return json({ error: "bad request" }, 400);
    if (who === "b" && !(await store.getMetadata(`${code}/a`))) return json({ error: "not found" }, 404);
    await Promise.all([
      store.setJSON(`${code}/${who}`, mine && typeof mine === "object" ? mine : {}),
      store.setJSON(`${code}/us-${who}`, us && typeof us === "object" ? us : {}),
    ]);
    return json({ ok: true });
  }
  return json({ error: "method not allowed" }, 405);
};
