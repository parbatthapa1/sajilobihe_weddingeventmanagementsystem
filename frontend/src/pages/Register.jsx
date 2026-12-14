import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { getPasswordStrength, validateRegister } from "../utils/validators";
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

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        password: form.password,
        confirmPassword: form.confirmPassword,
        acceptedTerms: form.acceptedTerms,
      });
      navigate("/login", {
        state: {
          successMessage:
            "Account created successfully! Please log in to access your Sajilobihe dashboard.",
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
      subtitle="Join Sajilobihe to reserve wedding venues or list your banquet hall"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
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
          <label htmlFor="role" className="text-sm font-medium text-stone-700">
            Account type
          </label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3.5 text-sm font-medium text-stone-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          >
            <option value="client">Client (Planning a Wedding / Event)</option>
            <option value="owner">Venue Owner (Managing a Banquet Hall)</option>
          </select>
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
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
            {[
              { ok: strength.minLength, label: "8+ characters" },
              { ok: strength.hasUpper, label: "1 uppercase (A-Z)" },
              { ok: strength.hasLower, label: "1 lowercase (a-z)" },
              { ok: strength.hasNumber, label: "1 number (0-9)" },
            ].map((rule) => (
              <span
                key={rule.label}
                className={`font-medium ${
                  rule.ok ? "text-emerald-700" : "text-stone-500"
                }`}
              >
                {rule.ok ? "✓" : "○"} {rule.label}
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
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-700">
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
                className="font-semibold text-brand-700 underline hover:text-brand-900"
              >
                Terms and Conditions
              </Link>
              .
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="text-sm text-red-600">{errors.acceptedTerms}</p>
          )}
        </div>

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
