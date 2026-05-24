import { cn } from "@/lib/utils";

const variants = {
  neutral:
    "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-200",
  info: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-200",
  warning:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-200",
  success:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-200",
  destructive:
    "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-200",
};

export function Badge({ className, variant = "neutral", ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

