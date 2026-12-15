import { AdminLanguageProvider, useAdminLanguage } from "../components/admin/AdminLanguage";
import { AdminFieldLabel } from "../components/admin/AdminPrimitives";
import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CircleAlert, Eye, EyeOff, Info, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { BankBrand } from "../components/common/BankBrand";
import { loginUser } from "../../services/authService";

type FieldErrors = Partial<Record<"email" | "password", string>>;

export default function AdminLogin() {
  return <AdminLanguageProvider><AdminLoginForm /></AdminLanguageProvider>;
}

function AdminLoginForm() {
  const { t } = useAdminLanguage();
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

        <section className="admin-login-form" aria-label={t("Admin sign-in form")}>
          <h1 className="admin-page-title">{t("Admin sign-in")}</h1>
          {notice && <p className="admin-login-message" role="status"><Info size={17} aria-hidden="true" />{t(notice)}</p>}
          <form className="admin-login-fields" noValidate aria-busy={loading} onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="admin-email"><AdminFieldLabel>Work email</AdminFieldLabel></label>
              <div className="admin-login-input">
                <Mail size={18} aria-hidden="true" />
                <input id="admin-email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false}
                  className="admin-control" required readOnly={loading} aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "admin-email-error" : undefined} onChange={() => clearError("email")} />
              </div>
              {errors.email && <p id="admin-email-error" role="alert" className="admin-login-field-error">{t(errors.email)}</p>}
            </div>
            <div className="admin-login-field">
              <label htmlFor="admin-password"><AdminFieldLabel>Password</AdminFieldLabel></label>
              <div className="admin-login-input admin-password">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="admin-control" required readOnly={loading}
                  aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "admin-password-error" : undefined} onChange={() => clearError("password")} />
                <button type="button" className="admin-icon-button admin-login-password-toggle" onClick={() => setShowPassword(value => !value)}
                  aria-controls="admin-password" aria-label={t(showPassword ? "Hide password" : "Show password")}>
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.password && <p id="admin-password-error" role="alert" className="admin-login-field-error">{t(errors.password)}</p>}
            </div>
            {failure && <p role="alert" className="admin-login-message admin-login-failure"><CircleAlert size={17} aria-hidden="true" />{t(failure)}</p>}
            <button type="submit" disabled={loading} className="admin-button admin-button-primary admin-login-submit">
              {t(loading ? "Signing in…" : "Sign in")}
              {loading ? <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>
          <footer className="admin-login-footer">
            <Link to="/"><ArrowLeft size={16} aria-hidden="true" /> {t("Back to the public site")}</Link>
          </footer>
        </section>
      </div>
    </main>
  );
}
