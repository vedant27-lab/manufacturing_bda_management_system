import { useEffect, useMemo, useState } from "react";
import api from "@/api/client";
import MetricCard from "@/components/MetricCard";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
} from "@/lib/formatters";

export default function ProfilePage() {
  const { user, refreshCurrentUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    avatar: "",
    password: "",
  });
  const [performanceEntry, setPerformanceEntry] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      avatar: user?.avatar || "",
      password: "",
    });
  }, [user]);

  useEffect(() => {
    let ignore = false;

    const loadPerformance = async () => {
      try {
        const response = await api.get("/performance");
        if (!ignore) {
          setPerformanceEntry(response.data.performance?.[0] || null);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(getErrorMessage(requestError, "Unable to load profile performance"));
        }
      }
    };

    loadPerformance();

    return () => {
      ignore = true;
    };
  }, []);

  const profileMetrics = useMemo(
    () => [
      {
        label: "Assigned Leads",
        value: performanceEntry?.assignedLeads ?? 0,
        accent: "from-sky-500/20 to-cyan-500/10",
      },
      {
        label: "Converted Leads",
        value: performanceEntry?.convertedLeads ?? 0,
        accent: "from-emerald-500/20 to-teal-500/10",
      },
      {
        label: "Conversion Rate",
        value: `${performanceEntry?.conversionRate ?? 0}%`,
        accent: "from-indigo-500/20 to-sky-500/10",
      },
      {
        label: "Revenue Generated",
        value: formatCurrency(performanceEntry?.revenueGenerated ?? 0),
        accent: "from-amber-500/20 to-yellow-500/10",
      },
    ],
    [performanceEntry]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.put("/users/profile", {
        ...form,
        password: form.password || undefined,
      });
      await refreshCurrentUser();
      setForm((current) => ({ ...current, password: "" }));
      setSuccess("Profile updated successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {profileMetrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            accent={metric.accent}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Account Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={user?.name} src={user?.avatar} className="h-16 w-16 rounded-[1.4rem]" />
              <div>
                <p className="text-xl font-semibold">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard label="Role" value={user?.role?.toUpperCase()} />
              <InfoCard label="Joined" value={formatDate(user?.createdAt)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Update Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              <Field label="Full Name">
                <Input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </Field>
              <Field label="Email">
                <Input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </Field>
              <Field label="Avatar URL" className="md:col-span-2">
                <Input name="avatar" value={form.avatar} onChange={handleChange} />
              </Field>
              <Field label="New Password" className="md:col-span-2">
                <Input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Leave blank to keep the current password"
                />
              </Field>

              {error ? (
                <div className="md:col-span-2 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                  {error}
                </div>
              ) : null}
              {success ? (
                <div className="md:col-span-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                  {success}
                </div>
              ) : null}

              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, className, children }) {
  return (
    <label className={className}>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="glass-panel p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}

