import "server-only";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiResponse(
  path: string,
  { token, ...options }: RequestInit & { token?: string } = {},
): Promise<Response> {
  const baseUrl = (process.env.LIDPRO_API_URL || "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (typeof options.body === "string") headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: options.signal ?? AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.message ?? response.statusText, body?.errors);
  }

  return response;
}

export async function apiRequest<T>(path: string, options?: RequestInit & { token?: string }): Promise<T> {
  const response = await apiResponse(path, options);
  return response.status === 204 ? (undefined as T) : response.json();
}
