import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

export const formatDate = (date) => dayjs(date).format("DD MMM YYYY");
export const formatDateTime = (date) =>
  dayjs(date).format("DD MMM YYYY, hh:mm A");
export const fromNow = (date) => dayjs(date).fromNow();
export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const STATUS_LABELS = {
  pending_payment: "Pending Payment",
  payment_done: "Payment Done",
  documents_pending: "Documents Pending",
  documents_uploaded: "Documents Uploaded",
  under_review: "Under Review",
  filing_in_progress: "Filing in Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
};

export const STATUS_COLORS = {
  pending_payment: "badge-orange",
  payment_done: "badge-blue",
  documents_pending: "badge-orange",
  documents_uploaded: "badge-blue",
  under_review: "badge-purple",
  filing_in_progress: "badge-blue",
  completed: "badge-green",
  cancelled: "badge-red",
  disputed: "badge-red",
};

export const VERIFICATION_COLORS = {
  pending: "badge-orange",
  verified: "badge-green",
  rejected: "badge-red",
  re_upload_requested: "badge-orange",
};

export const TASK_COLORS = {
  todo: "badge-gray",
  in_progress: "badge-blue",
  completed: "badge-green",
  blocked: "badge-red",
};

export const getInitials = (name = "") =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

export const truncate = (str, n = 80) =>
  str?.length > n ? str.slice(0, n) + "..." : str;

export const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
