import { cn } from "@/lib/utils";

export function Table({ className, ...props }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80">
      <div className="overflow-x-auto">
        <table className={cn("min-w-full divide-y divide-border", className)} {...props} />
      </div>
    </div>
  );
}

export function THead({ className, ...props }) {
  return (
    <thead
      className={cn("bg-slate-100/70 dark:bg-slate-900/50", className)}
      {...props}
    />
  );
}

export function TBody({ className, ...props }) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />;
}

export function TR({ className, ...props }) {
  return (
    <tr
      className={cn(
        "transition hover:bg-slate-100/50 dark:hover:bg-slate-900/35",
        className
      )}
      {...props}
    />
  );
}

export function TH({ className, ...props }) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

export function TD({ className, ...props }) {
  return (
    <td className={cn("px-4 py-3 align-top text-sm text-foreground", className)} {...props} />
  );
}

