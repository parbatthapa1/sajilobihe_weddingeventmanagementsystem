import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/useAuth";
import { apiRequest, apiUpload } from "../utils/api";

export default function Profile() {
  const { user, setUser, loading } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (loading) {
    return (
      <Container className="py-16 text-center text-sm text-slate-500">
        Loading profile...
      </Container>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Please sign in to view or update your profile." }}
      />
    );
  }

  const isAdmin = user.role === "admin";
  const activeAvatar = previewUrl || user.profile_picture;

  function handleFileChange(e) {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl("");
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isAdmin && !file && !user.profile_picture) {
      setError("Profile picture is mandatory for client and owner accounts.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim() || user.name);
      formData.append("phone", phone.trim());
      if (file) {
        formData.append("profilePicture", file);
      }

      const data = await apiUpload("/api/profile", formData, "PUT");
      setUser(data.user);
      setFile(null);
      setPreviewUrl("");
      setSuccess(data.message || "Profile updated.");
    } catch (err) {
      setError(err.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemovePicture() {
    setError("");
    setSuccess("");
    try {
      const data = await apiRequest("/api/profile/picture", {
        method: "DELETE",
      });
      setUser(data.user);
      setFile(null);
      setPreviewUrl("");
      setSuccess("Profile picture removed.");
    } catch (err) {
      setError(err.message || "Could not remove profile picture");
    }
  }

  const initials = (user.name || "SB")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <section className="py-10">
      <Container className="max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Account Settings
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              My Profile &amp; Picture
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Profile picture is{" "}
              <strong className="text-slate-900">
                {isAdmin ? "optional for Admin accounts" : "mandatory for users"}
              </strong>
              .
            </p>
          </div>
          <Button as={Link} to="/dashboard" variant="outline">
            Back to Dashboard
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <Card className="flex flex-col items-center text-center md:col-span-4">
            <div className="h-32 w-32 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
              {activeAvatar ? (
                <img
                  src={activeAvatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-800 text-2xl font-bold text-white">
                  {initials}
                </div>
              )}
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {user.name}
            </h2>
            <p className="text-xs text-slate-500">{user.email}</p>
            <span className="mt-2 rounded bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 capitalize">
              Role: {user.role}
            </span>

            <p className="mt-4 text-xs text-slate-500">
              {isAdmin
                ? "Admin accounts may leave profile picture blank or upload one optionally."
                : "Standard user accounts must keep a valid profile picture."}
            </p>

            {isAdmin && user.profile_picture && (
              <Button
                type="button"
                variant="outline"
                onClick={handleRemovePicture}
                className="mt-4 min-h-9 border-red-200 px-3 text-xs text-red-700 hover:bg-red-50"
              >
                Remove Profile Picture
              </Button>
            )}
          </Card>

          <Card className="md:col-span-8">
            <h2 className="text-lg font-bold text-slate-900">
              Update Profile Details
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {error && <Alert type="error">{error}</Alert>}
              {success && <Alert type="success">{success}</Alert>}

              <Input
                id="p-name"
                label="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                id="p-email"
                label="Email Address"
                disabled
                value={user.email}
                className="bg-slate-100 text-slate-500"
              />

              <Input
                id="p-phone"
                label="Phone Number"
                placeholder="+977 9841000000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              <div>
                <label
                  htmlFor="p-avatar"
                  className="block text-sm font-medium text-slate-700"
                >
                  {isAdmin
                    ? "Upload New Profile Picture (Optional for Admin)"
                    : "Upload New Profile Picture (Mandatory for Users)"}
                </label>
                <input
                  id="p-avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile Changes"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </Container>
    </section>
  );
}
