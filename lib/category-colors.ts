const categoryColorMap: Record<string, { bg: string; text: string; border: string; sparkline: string; className: string }> = {
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-800",
    sparkline: "#f59e0b",
    className: "category-activity",
  },
  violet: {
    bg: "bg-violet-50 dark:bg-violet-950/30",
    text: "text-violet-700 dark:text-violet-400",
    border: "border-violet-200 dark:border-violet-800",
    sparkline: "#8b5cf6",
    className: "category-sleep",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-200 dark:border-red-800",
    sparkline: "#ef4444",
    className: "category-health-body",
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-200 dark:border-emerald-800",
    sparkline: "#10b981",
    className: "category-mood",
  },
  slate: {
    bg: "bg-slate-50 dark:bg-slate-950/30",
    text: "text-slate-700 dark:text-slate-400",
    border: "border-slate-200 dark:border-slate-800",
    sparkline: "#64748b",
    className: "category-custom",
  },
};

export function getCategoryColors(color: string) {
  return categoryColorMap[color] ?? categoryColorMap.slate;
}
