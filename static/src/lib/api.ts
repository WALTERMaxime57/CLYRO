// src/lib/api.ts
import { cookies, headers } from "next/headers";

/** URLs de base */
const APP_URL  = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const CORE_URL = process.env.CORE_PUBLIC_URL      ?? "http://localhost:4000";

/** Construit une URL absolue pour appeler l’API App (le proxy /api/core) */
function appUrl(path: string) {
  const p = path.startsWith("/") ? path : `/${path}`;
  // URL relative → évite les soucis d’APP_URL en dev
  return `/api/core${p}`;
}

/** GET côté **Server Component** (ou route server) avec garde-fou */
export async function apiGetSafe<T>(path: string, fallback: T): Promise<T> {
  try {
    const cookieStore = await cookies();  // ✅ Next 15 -> await
    const hdrs = await headers();         // ✅ Next 15 -> await

    const res = await fetch(appUrl(path), {
      method: "GET",
      cache: "no-store",
      credentials: "include",
      headers: {
        cookie: cookieStore.toString(),
        "x-forwarded-host": hdrs.get("host") ?? "localhost:3000",
        accept: "application/json",
      },
    });

    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

/** POST côté **Server Component** (ou route server) */
export async function apiPostJson<TReq, TRes = unknown>(
  path: string,
  body: TReq
): Promise<{ ok: boolean; data?: TRes; status: number }> {
  const cookieStore = await cookies();
  const hdrs = await headers();

  const res = await fetch(appUrl(path), {
    method: "POST",
    cache: "no-store",
    credentials: "include",
    headers: {
      cookie: cookieStore.toString(),
      "x-forwarded-host": hdrs.get("host") ?? "localhost:3000",
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body ?? {}),
  });

  if (!res.ok) return { ok: false, status: res.status };
  const data = (await res.json()) as TRes;
  return { ok: true, data, status: res.status };
}