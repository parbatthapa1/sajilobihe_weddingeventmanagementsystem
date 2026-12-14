import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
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

  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: "",
  });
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
    <AuthCard
      title="Welcome back"
      subtitle="Log in to manage your Sajilobihe wedding bookings or venue portal"
      footer={
        <>
          New to Sajilobihe?{" "}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {infoMessage && <Alert type="info">{infoMessage}</Alert>}
        {serverError && <Alert type="error">{serverError}</Alert>}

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

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Logging in..." : "Log in"}
        </Button>

        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
          <p className="font-semibold text-stone-800">Demo Accounts (RBAC):</p>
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
      </form>
    </AuthCard>
  );
}
