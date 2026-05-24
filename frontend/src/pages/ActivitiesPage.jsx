import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "@/api/client";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/StatusBadge";
import {
  formatDateTime,
  formatStatus,
  getErrorMessage,
} from "@/lib/formatters";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadActivities = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/activities");
        if (!ignore) {
          setActivities(response.data.activities);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(getErrorMessage(requestError, "Unable to load activities"));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadActivities();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredActivities = useMemo(() => {
    if (!search) {
      return activities;
    }

    const query = search.toLowerCase();
    return activities.filter((activity) =>
      [activity.action, activity.userId?.name, activity.leadId?.companyName]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [activities, search]);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Activity Timeline</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Operational audit log for assignments, stage changes, quotations, and closures.
          </p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search activities..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <div className="relative mt-2 space-y-4 before:absolute before:left-5 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
          {loading ? (
            <div className="rounded-2xl border border-dashed border-border/80 px-4 py-10 text-center text-sm text-muted-foreground">
              Loading activities...
            </div>
          ) : filteredActivities.length ? (
            filteredActivities.map((activity) => (
              <div key={activity._id} className="relative pl-12">
                <div className="absolute left-0 top-4 h-10 w-10 rounded-2xl border border-white/20 bg-white/80 p-1 shadow-sm dark:border-white/10 dark:bg-slate-950/60">
                  <Avatar
                    name={activity.userId?.name}
                    src={activity.userId?.avatar}
                    className="h-full w-full rounded-xl"
                  />
                </div>
                <div className="glass-panel p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {activity.userId?.name} • {activity.action}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {activity.leadId?.companyName}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={activity.leadId?.status}>
                        {formatStatus(activity.leadId?.status)}
                      </StatusBadge>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatDateTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-border/80 px-4 py-10 text-center text-sm text-muted-foreground">
              No activities matched the current search.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

