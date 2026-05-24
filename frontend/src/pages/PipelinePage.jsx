import { useEffect, useMemo, useState } from "react";
import api from "@/api/client";
import KanbanColumn from "@/components/KanbanColumn";
import LeadDetailsDialog from "@/components/LeadDetailsDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STATUS_OPTIONS, STATUS_LABELS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/formatters";

export default function PipelinePage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [detailsLead, setDetailsLead] = useState(null);

  const loadLeads = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/leads", {
        params: { sort: "newest" },
      });
      setLeads(response.data.leads);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load pipeline"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const leadMap = useMemo(
    () =>
      STATUS_OPTIONS.reduce((accumulator, status) => {
        accumulator[status] = leads.filter((lead) => lead.status === status);
        return accumulator;
      }, {}),
    [leads]
  );

  const handleDropLead = async (status) => {
    if (!draggedLeadId) {
      return;
    }

    const currentLead = leads.find((lead) => lead._id === draggedLeadId);
    if (!currentLead || currentLead.status === status) {
      setDraggedLeadId(null);
      return;
    }

    try {
      const response = await api.put(`/leads/${draggedLeadId}`, { status });
      setLeads((currentLeads) =>
        currentLeads.map((lead) =>
          lead._id === draggedLeadId ? response.data.lead : lead
        )
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to move lead"));
    } finally {
      setDraggedLeadId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Board</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag leads between stages to reflect the commercial reality in real time.
          </p>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="mb-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="rounded-2xl border border-dashed border-border/80 px-4 py-10 text-center text-sm text-muted-foreground">
              Loading pipeline...
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-6">
              {STATUS_OPTIONS.map((status) => (
                <KanbanColumn
                  key={status}
                  title={STATUS_LABELS[status]}
                  status={status}
                  leads={leadMap[status] || []}
                  activeLeadId={draggedLeadId}
                  onDragLead={setDraggedLeadId}
                  onDropLead={handleDropLead}
                  onOpenLead={setDetailsLead}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <LeadDetailsDialog
        open={Boolean(detailsLead)}
        onClose={() => setDetailsLead(null)}
        lead={detailsLead}
      />
    </div>
  );
}

