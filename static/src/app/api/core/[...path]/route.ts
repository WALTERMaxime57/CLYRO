import { NextRequest } from "next/server";

const CORE = process.env.NEXT_PUBLIC_CORE_URL ?? "http://localhost:4000";

function joinPath(parts: string[] = []) {
  return parts.map((p) => encodeURIComponent(p)).join("/");
}

async function relay(method: string, req: NextRequest, params: { path?: string[] }) {
  // URL cible Core
  const target = `${CORE}/${joinPath(params.path ?? [])}${
    method === "GET" || method === "HEAD" ? new URL(req.url).search : ""
  }`;

  // Construire des headers *sans* undefined
  const headers = new Headers();
  headers.set("accept", "application/json");
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const auth = req.headers.get("authorization");
  if (auth) headers.set("authorization", auth);
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  // aide pour Core s’il a besoin de savoir l’host d’origine
  const fwdHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (fwdHost) headers.set("x-forwarded-host", fwdHost);

  const init: RequestInit = { method, headers };

  if (method !== "GET" && method !== "HEAD") {
    // passe le body tel quel (Buffer/ArrayBuffer -> ok)
    const buf = Buffer.from(await req.arrayBuffer());
    init.body = buf;
  }

  const r = await fetch(target, init);
  const body = await r.arrayBuffer();
  return new Response(body, {
    status: r.status,
    headers: r.headers,
  });
}

export async function GET(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return relay("GET", req, ctx.params);
}
export async function POST(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return relay("POST", req, ctx.params);
}
export async function PUT(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return relay("PUT", req, ctx.params);
}
export async function DELETE(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return relay("DELETE", req, ctx.params);
}
export async function PATCH(req: NextRequest, ctx: { params: { path?: string[] } }) {
  return relay("PATCH", req, ctx.params);
}