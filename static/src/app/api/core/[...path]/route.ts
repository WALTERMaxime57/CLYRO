// Next 15: params est un Promise → il faut l'await
import { NextRequest } from "next/server";

const CORE = process.env.NEXT_PUBLIC_CORE_URL ?? "http://localhost:4000";

function joinPath(parts: string[] = []) {
  return parts.map((p) => encodeURIComponent(p)).join("/");
}

async function resolveUserIdFromSession(req: NextRequest): Promise<string | undefined> {
  try {
    // On propage les cookies au Core pour qu'il lise le token "session"
    const cookie = req.headers.get("cookie") ?? "";
    const r = await fetch(`${CORE}/auth/get-session`, {
      headers: { cookie, accept: "application/json" },
      // pas de credentials sur un fetch server → on passe juste les cookies
      cache: "no-store",
    });
    if (!r.ok) return undefined;
    const j = await r.json().catch(() => null) as { user?: { id?: string } } | null;
    return j?.user?.id;
  } catch {
    return undefined;
  }
}

async function relay(method: string, req: NextRequest, paramsPromise: Promise<{ path?: string[] }>) {
  const params = await paramsPromise; // ✅ Next 15
  const pathSegs = params.path ?? [];
  const isGet = method === "GET" || method === "HEAD";

  const target = `${CORE}/${joinPath(pathSegs)}${isGet ? new URL(req.url).search : ""}`;

  // Construit des headers propres
  const headers = new Headers();
  headers.set("accept", req.headers.get("accept") ?? "application/json");

  // Cookies → pour la session du Core
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);

  // Content-Type si POST/PUT/PATCH…
  const ct = req.headers.get("content-type");
  if (ct) headers.set("content-type", ct);

  // Forwarded host (optionnel)
  const fwdHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (fwdHost) headers.set("x-forwarded-host", fwdHost);

  // 🔐 Résout l'userId depuis la session Core et l’injecte
  const userId = await resolveUserIdFromSession(req);
  if (userId) headers.set("x-user-id", userId);

  const init: RequestInit = { method, headers };

  if (!isGet) {
    const buf = Buffer.from(await req.arrayBuffer());
    init.body = buf;
  }

  const r = await fetch(target, init);
  const body = await r.arrayBuffer();

  // On propage les en-têtes importants (content-type, disposition…)
  const outHeaders = new Headers();
  for (const [k, v] of r.headers.entries()) {
    if (/^content-|^set-cookie$|^cache-control$|^etag$/i.test(k)) {
      outHeaders.set(k, v);
    }
  }

  return new Response(body, { status: r.status, headers: outHeaders });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  return relay("GET", req, ctx.params);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  return relay("POST", req, ctx.params);
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  return relay("PUT", req, ctx.params);
}
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  return relay("PATCH", req, ctx.params);
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  return relay("DELETE", req, ctx.params);
}