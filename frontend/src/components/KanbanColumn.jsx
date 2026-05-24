import StatusBadge from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export default function KanbanColumn({
  title,
  status,
  leads,
  onDropLead,
  onDragLead,
  onOpenLead,
  activeLeadId,
}) {
  const totalValue = leads.reduce(
    (sum, lead) => sum + Number(lead.expectedDealValue || 0),
    0
  );

  return (
    <div
      className="glass-card min-h-[520px] p-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => onDropLead(status)}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">
            {leads.length} leads • {formatCurrency(totalValue)}
          </p>
        </div>
        <StatusBadge status={status}>{leads.length}</StatusBadge>
      </div>

      <div className="space-y-3">
        {leads.map((lead) => (
          <button
            key={lead._id}
            type="button"
            draggable
            onClick={() => onOpenLead(lead)}
            onDragStart={() => onDragLead(lead._id)}
            className={cn(
              "w-full rounded-2xl border border-border/70 bg-white/70 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:bg-white dark:bg-slate-900/45 dark:hover:bg-slate-900/65",
              activeLeadId === lead._id && "ring-2 ring-primary/50"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{lead.companyName}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {lead.contactPerson}
                </p>
              </div>
              <StatusBadge status={lead.status} />
            </div>
            <div className="mt-4 grid gap-2 text-xs text-muted-foreground">
              <p>Product: {lead.productInterested}</p>
              <p>Value: {formatCurrency(lead.expectedDealValue)}</p>
              <p>Follow-Up: {formatDate(lead.followUpDate)}</p>
            </div>
          </button>
        ))}
        {leads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 px-4 py-8 text-center text-sm text-muted-foreground">
            Drop a lead here.
          </div>
        ) : null}
      </div>
    </div>
  );
}

