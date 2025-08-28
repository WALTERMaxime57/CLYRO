// static/src/lib/coreFetch.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function coreFetch(input: string, init?: RequestInit) {
  const session = await getServerSession(authOptions);
  const userId = (session as any)?.userId ?? "";
  const headers = new Headers(init?.headers);
  headers.set("x-user-id", userId);
  return fetch(`/api/core${input}`, { ...init, headers, cache: "no-store" });
}
