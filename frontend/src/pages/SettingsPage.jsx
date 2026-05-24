import { Plus, PencilLine } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/api/client";
import ThemeToggle from "@/components/ThemeToggle";
import UserFormDialog from "@/components/UserFormDialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { formatDate, getErrorMessage } from "@/lib/formatters";

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const isAdmin = user?.role === "admin";

  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    if (!isAdmin) {
      return;
    }

    try {
      const response = await api.get("/users");
      setUsers(response.data.users);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load users"));
    }
  };

  useEffect(() => {
    loadUsers();
  }, [isAdmin]);

  const handleSubmitUser = async (payload) => {
    setSubmitting(true);
    setError("");

    try {
      if (editingUser) {
        await api.put(`/users/${editingUser._id}`, payload);
      } else {
        await api.post("/auth/register", payload);
      }

      setDialogOpen(false);
      setEditingUser(null);
      await loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save user"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Workspace Theme</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="glass-panel flex items-center justify-between p-4">
              <div>
                <p className="font-semibold">Current mode</p>
                <p className="text-sm text-muted-foreground">
                  Toggle the dashboard between light and dark appearances.
                </p>
              </div>
              <ThemeToggle />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`rounded-2xl border p-4 text-left transition ${
                  theme === "light"
                    ? "border-primary/40 bg-primary/10"
                    : "border-border/70 bg-white/55 dark:bg-slate-900/35"
                }`}
              >
                <p className="font-semibold">Light Mode</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Clear enterprise contrast for daytime usage.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`rounded-2xl border p-4 text-left transition ${
                  theme === "dark"
                    ? "border-primary/40 bg-primary/10"
                    : "border-border/70 bg-white/55 dark:bg-slate-900/35"
                }`}
              >
                <p className="font-semibold">Dark Mode</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Reduced glare for monitoring-heavy workflows.
                </p>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Environment</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <InfoCard
              label="API Base URL"
              value={import.meta.env.VITE_API_URL || "http://localhost:5000/api"}
            />
            <InfoCard
              label="Access Scope"
              value={isAdmin ? "Admin Workspace" : "BDA Workspace"}
            />
          </CardContent>
        </Card>
      </div>

      {isAdmin ? (
        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>User Management</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Create and maintain admins and business development associates.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="mb-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {error}
              </div>
            ) : null}
            <Table>
              <THead>
                <TR>
                  <TH>User</TH>
                  <TH>Role</TH>
                  <TH>Created</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {users.map((teamUser) => (
                  <TR key={teamUser._id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={teamUser.name}
                          src={teamUser.avatar}
                          className="h-10 w-10 rounded-xl"
                        />
                        <div>
                          <p className="font-semibold">{teamUser.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {teamUser.email}
                          </p>
                        </div>
                      </div>
                    </TD>
                    <TD>
                      <Badge variant={teamUser.role === "admin" ? "warning" : "info"}>
                        {teamUser.role.toUpperCase()}
                      </Badge>
                    </TD>
                    <TD>{formatDate(teamUser.createdAt)}</TD>
                    <TD className="text-right">
                      <Button
                        variant="outline"
                        size="icon"
                        type="button"
                        onClick={() => {
                          setEditingUser(teamUser);
                          setDialogOpen(true);
                        }}
                      >
                        <PencilLine className="h-4 w-4" />
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <UserFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleSubmitUser}
        user={editingUser}
        loading={submitting}
      />
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="glass-panel p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 break-all font-semibold">{value}</p>
    </div>
  );
}

