// Shared formatting and helper utilities for TripMitra

export const FALLBACK_IMAGE =
  "https://placehold.co/800x550?text=Travel+Destination";

export const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export const getTimestampMillis = (value) => {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const formatDate = (value, fallback = "—") => {
  if (!value) return fallback;
  const date =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? (() => {
          const [y, m, d] = value.split("-").map(Number);
          return new Date(y, m - 1, d);
        })()
      : new Date(getTimestampMillis(value));

  if (Number.isNaN(date.getTime()) || date.getTime() === 0) return fallback;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Local YYYY-MM-DD (avoids UTC off-by-one issue with toISOString)
export const getTodayLocalISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const isPastDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return dateStr < getTodayLocalISO();
};

export const normalizeStatus = (status) => {
  const raw = String(status || "Pending").trim().toLowerCase();
  if (raw === "confirmed") return "Confirmed";
  if (raw === "completed") return "Completed";
  if (raw === "cancelled" || raw === "canceled") return "Cancelled";
  return "Pending";
};

export const canCancelBooking = (booking) => {
  const status = normalizeStatus(booking?.status);
  if (status === "Cancelled" || status === "Completed") return false;
  if (isPastDate(booking?.date)) return false;
  return true;
};

export const getStatusVariant = (status) => {
  switch (normalizeStatus(status)) {
    case "Confirmed":
      return { bg: "success", text: "white" };
    case "Completed":
      return { bg: "primary", text: "white" };
    case "Cancelled":
      return { bg: "danger", text: "white" };
    default:
      return { bg: "warning", text: "dark" };
  }
};

export const parseDurationDays = (durationStr = "") => {
  const match = String(durationStr).match(/(\d+)\s*Day/i);
  return match ? Number(match[1]) : 0;
};

export const getFirebaseErrorMessage = (error) => {
  const code = error?.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before finishing.";
    case "auth/cancelled-popup-request":
      return "Sign-in request was cancelled. Please try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    case "permission-denied":
      return "You do not have permission to perform this action.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
};

export const handleImgError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = "true";
  e.currentTarget.src = FALLBACK_IMAGE;
};
