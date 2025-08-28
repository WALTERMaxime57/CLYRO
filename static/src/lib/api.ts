export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
    // S'assure qu'on ait bien /api/core en préfixe
    const url = path.startsWith("/api/core") ? path : `/api/core${path}`;
    const res = await fetch(url, { cache: "no-store", ...init });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  }
  
  export async function apiSend<T>(
    path: string,
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    body?: unknown,
    init?: RequestInit
  ): Promise<T> {
    const url = path.startsWith("/api/core") ? path : `/api/core${path}`;
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      body: body ? JSON.stringify(body) : undefined,
      ...init,
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  }
  
  export async function apiGetSafe<T>(path: string, fallback: T): Promise<T> {
    try {
      return await apiGet<T>(path);
    } catch {
      return fallback;
    }
  }
  