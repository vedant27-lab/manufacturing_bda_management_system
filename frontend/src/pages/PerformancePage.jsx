import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "@/api/client";
import MetricCard from "@/components/MetricCard";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, getErrorMessage } from "@/lib/formatters";

export default function PerformancePage() {
  const [data, setData] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadPerformance = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/performance");
        if (!ignore) {
          setData(response.data);
          setSelectedUserId(response.data.performance?.[0]?.userId || null);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(getErrorMessage(requestError, "Unable to load performance"));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadPerformance();

    return () => {
      ignore = true;
    };
  }, []);

  const performance = data?.performance || [];
  const selectedEntry = useMemo(
    () =>
      performance.find((entry) => String(entry.userId) === String(selectedUserId)) ||
      performance[0],
    [performance, selectedUserId]
  );

  if (loading) {
    return (
      <div className="glass-card flex min-h-[260px] items-center justify-center text-sm text-muted-foreground">
        Loading performance metrics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const totalAssigned = data?.overview?.totalAssignedLeads || 0;
  const totalConverted = data?.overview?.totalConvertedLeads || 0;
  const totalRevenue = data?.overview?.totalRevenue || 0;
  const averageConversion = totalAssigned
    ? `${((totalConverted / totalAssigned) * 100).toFixed(1)}%`
    : "0%";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Assigned Leads"
          value={totalAssigned}
          helper="Lead ownership across the visible team scope."
          accent="from-sky-500/20 to-cyan-500/10"
        />
        <MetricCard
          label="Converted Leads"
          value={totalConverted}
          helper="Deals marked won in the current dataset."
          accent="from-emerald-500/20 to-teal-500/10"
        />
        <MetricCard
          label="Revenue Generated"
          value={formatCurrency(totalRevenue)}
          helper="Revenue associated with won opportunities."
          accent="from-amber-500/20 to-yellow-500/10"
        />
        <MetricCard
          label="Average Conversion"
          value={averageConversion}
          helper="Overall close rate for the visible portfolio."
          accent="from-indigo-500/20 to-sky-500/10"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value, key) => (key === "revenueGenerated" ? formatCurrency(value) : value)} />
                <Legend />
                <Bar
                  dataKey="assignedLeads"
                  fill="#38bdf8"
                  radius={[10, 10, 0, 0]}
                />
                <Bar
                  dataKey="convertedLeads"
                  fill="#10b981"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {performance.map((entry) => (
              <button
                key={entry.userId}
                type="button"
                onClick={() => setSelectedUserId(entry.userId)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  String(entry.userId) === String(selectedEntry?.userId)
                    ? "border-primary/40 bg-primary/10"
                    : "border-border/70 bg-white/55 dark:bg-slate-900/35"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar name={entry.name} src={entry.avatar} className="h-10 w-10 rounded-xl" />
                  <div>
                    <p className="font-semibold">{entry.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {entry.convertedLeads} won • {entry.conversionRate}%
                    </p>
                  </div>
                </div>
                <p className="font-semibold">{formatCurrency(entry.revenueGenerated)}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Monthly Performance</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Selected owner: {selectedEntry?.name || "No owner selected"}
            </p>
          </div>
          {selectedEntry ? (
            <div className="flex gap-2">
              <Button variant="outline" type="button">
                Assigned: {selectedEntry.assignedLeads}
              </Button>
              <Button variant="outline" type="button">
                Revenue: {formatCurrency(selectedEntry.revenueGenerated)}
              </Button>
            </div>
          ) : null}
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={selectedEntry?.monthlyPerformance || []}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value, key) => (key === "revenue" ? formatCurrency(value) : value)} />
              <Legend />
              <Line
                type="monotone"
                dataKey="assigned"
                stroke="#38bdf8"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="won"
                stroke="#10b981"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#f59e0b"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

