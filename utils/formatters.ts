export function formatCurrency(amount: number | string | any): string {
  const num = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function formatRelativeTime(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(date);
}

export function formatConditionLabel(condition: string): { label: string; color: string; badgeBg: string } {
  switch (condition) {
    case "NEW":
      return {
        label: "Brand New",
        color: "text-emerald-700 dark:text-emerald-300",
        badgeBg: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800",
      };
    case "LIKE_NEW":
      return {
        label: "Like New",
        color: "text-blue-700 dark:text-blue-300",
        badgeBg: "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800",
      };
    case "GOOD":
      return {
        label: "Good Condition",
        color: "text-amber-700 dark:text-amber-300",
        badgeBg: "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800",
      };
    case "FAIR":
      return {
        label: "Fair Condition",
        color: "text-orange-700 dark:text-orange-300",
        badgeBg: "bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-800",
      };
    default:
      return {
        label: condition,
        color: "text-gray-700 dark:text-gray-300",
        badgeBg: "bg-gray-50 border-gray-200 dark:bg-gray-900/40 dark:border-gray-800",
      };
  }
}

export function formatProductStatus(status: string): { label: string; color: string; bg: string } {
  switch (status) {
    case "ACTIVE":
      return { label: "Active", color: "text-emerald-700 dark:text-emerald-300", bg: "bg-emerald-100 dark:bg-emerald-950/50" };
    case "SOLD":
      return { label: "Sold", color: "text-purple-700 dark:text-purple-300", bg: "bg-purple-100 dark:bg-purple-950/50" };
    case "DRAFT":
      return { label: "Draft", color: "text-gray-700 dark:text-gray-300", bg: "bg-gray-100 dark:bg-gray-800" };
    case "REMOVED":
      return { label: "Removed", color: "text-red-700 dark:text-red-300", bg: "bg-red-100 dark:bg-red-950/50" };
    default:
      return { label: status, color: "text-gray-600", bg: "bg-gray-100" };
  }
}
