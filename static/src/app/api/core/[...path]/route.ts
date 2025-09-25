import { NextRequest } from "next/server";

const CORE = process.env.NEXT_PUBLIC_CORE_URL ?? "http://localhost:4000";

// routes qui requièrent un user
const AUTHED_PREFIXES = new Set(["invoices", "expenses", "reports", "user"]);

function joinPath(parts: string[] = []) {
  return parts.map((p) => encodeURIComponent(p)).join("/");
}

function needsUser(pathSegs: string[] = []) {
  const first = (pathSegs[0] || "").toLowerCase();
  return AUTHED_PREFIXES.has(first);
}

async function getUserIdFromCore(req: NextRequest): Promise<string | undefined> {
  // IMPORTANT: on interroge le Core avec **les cookies reçus du client**,
  // mais via le proxy (donc même domaine côté client).
  const headers = new Headers();
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  headers.set("accept", "application/json");

  const r = await fetch(`${CORE}/auth/get-session`, { headers, cache: "no-store" });
  if (!r.ok) return undefined;
  const j = await r.json().catch(() => null);
  return j?.user?.id as string | undefined;
}

async function relay(method: string, req: NextRequest, params: { path?: string[] }) {
  const pathSegs = params.path ?? [];
  const isGet = method === "GET" || method === "HEAD";
  const target = `${CORE}/${joinPath(pathSegs)}${isGet ? new URL(req.url).search : ""}`;

  // Construire des headers propres
  const headers = new Headers();
  headers.set("accept", "*/*"); // pour CSV/PDF aussi
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const auth = req.headers.get("authorization");
  if (auth) headers.set("authorization", auth);
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  // X-Forwarded-Host pour logs/trust
  const fwdHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (fwdHost) headers.set("x-forwarded-host", fwdHost);

  // 🔒 Injecter x-user-id seulement pour les routes protégées
  if (needsUser(pathSegs)) {
    const uid = await getUserIdFromCore(req);
    if (!uid) {
      // On renvoie 401 propre si pas de session
      return new Response(JSON.stringify({ error: "UNAUTHENTICATED" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    }
    headers.set("x-user-id", uid);
  }

  const init: RequestInit = { method, headers };
  if (!isGet) {
    const buf = Buffer.from(await req.arrayBuffer());
    init.body = buf;
  }

  const r = await fetch(target, init);

  // On renvoie tel quel (Set-Cookie, Content-Type, CSV/PDF inclus)
  const body = await r.arrayBuffer();
  // ⚠️ Next filtre parfois les headers sensibles; Set-Cookie est accepté.
  return new Response(body, { status: r.status, headers: r.headers });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  const params = await ctx.params;                  // 👈 await obligatoire
  return relay("GET", req, params);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  const params = await ctx.params;
  return relay("POST", req, params);
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  const params = await ctx.params;
  return relay("PUT", req, params);
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  const params = await ctx.params;
  return relay("DELETE", req, params);
}
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path?: string[] }> }) {
  const params = await ctx.params;
  return relay("PATCH", req, params);
}

