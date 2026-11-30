/**
 * API client — the bridge between the service layer and the real backend
 * (FastAPI on Cloudflare Workers: Fireworks agent + D1 + R2).
 *
 * The app stays in mock mode (all data in-browser) until NEXT_PUBLIC_API_URL
 * is set; with it set, every service below switches to these endpoints.
 */

const RAW_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const API_URL = RAW_URL.replace(/\/+$/, "");
export const apiEnabled = API_URL.length > 0;

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

/** Auth endpoints whose 401s are surfaced by their own screens — never auto-redirect. */
const AUTH_PATHS = ["/api/auth/"];

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: {
    method?: string;
    body?: BodyInit;
    headers?: Record<string, string>;
    asBlob?: boolean;
  } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      body: options.body,
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      "Could not reach the Invoice Sheriff API — check that the backend is running.",
      0
    );
  }

  if (!response.ok) {
    if (response.status === 401 && !AUTH_PATHS.some((prefix) => path.startsWith(prefix))) {
      // Dead session on a protected endpoint — drop the token and let the
      // login screen take over. Auth endpoints handle their own errors.
      setAuthToken(null);
      window.location.assign("/login");
    }
    let message =
      response.status === 401
        ? "Your session has expired — please sign in again."
        : `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body?.detail === "string") message = body.detail;
      if (typeof body?.error === "string") message = body.error;
    } catch {
      // non-JSON error body — keep the default message
    }
    throw new ApiError(message, response.status);
  }

  if (options.asBlob) return (await response.blob()) as T;
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),

  /** Body may be JSON-serialisable or a FormData (for multipart uploads). */
  post: <T>(path: string, body?: unknown) => {
    // An explicit empty body keeps curl-free clients honest: Cloud Run's
    // front end rejects POSTs that carry neither Content-Length nor a body.
    if (body === undefined || body === null) {
      return request<T>(path, { method: "POST", body: "" });
    }
    if (typeof body === "object" && typeof (body as FormData).append === "function") {
      return request<T>(path, { method: "POST", body: body as FormData });
    }
    return request<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
  },

  put: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    }),

  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  /** Binary GET (e.g. PDF downloads) — same auth and error handling as `get`. */
  getBlob: (path: string) => request<Blob>(path, { asBlob: true }),
};
