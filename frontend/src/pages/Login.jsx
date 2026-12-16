import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateLogin } from "../utils/validators";
import { useAuth } from "../context/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const savedEmail =
    typeof window !== "undefined"
      ? window.localStorage.getItem("sajilobihe_saved_email") || ""
      : "";

  const [form, setForm] = useState({
    email: location.state?.email || savedEmail,
    password: "",
  });
  const [rememberDevice, setRememberDevice] = useState(Boolean(savedEmail));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const successMessage = location.state?.successMessage || "";
  const infoMessage = location.state?.message || "";

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (rememberDevice) {
        window.localStorage.setItem("sajilobihe_saved_email", form.email.trim());
      } else {
        window.localStorage.removeItem("sajilobihe_saved_email");
      }
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/dashboard");
    } catch (err) {
      setServerError(err.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 px-4">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-12">
        {/* Left Form Panel (Figma Frame 1) */}
        <div className="p-6 sm:p-10 lg:col-span-5">
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Sajilobihe Console
            </p>
            <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Sign in to manage wedding venues, bookings, and schedules.
            </p>
          </div>

          <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              Demo Access Credentials
            </p>
            <p className="mt-1">
              Client: <span className="font-mono">pooja@sajilobihe.com</span> /{" "}
              <span className="font-mono">Client@1234</span>
            </p>
            <p>
              Owner: <span className="font-mono">owner@sajilobihe.com</span> /{" "}
              <span className="font-mono">Owner@1234</span>
            </p>
            <p>
              Admin: <span className="font-mono">admin@sajilobihe.com</span> /{" "}
              <span className="font-mono">Admin@1234</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {successMessage && <Alert type="success">{successMessage}</Alert>}
            {infoMessage && <Alert type="info">{infoMessage}</Alert>}
            {serverError && <Alert type="error">{serverError}</Alert>}

            <Input
              id="email"
              name="email"
              type="email"
              label="Email Address"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            <PasswordInput
              id="password"
              name="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
            />

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-brand-600"
                />
                Remember device
              </label>
              <Link
                to="/terms"
                className="font-medium text-brand-600 hover:underline"
              >
                Terms &amp; Policy
              </Link>
            </div>

            <Button type="submit" disabled={submitting} className="mt-1 w-full">
              {submitting ? "Signing in..." : "Sign In to Dashboard"}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            New to Sajilobihe?{" "}
            <Link
              to="/register"
              className="font-semibold text-brand-600 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>

        {/* Right Showcase Panel (Figma Frame 1) */}
        <div className="relative hidden flex-col justify-between bg-slate-900 p-8 text-white lg:col-span-7 lg:flex">
          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80"
            alt="Wedding Banquet Hall"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="relative z-10 flex justify-end">
            <span className="rounded-md bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
              Nepal Venue Network Active
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-xs">
                Verified Nepal Venues
              </span>
              <span className="rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-xs">
                Role-Based Access Control
              </span>
              <span className="rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-xs">
                Conflict-Free Slots
              </span>
            </div>

            <div className="rounded-xl bg-white p-5 text-slate-900">
              <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
                Operations Overview
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                &ldquo;Centralized venue scheduling, transparent NPR tariff
                quotes, and real-time Day/Evening availability for Clients,
                Venue Owners, and Admins.&rdquo;
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-500">
                Sajilobihe — Event Venue Management System
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
