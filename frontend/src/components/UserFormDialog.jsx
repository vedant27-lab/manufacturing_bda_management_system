import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "bda",
  avatar: "",
};

export default function UserFormDialog({
  open,
  onClose,
  onSubmit,
  user,
  loading,
}) {
  const initialForm = useMemo(
    () =>
      user
        ? {
            name: user.name || "",
            email: user.email || "",
            password: "",
            role: user.role || "bda",
            avatar: user.avatar || "",
          }
        : emptyForm,
    [user]
  );

  const [form, setForm] = useState(emptyForm);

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
    await onSubmit({
      ...form,
      password: form.password || undefined,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={user ? "Edit user" : "Create user"}
      description="Manage role access and core login details for the team."
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" disabled={loading}>
            {loading ? "Saving..." : user ? "Save Changes" : "Create User"}
          </Button>
        </div>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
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
        <Field label={user ? "Reset Password" : "Password"}>
          <Input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required={!user}
          />
        </Field>
        <Field label="Role">
          <Select name="role" value={form.role} onChange={handleChange}>
            <option value="bda">BDA</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Field label="Avatar URL" className="md:col-span-2">
          <Input
            name="avatar"
            value={form.avatar}
            onChange={handleChange}
            placeholder="Optional remote image URL"
          />
        </Field>
      </form>
    </Dialog>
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

