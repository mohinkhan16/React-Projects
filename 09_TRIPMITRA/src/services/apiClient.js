// Optional trusted backend API client (Cloud Functions or Express server)
// Configure VITE_API_BASE_URL in .env to enable server-side Razorpay, AI, and email flows.

const RAW_BASE = import.meta.env.VITE_API_BASE_URL || "";
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

export const isBackendConfigured = Boolean(API_BASE_URL);

export const postApi = async (path, payload, idToken = null) => {
  if (!isBackendConfigured) {
    return {
      ok: false,
      configured: false,
      error:
        "Backend API is not configured yet. Set VITE_API_BASE_URL in .env and deploy the server/Cloud Functions.",
    };
  }

  try {
    const headers = { "Content-Type": "application/json" };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        configured: true,
        status: res.status,
        error: data?.error || data?.message || `Request failed (${res.status})`,
      };
    }

    return { ok: true, configured: true, data };
  } catch (error) {
    return {
      ok: false,
      configured: true,
      error: error?.message || "Unable to reach backend server.",
    };
  }
};
