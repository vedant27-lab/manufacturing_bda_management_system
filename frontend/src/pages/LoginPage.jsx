import { Factory, ShieldCheck, Workflow } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/formatters";

export default function LoginPage() {
  const { login, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "admin@manufacturingbda.com",
    password: "Admin@123",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to sign in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-7xl justify-end">
        <ThemeToggle />
      </div>
      <div className="mx-auto mt-6 grid min-h-[calc(100vh-7rem)] max-w-7xl items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="relative overflow-hidden">
          <CardContent className="subtle-grid p-8 sm:p-10 lg:p-12">
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-sky-500/20 via-cyan-400/10 to-transparent" />
            <div className="relative space-y-8">
              <div className="flex items-center gap-4">
                <div className="rounded-[1.8rem] bg-primary/10 p-4 text-primary">
                  <Factory className="h-10 w-10" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    Manufacturing BDA
                  </p>
                  <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">
                    Premium pipeline control for industrial sales teams.
                  </h1>
                </div>
              </div>

              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                Manage manufacturing leads, assign BDAs, track negotiations, and
                close high-value deals with a clean enterprise dashboard built for
                day-to-day execution.
              </p>

              <div className="grid gap-4 md:grid-cols-3">
                <Feature
                  icon={Workflow}
                  title="Pipeline Visibility"
                  description="Move leads from new inquiry to won deal with clear ownership."
                />
                <Feature
                  icon={ShieldCheck}
                  title="Role-Based Access"
                  description="Admins control the team, BDAs focus on their assigned portfolio."
                />
                <Feature
                  icon={Factory}
                  title="Manufacturing Context"
                  description="Track products, industries, follow-ups, and expected commercial value."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mx-auto w-full max-w-xl">
          <CardContent className="p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Secure Access
              </p>
              <h2 className="mt-2 text-3xl font-extrabold">Sign in</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Use the seeded admin or BDA credentials to enter the workspace.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Email</span>
                <Input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Password</span>
                <Input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </label>
              {error ? (
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                  {error}
                </div>
              ) : null}
              <Button className="w-full" size="lg" type="submit" disabled={loading}>
                {loading ? "Signing In..." : "Access Dashboard"}
              </Button>
            </form>

            <div className="mt-8 grid gap-3 rounded-2xl border border-border/70 bg-white/55 p-4 text-sm dark:bg-slate-900/35">
              <p className="font-semibold">Seeded credentials</p>
              <p className="text-muted-foreground">
                Admin: <span className="font-medium">admin@manufacturingbda.com</span>{" "}
                / <span className="font-medium">Admin@123</span>
              </p>
              <p className="text-muted-foreground">
                BDA: <span className="font-medium">riya@manufacturingbda.com</span> /
                <span className="font-medium"> Bda@1234</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, description }) {
  return (
    <div className="glass-panel p-5">
      <div className="mb-4 inline-flex rounded-2xl bg-white/65 p-3 text-primary dark:bg-slate-950/45">
        <Icon className="h-5 w-5" />
      </div>
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

