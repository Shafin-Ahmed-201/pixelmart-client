// lib/api.ts — tiny fetch wrapper for the Express API.
// Every request carries cookies (credentials: "include") so Better Auth sessions work,
// and every error surfaces as an Error with the server's { message }.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include", // send the session cookie
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers || {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Something went wrong");
  }
  return data as T;
}

// One place to turn any caught error into a toast-friendly message:
// the backend message when available, otherwise a simple fallback.
export function errorMessage(err: unknown): string {
  return err instanceof Error && err.message ? err.message : "Something went wrong";
}

export const apiGet = <T>(path: string) => api<T>(path);
export const apiPost = <T>(path: string, body?: unknown) => api<T>(path, { method: "POST", body });
export const apiPatch = <T>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body });
export const apiDelete = <T>(path: string, body?: unknown) => api<T>(path, { method: "DELETE", body });
