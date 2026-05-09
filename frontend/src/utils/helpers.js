export const formatCurrency = (amount) =>
  `৳${Number(amount).toLocaleString("en-BD")}`;

export const formatDate = (dateStr) => {
  try {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
    });
  } catch { return dateStr; }
};

export const truncate = (str, n = 80) =>
  str?.length > n ? str.slice(0, n) + "…" : str;

export const getInitials = (name = "") =>
  name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();

export const statusColor = (status) => {
  const map = {
    pending:   "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100  text-green-800",
    cancelled: "bg-red-100    text-red-800",
    completed: "bg-blue-100   text-blue-800",
  };
  return map[status] || "bg-stone-100 text-stone-600";
};
