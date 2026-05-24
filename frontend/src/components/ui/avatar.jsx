import { getInitials } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export function Avatar({ src, name, className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn("h-10 w-10 rounded-2xl object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-sm font-bold text-primary",
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}

