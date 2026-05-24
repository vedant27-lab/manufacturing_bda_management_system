import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_OPTIONS } from "@/lib/constants";

const emptyForm = {
  companyName: "",
  contactPerson: "",
  email: "",
  phone: "",
  industry: "",
  productInterested: "",
  expectedDealValue: "",
  leadSource: "",
  status: "NEW",
  assignedTo: "",
  followUpDate: "",
  newNote: "",
};

const toDateInput = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";

export default function LeadFormDialog({
  open,
  onClose,
  onSubmit,
  lead,
  users,
  isAdmin,
  loading,
}) {
  const [form, setForm] = useState(emptyForm);

  const initialForm = useMemo(
    () =>
      lead
        ? {
            companyName: lead.companyName || "",
            contactPerson: lead.contactPerson || "",
            email: lead.email || "",
            phone: lead.phone || "",
            industry: lead.industry || "",
            productInterested: lead.productInterested || "",
            expectedDealValue: lead.expectedDealValue || "",
            leadSource: lead.leadSource || "",
            status: lead.status || "NEW",
            assignedTo: lead.assignedTo?._id || "",
            followUpDate: toDateInput(lead.followUpDate),
            newNote: "",
          }
        : emptyForm,
    [lead]
  );

  useEffect(() => {
    if (open) {
      setForm(initialForm);
    }
  }, [initialForm, open]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      expectedDealValue: Number(form.expectedDealValue || 0),
      assignedTo: form.assignedTo || null,
      followUpDate: form.followUpDate || null,
    };

    await onSubmit(payload);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={lead ? "Update lead" : "Create new lead"}
      description={
        isAdmin
          ? "Capture commercial details, assign an owner, and set the next action."
          : "Update status, follow-up timing, and field notes for your assigned lead."
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="lead-form" disabled={loading}>
            {loading ? "Saving..." : lead ? "Save Changes" : "Create Lead"}
          </Button>
        </div>
      }
    >
      <form
        id="lead-form"
        onSubmit={handleSubmit}
        className="grid gap-4 md:grid-cols-2"
      >
        {isAdmin ? (
          <>
            <Field label="Company Name">
              <Input
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                required
              />
            </Field>
            <Field label="Contact Person">
              <Input
                name="contactPerson"
                value={form.contactPerson}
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
            <Field label="Phone">
              <Input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </Field>
            <Field label="Industry">
              <Input
                name="industry"
                value={form.industry}
                onChange={handleChange}
                required
              />
            </Field>
            <Field label="Product Interested">
              <Input
                name="productInterested"
                value={form.productInterested}
                onChange={handleChange}
                required
              />
            </Field>
            <Field label="Expected Deal Value">
              <Input
                name="expectedDealValue"
                type="number"
                min="0"
                value={form.expectedDealValue}
                onChange={handleChange}
                required
              />
            </Field>
            <Field label="Lead Source">
              <Input
                name="leadSource"
                value={form.leadSource}
                onChange={handleChange}
                required
              />
            </Field>
          </>
        ) : null}

        <Field label="Status">
          <Select name="status" value={form.status} onChange={handleChange}>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        </Field>

        {isAdmin ? (
          <Field label="Assigned BDA">
            <Select
              name="assignedTo"
              value={form.assignedTo}
              onChange={handleChange}
            >
              <option value="">Unassigned</option>
              {users.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        <Field label="Follow-Up Date">
          <Input
            name="followUpDate"
            type="date"
            value={form.followUpDate}
            onChange={handleChange}
          />
        </Field>

        <Field
          label={lead ? "Add Note" : "Opening Note"}
          className="md:col-span-2"
        >
          <Textarea
            name="newNote"
            value={form.newNote}
            onChange={handleChange}
            placeholder="Add sales context, next step, or commercial feedback..."
          />
        </Field>
      </form>
    </Dialog>
  );
}

function Field({ label, className, children }) {
  return (
    <label className={className}>
      <span className="mb-2 block text-sm font-semibold text-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

