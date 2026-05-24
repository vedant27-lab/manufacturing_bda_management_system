import {
  Eye,
  PencilLine,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/api/client";
import LeadDetailsDialog from "@/components/LeadDetailsDialog";
import LeadFormDialog from "@/components/LeadFormDialog";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { SORT_OPTIONS, STATUS_OPTIONS } from "@/lib/constants";
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
} from "@/lib/formatters";

const defaultFilters = {
  search: "",
  status: "ALL",
  assignedTo: "ALL",
  sort: "newest",
};

export default function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [detailsLead, setDetailsLead] = useState(null);
  const [editingLead, setEditingLead] = useState(null);

  const loadUsers = async () => {
    if (!isAdmin) {
      return;
    }

    const response = await api.get("/users");
    setUsers(response.data.users);
  };

  const loadLeads = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        sort: filters.sort,
      };

      if (filters.search) {
        params.search = filters.search;
      }
      if (filters.status !== "ALL") {
        params.status = filters.status;
      }
      if (isAdmin && filters.assignedTo !== "ALL") {
        params.assignedTo = filters.assignedTo;
      }

      const response = await api.get("/leads", { params });
      setLeads(response.data.leads);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load leads"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [filters, isAdmin]);

  useEffect(() => {
    loadUsers().catch((requestError) =>
      setError(getErrorMessage(requestError, "Unable to load users"))
    );
  }, [isAdmin]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleSubmitLead = async (payload) => {
    setSubmitting(true);

    try {
      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, payload);
      } else {
        await api.post("/leads", payload);
      }

      setFormOpen(false);
      setEditingLead(null);
      await loadLeads();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save lead"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (leadId) => {
    const confirmed = window.confirm("Delete this lead permanently?");
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/leads/${leadId}`);
      await loadLeads();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to delete lead"));
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Lead Management</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Search, assign, and progress manufacturing prospects with controlled access.
            </p>
          </div>
          {isAdmin ? (
            <Button
              type="button"
              onClick={() => {
                setEditingLead(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Lead
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_0.9fr_0.9fr_0.9fr]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                name="search"
                placeholder="Search company, contact, email..."
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
            <Select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
            <Select name="sort" value={filters.sort} onChange={handleFilterChange}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {isAdmin ? (
              <Select
                name="assignedTo"
                value={filters.assignedTo}
                onChange={handleFilterChange}
              >
                <option value="ALL">All BDAs</option>
                {users
                  .filter((item) => item.role === "bda")
                  .map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
              </Select>
            ) : (
              <div className="glass-panel flex items-center px-4 text-sm text-muted-foreground">
                Restricted to your assigned portfolio.
              </div>
            )}
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          <Table>
            <THead>
              <TR>
                <TH>Company</TH>
                <TH>Contact</TH>
                <TH>Status</TH>
                <TH>Value</TH>
                <TH>Follow-Up</TH>
                <TH>Assigned</TH>
                <TH className="text-right">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {loading ? (
                <TR>
                  <TD colSpan={7} className="py-10 text-center text-muted-foreground">
                    Loading leads...
                  </TD>
                </TR>
              ) : leads.length ? (
                leads.map((lead) => (
                  <TR key={lead._id}>
                    <TD>
                      <div>
                        <p className="font-semibold">{lead.companyName}</p>
                        <p className="text-xs text-muted-foreground">
                          {lead.industry}
                        </p>
                      </div>
                    </TD>
                    <TD>
                      <div>
                        <p>{lead.contactPerson}</p>
                        <p className="text-xs text-muted-foreground">{lead.email}</p>
                      </div>
                    </TD>
                    <TD>
                      <StatusBadge status={lead.status} />
                    </TD>
                    <TD className="font-semibold">
                      {formatCurrency(lead.expectedDealValue)}
                    </TD>
                    <TD>{formatDate(lead.followUpDate)}</TD>
                    <TD>{lead.assignedTo?.name || "Unassigned"}</TD>
                    <TD className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          type="button"
                          onClick={() => setDetailsLead(lead)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          type="button"
                          onClick={() => {
                            setEditingLead(lead);
                            setFormOpen(true);
                          }}
                        >
                          <PencilLine className="h-4 w-4" />
                        </Button>
                        {isAdmin ? (
                          <Button
                            variant="destructive"
                            size="icon"
                            type="button"
                            onClick={() => handleDelete(lead._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                    </TD>
                  </TR>
                ))
              ) : (
                <TR>
                  <TD colSpan={7} className="py-10 text-center text-muted-foreground">
                    No leads matched the current filters.
                  </TD>
                </TR>
              )}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <LeadFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingLead(null);
        }}
        onSubmit={handleSubmitLead}
        lead={editingLead}
        users={users.filter((item) => item.role === "bda")}
        isAdmin={isAdmin}
        loading={submitting}
      />

      <LeadDetailsDialog
        open={Boolean(detailsLead)}
        onClose={() => setDetailsLead(null)}
        lead={detailsLead}
      />
    </div>
  );
}

