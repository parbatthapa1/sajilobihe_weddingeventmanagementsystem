import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import {
  getPasswordStrength,
  validateRegister,
} from "../utils/validators";
import { useAuth } from "../context/useAuth";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "client",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(form.password);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    const nextValue = type === "checkbox" ? checked : value;
    setForm((prev) => ({
      ...prev,
      [name]: nextValue,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  }

  function handlePictureChange(e) {
    const file = e.target.files?.[0] || null;
    setProfilePictureFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl("");
    }
    if (errors.profilePicture) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.profilePicture;
        return copy;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister({ ...form, profilePictureFile });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim());
      formData.append("phone", form.phone.trim());
      formData.append("role", form.role);
      formData.append("password", form.password);
      formData.append("confirmPassword", form.confirmPassword);
      formData.append("acceptedTerms", String(form.acceptedTerms));
      formData.append("profilePicture", profilePictureFile);

      await register(formData);
      navigate("/login", {
        state: {
          successMessage:
            "Account created successfully. Please sign in to access your dashboard.",
          email: form.email.trim(),
        },
      });
    } catch (err) {
      setServerError(err.message || "Could not create account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Register as a Client or Venue Owner on Sajilobihe"
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-600 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {serverError && <Alert type="error">{serverError}</Alert>}

        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Aayush Shrestha"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          id="phone"
          name="phone"
          type="tel"
          label="Phone number (optional)"
          placeholder="+977 9841000000"
          autoComplete="tel"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="role" className="text-sm font-medium text-slate-700">
            Account type
          </label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          >
            <option value="client">Client (Planning an Event)</option>
            <option value="owner">Venue Owner (Managing a Venue)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profilePicture"
            className="text-sm font-medium text-slate-700"
          >
            Profile Picture (Mandatory for Users)
          </label>
          <div className="flex items-center gap-3">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Profile preview"
                className="h-11 w-11 shrink-0 rounded-full border border-slate-300 object-cover"
              />
            )}
            <input
              id="profilePicture"
              name="profilePicture"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePictureChange}
              className={`block w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-700 file:mr-2.5 file:rounded file:border-0 file:bg-brand-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-brand-700 ${
                errors.profilePicture ? "border-red-500" : "border-slate-300"
              }`}
            />
          </div>
          {errors.profilePicture && (
            <p className="text-xs text-red-600">{errors.profilePicture}</p>
          )}
        </div>

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Min 8 chars (A-Z, a-z, 0-9)"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        {form.password.length > 0 && (
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
            {[
              { ok: strength.minLength, label: "8+ characters" },
              { ok: strength.hasUpper, label: "1 uppercase (A-Z)" },
              { ok: strength.hasLower, label: "1 lowercase (a-z)" },
              { ok: strength.hasNumber, label: "1 number (0-9)" },
            ].map((rule) => (
              <span
                key={rule.label}
                className={`font-medium ${
                  rule.ok ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                {rule.ok ? "[OK]" : "[ ]"} {rule.label}
              </span>
            ))}
          </div>
        )}

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div className="flex flex-col gap-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              name="acceptedTerms"
              checked={form.acceptedTerms}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded accent-brand-600"
            />
            <span>
              I have read and agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-600 underline"
              >
                Terms and Conditions
              </Link>
              .
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="text-xs text-red-600">{errors.acceptedTerms}</p>
          )}
        </div>

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
