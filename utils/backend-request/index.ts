import { backendFetch } from "@/utils/api-call";

// A field-level validation error from the backend (`path` = the field name, "design.activity" and the like).
export interface FieldError {
  path: string;
  message: string;
}

export interface BackendResult<T> {
  status: number;
  // The envelope's `data` on success, as the backend sent it (an object, a list, or [object] on older endpoints).
  data?: T;
  // The backend's own message on failure (e.g. 409 "This slot already has a live template. Stop it first").
  message?: string;
  // data.errors on a validation failure; empty otherwise (429 and 500 bodies have none).
  errors?: FieldError[];
}

export type QueryParams = Record<string, string | number | undefined>;

const NETWORK_ERROR = "Please check your network and try again.";

// "?a=1&b=2" without the empty values; "" when nothing is left.
export const toQuery = (params?: QueryParams) => {
  const entries = Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== "");
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString()}` : "";
};

// A backend call through backendFetch (not apiCall), so the backend's message reaches the screen untouched, no
// toast is shown and nothing is cached. A FormData body is sent as multipart: the browser sets the
// Content-Type with its boundary.
export async function backendRequest<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  endpoint: string,
  { params, body, headers }: { params?: QueryParams; body?: unknown; headers?: Record<string, string> } = {}
): Promise<BackendResult<T>> {
  const multipart = body instanceof FormData;
  try {
    const res = await backendFetch(`${endpoint}${toQuery(params)}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !multipart && { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (res.ok) return { status: res.status, data: json?.data as T };
    return {
      status: res.status,
      message: json?.message || "Something went wrong, please try again.",
      errors: Array.isArray(json?.data?.errors) ? (json.data.errors as FieldError[]) : [],
    };
  } catch {
    return { status: 0, message: NETWORK_ERROR };
  }
}
