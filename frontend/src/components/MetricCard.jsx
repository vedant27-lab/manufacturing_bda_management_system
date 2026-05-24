import { TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function MetricCard({
  label,
  value,
  helper,
  icon: Icon = TrendingUp,
  accent,
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="relative p-6">
        <div
          className={`absolute inset-x-0 top-0 h-24 rounded-b-[40px] bg-gradient-to-br ${accent}`}
        />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
            {helper ? (
              <p className="mt-2 text-sm text-muted-foreground">{helper}</p>
            ) : null}
          </div>
          <div className="rounded-2xl border border-white/35 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-950/45">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

