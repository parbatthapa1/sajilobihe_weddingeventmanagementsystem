import { useState } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Alert from "../ui/Alert";
import { apiUpload } from "../../utils/api";

export default function AdminUserModal({ initialUser = null, onClose, onSaved }) {
  const isEditing = Boolean(initialUser?.id);

  const [name, setName] = useState(initialUser?.name || "");
  const [email, setEmail] = useState(initialUser?.email || "");
  const [phone, setPhone] = useState(initialUser?.phone || "");
  const [role, setRole] = useState(initialUser?.role || "client");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const pictureRequired =
    role !== "admin" && !(isEditing && initialUser?.profile_picture);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (pictureRequired && !file) {
      setError(
        "Profile picture is mandatory for client and owner accounts (optional for admin).",
      );
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      if (!isEditing) formData.append("email", email.trim());
      formData.append("phone", phone.trim());
      formData.append("role", role);
      if (!isEditing) formData.append("password", password);
      if (file) formData.append("profilePicture", file);

      const data = isEditing
        ? await apiUpload(`/api/admin/users/${initialUser.id}`, formData, "PUT")
        : await apiUpload("/api/admin/users", formData, "POST");
      onSaved(data);
    } catch (err) {
      setError(err.message || "Could not save user");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
              Admin User CRUD
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? `Edit ${initialUser.name}` : "Add New User"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && <Alert type="error">{error}</Alert>}

          <Input
            id="au-name"
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {!isEditing && (
            <Input
              id="au-email"
              type="email"
              label="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}

          <Input
            id="au-phone"
            label="Phone"
            placeholder="+977 9841000000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div>
            <label
              htmlFor="au-role"
              className="block text-sm font-medium text-slate-700"
            >
              Role
            </label>
            <select
              id="au-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-600"
            >
              <option value="client">Client</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {!isEditing && (
            <Input
              id="au-pass"
              type="password"
              label="Password (8+ chars, upper/lower/number)"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}

          <div>
            <label
              htmlFor="au-file"
              className="block text-sm font-medium text-slate-700"
            >
              {role === "admin"
                ? "Profile Picture (Optional for Admin)"
                : "Profile Picture (Mandatory for Client/Owner)"}
            </label>
            <input
              id="au-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : isEditing ? "Save User" : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
