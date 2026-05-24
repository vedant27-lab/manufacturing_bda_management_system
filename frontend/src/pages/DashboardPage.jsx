import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  CircleDollarSign,
  PieChart as PieChartIcon,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import MetricCard from "@/components/MetricCard";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import api from "@/api/client";
import { KPI_META } from "@/lib/constants";
import {
  formatCurrency,
  formatDateTime,
  formatStatus,
  getErrorMessage,
} from "@/lib/formatters";

const pieColors = ["#38bdf8", "#60a5fa", "#f59e0b", "#0ea5e9", "#10b981", "#fb7185"];

const metricIcons = {
  totalLeads: BriefcaseBusiness,
  activeLeads: Target,
  wonDeals: CircleDollarSign,
  lostDeals: Activity,
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/dashboard");
        if (!ignore) {
          setData(response.data);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(getErrorMessage(requestError, "Unable to load dashboard"));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return <LoadingPanel label="Loading dashboard analytics..." />;
  }

  if (error) {
    return <ErrorPanel message={error} />;
  }

  const metrics = data?.metrics || {};
  const charts = data?.charts || {};

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-4 md:grid-cols-2">
        {KPI_META.map((item) => (
          <MetricCard
            key={item.key}
            label={item.label}
            value={metrics[item.key] ?? 0}
            icon={metricIcons[item.key]}
            accent={item.accent}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <MetricCard
          label="Revenue Forecast"
          value={formatCurrency(metrics.revenueForecast)}
          helper="Expected value from active pipeline stages."
          icon={CircleDollarSign}
          accent="from-emerald-500/20 to-teal-500/10"
        />
        <MetricCard
          label="Conversion Rate"
          value={`${metrics.conversionRate || 0}%`}
          helper="Won deals against total visible lead volume."
          icon={PieChartIcon}
          accent="from-indigo-500/20 to-sky-500/10"
        />
        <MetricCard
          label="Recent Activity Pulse"
          value={data?.recentActivities?.length || 0}
          helper="Latest tracked actions from the team and pipeline."
          icon={BarChart3}
          accent="from-orange-500/20 to-amber-500/10"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <ChartCard title="Leads by Status">
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={charts.leadsByStatus}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                innerRadius={65}
                paddingAngle={4}
              >
                {charts.leadsByStatus?.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={pieColors[index % pieColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Deal Progress">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={charts.monthlyDealProgress}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="created" stroke="#38bdf8" strokeWidth={3} />
              <Line type="monotone" dataKey="won" stroke="#10b981" strokeWidth={3} />
              <Line type="monotone" dataKey="lost" stroke="#fb7185" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <ChartCard title="Revenue Trend">
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={charts.revenueTrend}>
              <defs>
                <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.65} />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0ea5e9"
                strokeWidth={3}
                fill="url(#revenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="BDA Performance">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={charts.bdaPerformance}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis />
              <Tooltip formatter={(value, key) => (key === "revenue" ? formatCurrency(value) : value)} />
              <Legend />
              <Bar dataKey="revenue" fill="#0ea5e9" radius={[10, 10, 0, 0]} />
              <Bar dataKey="conversions" fill="#10b981" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Owner</TH>
                  <TH>Assigned</TH>
                  <TH>Converted</TH>
                  <TH>Conversion</TH>
                  <TH className="text-right">Revenue</TH>
                </TR>
              </THead>
              <TBody>
                {data?.teamPerformance?.map((entry) => (
                  <TR key={entry.userId}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <Avatar name={entry.name} className="h-9 w-9 rounded-xl" />
                        <span className="font-semibold">{entry.name}</span>
                      </div>
                    </TD>
                    <TD>{entry.assignedLeads}</TD>
                    <TD>{entry.convertedLeads}</TD>
                    <TD>{entry.conversionRate}%</TD>
                    <TD className="text-right font-semibold">
                      {formatCurrency(entry.revenueGenerated)}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recentActivities?.length ? (
              data.recentActivities.map((activityItem) => (
                <div
                  key={activityItem._id}
                  className="rounded-2xl border border-border/70 bg-white/55 p-4 dark:bg-slate-900/35"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={activityItem.userId?.name}
                      src={activityItem.userId?.avatar}
                      className="h-9 w-9 rounded-xl"
                    />
                    <div>
                      <p className="font-semibold">{activityItem.userId?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(activityItem.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <StatusBadge status={activityItem.leadId?.status}>
                      {formatStatus(activityItem.leadId?.status)}
                    </StatusBadge>
                    <p className="text-sm font-medium">{activityItem.action}</p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Lead: {activityItem.leadId?.companyName}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No activities have been recorded yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function LoadingPanel({ label }) {
  return (
    <div className="glass-card flex min-h-[300px] items-center justify-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function ErrorPanel({ message }) {
  return (
    <div className="glass-card rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
      {message}
    </div>
  );
}

