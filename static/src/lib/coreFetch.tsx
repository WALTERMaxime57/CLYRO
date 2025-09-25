// static/src/lib/core-fetch.ts

/**
 * Par défaut on passe par le proxy Next.js: /api/app/*
 * (il ajoute x-user-id depuis la session BetterAuth et gère CORS)
 */
export function appApiBase() {
  return "/api/core";
}

/**
 * Si vraiment tu veux parler DIRECTEMENT au core (SSR, pas recommandé côté client),
 * utilise cette base — assure-toi que NEXT_PUBLIC_API_URL est bien configurée.
 */
export function coreApiBase() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000/api";
}

/** Helpers JSON pour le proxy */
export async function appGet<T>(path: string): Promise<T> {
  const res = await fetch(`${appApiBase()}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  // certaines routes renvoient 204
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

export async function appPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${appApiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`POST ${path} failed: ${res.status} ${text}`);
  }
  return res.json();
}

/** Variantes "direct core" (à n’utiliser que côté serveur si besoin) */
export async function coreGet<T>(path: string, userId: string): Promise<T> {
  const res = await fetch(`${coreApiBase()}${path}`, {
    headers: { "x-user-id": userId },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`CORE GET ${path} failed: ${res.status}`);
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

export async function corePost<T>(path: string, userId: string, body: unknown): Promise<T> {
  const res = await fetch(`${coreApiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-id": userId },
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`CORE POST ${path} failed: ${res.status} ${text}`);
  }
  return res.json();
}