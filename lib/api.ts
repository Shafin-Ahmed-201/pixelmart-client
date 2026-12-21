// lib/api.ts — tiny fetch wrapper for the Express API.
// Every request carries:
//   • credentials: "include" → the Better Auth session cookie. In production
//     the request goes to our own origin (/api/...) and next.config.ts proxies
//     it to the Express backend, so the cookie stays same-origin and always
//     arrives. Locally it goes straight to http://localhost:5000 — cookies
//     ignore ports, so the same cookie works there too.
//   • Authorization: Bearer <session token> → fallback for when the app calls
//     the backend directly on another domain (NEXT_PUBLIC_API_URL set) instead
//     of through the proxy. The backend's Better Auth bearer plugin accepts it.
// Every error surfaces as an Error with the server's { message }.
import { authClient } from "./auth-client";

// "" (same origin) unless NEXT_PUBLIC_API_URL is set — that variable is only
// used for local development; production relies on the /api/* proxy rewrite.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

// The session token only changes on sign-in / sign-out, so cache it instead of
// calling get-session before every request. `tokenPromise` makes several API
// calls fired at once share a single get-session request. If the API answers
// 401 we refresh the token once and retry (covers "signed out, signed in again").
let cachedToken: string | null = null;
let tokenLoaded = false;
let tokenPromise: Promise<string | null> | null = null;

async function getSessionToken(): Promise<string | null> {
  if (tokenLoaded) return cachedToken;
  if (!tokenPromise) {
    tokenPromise = (async () => {
      try {
        const { data } = await authClient.getSession(); // same-origin cookie read
        cachedToken = data?.session?.token ?? null;
      } catch {
        cachedToken = null; // not signed in (or auth route unreachable)
      }
      tokenLoaded = true;
      tokenPromise = null;
      return cachedToken;
    })();
  }
  return tokenPromise;
}

async function request<T>(path: string, options: ApiOptions, isRetry = false): Promise<T> {
  const { body, headers, ...rest } = options;
  const token = await getSessionToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include", // send the session cookie
    headers: {
      // Cookie covers the proxied same-origin path; this header covers direct
      // cross-origin calls. Without one of them the backend answers 401.
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers || {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 401 = stale or missing token. Refresh it once and retry; the second
  // attempt reports the real error to the caller.
  if (res.status === 401 && !isRetry) {
    tokenLoaded = false;
    return request<T>(path, options, true);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Something went wrong");
  }
  return data as T;
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  return request<T>(path, options);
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
