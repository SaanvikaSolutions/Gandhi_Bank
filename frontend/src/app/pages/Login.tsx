import { AdminFieldLabel } from "../components/admin/AdminPrimitives";
import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { BankBrand } from "../components/common/BankBrand";
import { loginUser } from "../../services/authService";

type FieldErrors = Partial<Record<"email" | "password", string>>;

export default function AdminLogin() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState(() => sessionStorage.getItem("admin-sign-in-notice") || "");

  if (sessionStorage.getItem("token")) return <Navigate to="/admin/dashboard" replace />;

  function clearError(field: keyof FieldErrors) {
    setErrors(current => current[field] ? { ...current, [field]: undefined } : current);
    setFailure("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    const emailField = form.querySelector<HTMLInputElement>("#admin-email");
    const passwordField = form.querySelector<HTMLInputElement>("#admin-password");
    const emailError = !email ? "Enter your work email." : emailField?.validity.typeMismatch ? "Enter a valid email address." : undefined;
    const passwordError = !password ? "Enter your password." : undefined;
    setErrors({ email: emailError, password: passwordError });
    setFailure("");
    if (emailError || passwordError) {
      (emailError ? emailField : passwordField)?.focus();
      return;
    }

    setLoading(true);
    setNotice("");
    sessionStorage.removeItem("admin-sign-in-notice");
    try {
      const data = await loginUser({ email, password });
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      setFailure(isAxiosError(error) && error.response?.status === 401
        ? "The email or password is incorrect."
        : "Sign-in is unavailable right now. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-theme admin-login">
      <div className="admin-surface admin-login-panel">
        <header className="admin-login-brand">
          <BankBrand />
        </header>

        <div className="admin-login-form">
          <h1 className="admin-page-title">Admin sign-in</h1>
          {notice && <p className="mt-3 text-sm text-[var(--admin-muted)]" role="status">{notice}</p>}
          <form className="mt-5 space-y-4" noValidate aria-busy={loading} onSubmit={handleSubmit}>
            <div className="grid min-w-0 gap-1.5 text-sm font-semibold">
              <label htmlFor="admin-email"><AdminFieldLabel>Work email</AdminFieldLabel></label>
              <input id="admin-email" name="email" type="email" autoComplete="username" className="admin-control" required readOnly={loading}
                aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "admin-email-error" : undefined} onChange={() => clearError("email")} />
              {errors.email && <p id="admin-email-error" role="alert" className="admin-login-field-error">{errors.email}</p>}
            </div>
            <div className="grid min-w-0 gap-1.5 text-sm font-semibold">
              <label htmlFor="admin-password"><AdminFieldLabel>Password</AdminFieldLabel></label>
              <div className="relative admin-password">
                <input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="admin-control" required readOnly={loading}
                  aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "admin-password-error" : undefined} onChange={() => clearError("password")} />
                <button type="button" className="admin-icon-button admin-login-password-toggle" onClick={() => setShowPassword(value => !value)}
                  aria-controls="admin-password" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.password && <p id="admin-password-error" role="alert" className="admin-login-field-error">{errors.password}</p>}
            </div>
            {failure && <p role="alert" className="rounded bg-rose-50 px-3 py-2 text-sm text-rose-900">{failure}</p>}
            <button type="submit" disabled={loading} className="admin-button admin-button-primary w-full">
              {loading ? "Signing in…" : "Sign in"}
              {loading ? <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>
          <Link to="/" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--admin-navy)] hover:underline">
            <ArrowLeft size={16} aria-hidden="true" /> Back to the public site
          </Link>
        </div>
      </div>
    </main>
  );
}
