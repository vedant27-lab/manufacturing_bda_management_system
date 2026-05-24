import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/formatters";

export default function LeadDetailsDialog({ open, onClose, lead }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={lead?.companyName || "Lead details"}
      description="Lead metadata, owner information, and notes history."
    >
      {lead ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <InfoItem label="Contact Person" value={lead.contactPerson} />
            <InfoItem label="Email" value={lead.email} />
            <InfoItem label="Phone" value={lead.phone} />
            <InfoItem label="Industry" value={lead.industry} />
            <InfoItem label="Product" value={lead.productInterested} />
            <InfoItem
              label="Expected Value"
              value={formatCurrency(lead.expectedDealValue)}
            />
            <InfoItem label="Lead Source" value={lead.leadSource} />
            <InfoItem label="Follow-Up" value={formatDate(lead.followUpDate)} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass-panel p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Status
              </p>
              <div className="mt-3">
                <StatusBadge status={lead.status} />
              </div>
            </div>

            <div className="glass-panel p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Ownership
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={lead.assignedTo?.name || "Unassigned"} />
                <div>
                  <p className="font-semibold">
                    {lead.assignedTo?.name || "Unassigned"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {lead.assignedTo?.email || "No BDA assigned yet"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Notes Timeline
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Created {formatDateTime(lead.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {lead.notes?.length ? (
                lead.notes
                  .slice()
                  .reverse()
                  .map((note) => (
                    <div
                      key={note._id}
                      className="rounded-2xl border border-border/70 bg-white/55 p-4 dark:bg-slate-900/35"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={note.createdBy?.name || "User"}
                          src={note.createdBy?.avatar}
                          className="h-9 w-9 rounded-xl"
                        />
                        <div>
                          <p className="font-semibold">
                            {note.createdBy?.name || "Team Member"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(note.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {note.body}
                      </p>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No notes recorded for this lead.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="glass-panel p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}

