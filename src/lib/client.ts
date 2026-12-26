export type ApiError = { status: number; code: string; message: string; fields?: Record<string, string> };

/** Calls the store's REST API. Never throws: the caller always gets data or an error it can show. */
export async function api<T>(path: string, method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<{ data: T; error: null } | { data: null; error: ApiError }> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = response.status === 204 ? null : await response.json();
    if (response.ok) return { data: json as T, error: null };
    return { data: null, error: { status: response.status, ...json.error } };
  } catch {
    return { data: null, error: { status: 0, code: "offline", message: "The store can't be reached. Check your connection and try again." } };
  }
}
