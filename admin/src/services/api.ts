import type { PaginationMeta } from "../../../shared/types/index.ts";

export class ApiClientError extends Error {
  code: string;
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export interface ApiResult<T> {
  data: T;
  meta?: PaginationMeta;
}

const API_BASE = "/api/admin";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {};
  if (!isFormData && options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new ApiClientError(
      0,
      "BACKEND_UNREACHABLE",
      "Cannot reach the UPSHIFT backend API (http://localhost:4000). Ensure `npm run dev` is running in /backend."
    );
  }

  const json = (await res.json().catch(() => null)) as
    | {
        ok?: boolean;
        data?: T;
        meta?: PaginationMeta;
        code?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
      }
    | null;

  if (!res.ok || !json?.ok) {
    throw new ApiClientError(
      res.status,
      json?.code || "REQUEST_FAILED",
      json?.message || `Request failed with HTTP ${res.status}.`,
      json?.fieldErrors
    );
  }

  return { data: json.data as T, meta: json.meta };
}

export const api = {
  get: <T,>(path: string) => apiRequest<T>(path, { method: "GET" }),
  post: <T,>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T,>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T,>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  del: <T,>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};

export async function downloadProtectedFile(path: string, fallbackFileName: string): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, { credentials: "include" });
  if (!res.ok) {
    throw new ApiClientError(res.status, "DOWNLOAD_FAILED", "Could not download file.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fallbackFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
