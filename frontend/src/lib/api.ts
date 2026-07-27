import type {
  ApiResponse,
  AuthResult,
  Book,
  DashboardStats,
  User,
} from "./types";

const API_BASE = "/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("bb_token");
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem("bb_token", token);
    else window.localStorage.removeItem("bb_token");
  } catch {
    // storage unavailable
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String((payload as { message?: string }).message)
        : typeof payload === "string"
          ? payload
          : "Request failed";
    throw new Error(message);
  }

  if (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    "data" in payload
  ) {
    return (payload as ApiResponse<T>).data;
  }

  return payload as T;
}

export const api = {
  auth: {
    register: (data: {
      email: string;
      password: string;
      fullName: string;
      university: string;
    }) =>
      request<AuthResult>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<AuthResult>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    me: () => request<User>("/auth/me"),
  },
  books: {
    list: (params: Record<string, string> = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request<Book[]>(`/books${qs ? `?${qs}` : ""}`);
    },
    get: (id: string | number) => request<Book>(`/books/${id}`),
    create: (
      data: Partial<Book> & { title: string; author: string; category: string; condition: string },
      imageFile?: File | null,
    ) => {
      const form = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null) form.append(k, String(v));
      });
      if (imageFile) form.append("image", imageFile);
      return request<Book>("/books", { method: "POST", body: form });
    },
    update: (
      id: string | number,
      data: Partial<Book>,
      imageFile?: File | null,
    ) => {
      const form = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null) form.append(k, String(v));
      });
      if (imageFile) form.append("image", imageFile);
      return request<Book>(`/books/${id}`, { method: "PUT", body: form });
    },
    remove: (id: string | number) =>
      request<{ deleted: boolean }>(`/books/${id}`, { method: "DELETE" }),
  },
  donations: {
    create: (data: Record<string, string | File | Blob | null | undefined>) => {
      const form = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) form.append(key, value);
      });
      return request<unknown>("/donations", { method: "POST", body: form });
    },
    list: (params: Record<string, string> = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request<unknown[]>(`/donations${qs ? `?${qs}` : ""}`);
    },
    approve: (id: string) =>
      request<unknown>(`/donations/${id}/approve`, { method: "PATCH" }),
    reject: (id: string, reason: string) =>
      request<unknown>(`/donations/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }),
  },
  users: {
    list: (params: Record<string, string> = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request<User[]>(`/users${qs ? `?${qs}` : ""}`);
    },
    update: (id: string, data: Partial<User>) =>
      request<User>(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request<void>(`/users/${id}`, { method: "DELETE" }),
  },
  dashboard: {
    stats: () => request<DashboardStats>("/dashboard/stats"),
    publicStats: () =>
      request<{ totalBooks: number; totalDonors: number; totalUniversities: number }>(
        "/dashboard/public-stats",
      ),
  },
};
