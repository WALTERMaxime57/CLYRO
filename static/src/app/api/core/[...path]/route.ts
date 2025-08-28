export const runtime = "nodejs";

function base() {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api").replace(/\/+$/, "");
}
function join(segments: string[] = []) {
  return segments.map(s => s.replace(/^\/+|\/+$/g, "")).join("/");
}
async function relay(method: string, req: Request, params: { path?: string[] }) {
  const target = `${base()}/${join(params.path ?? [])}${method==="GET"||method==="HEAD" ? new URL(req.url).search : ""}`;
  try {
    const init: RequestInit = { method, headers: Object.fromEntries(req.headers) };
    if (method!=="GET" && method!=="HEAD") init.body = Buffer.from(await req.arrayBuffer());
    const r = await fetch(target, init);
    const text = await r.text();
    return new Response(text, { status: r.status, headers: r.headers });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok:false, target, error:e?.message||String(e) }), { status: 502, headers: { "Content-Type":"application/json" }});
  }
}
export const GET    = (req: Request, ctx: any) => relay("GET", req, ctx.params);
export const POST   = (req: Request, ctx: any) => relay("POST", req, ctx.params);
export const PUT    = (req: Request, ctx: any) => relay("PUT", req, ctx.params);
export const PATCH  = (req: Request, ctx: any) => relay("PATCH", req, ctx.params);
export const DELETE = (req: Request, ctx: any) => relay("DELETE", req, ctx.params);
