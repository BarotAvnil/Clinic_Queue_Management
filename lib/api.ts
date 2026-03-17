"use client";

const BASE_URL = "https://cmsback.sampaarsh.cloud";

export function isLoggedIn() {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("token");
  return token !== null && token !== "undefined" && token !== "null";
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<{ ok: boolean; data?: T; error?: string }> {
  if (typeof window === "undefined") return { ok: false, error: "Not in browser" };
  
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  } as HeadersInit;

  try {
    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    

    let json: any = {};
    const text = await res.text();
    if (text) {
      try {
        json = JSON.parse(text);
      } catch (e) {
        console.error("Failed to parse JSON", e);
      }
    }
    
    if (res.ok) {
      const data = json.data ?? json.result ?? json;
      return { ok: true, data };
    } else {
      return { ok: false, error: json.error || "Request failed" };
    }
  } catch (err) {
    console.error("API Request error:", err);
    return { ok: false, error: "Network error" };
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body: any) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: any) => request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  put: <T>(path: string, body: any) => request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
