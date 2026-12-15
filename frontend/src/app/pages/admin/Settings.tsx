import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { AdminDialog, AdminLoading, AdminPageHeader, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminRecentChanges } from "../../components/admin/AdminWorkflow";
import { AdminRowLabel } from "../../components/admin/AdminRecords";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import API from "../../../api/api";

type AdminProfile = {
  user: { id: string; name: string; email: string; role: string };
  expiresAt: string | null;
  verification: { configured: boolean; chainId: number | null };
};

const passwordLength = 12;
const networkNames = new Map([
  [1, "Ethereum Mainnet"],
  [11155111, "Sepolia"],
]);
const spacings = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
] as const;
type Spacing = typeof spacings[number]["value"];

const sessionFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});

function PasswordField({ label, name, autoComplete, describedBy, invalid }: {
  label: string; name: string; autoComplete: "current-password" | "new-password"; describedBy?: string; invalid?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return <div className="admin-field">
    <label htmlFor={name}><AdminFieldLabel>{label}</AdminFieldLabel></label>
    <div className="admin-password-field">
      <input id={name} className="admin-control" name={name} type={visible ? "text" : "password"} autoComplete={autoComplete}
        minLength={autoComplete === "new-password" ? passwordLength : undefined} aria-describedby={describedBy} aria-invalid={invalid || undefined} required />
      <button type="button" className="admin-icon-button admin-record-icon" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
        aria-controls={name} onClick={() => setVisible(value => !value)}>
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  </div>;
}

export function Settings() {
  const { t: translateLabel } = useAdminLanguage();
  const [profile, setProfile] = useState<AdminProfile>();
  const [name, setName] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [density, setDensity] = useState<Spacing>(() => localStorage.getItem("admin-density") === "compact" ? "compact" : "comfortable");
  const [passwordMatch, setPasswordMatch] = useState<boolean | null>(null);
  const [failure, setFailure] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<"name" | "password" | "">("");
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    API.get<AdminProfile>("/auth/me", { signal: controller.signal }).then(({ data }) => {
      if (!data?.user || !data.verification) throw new Error("Profile data unavailable");
      setProfile(data);
      setName(data.user.name || "");
    }).catch(() => {
      if (!controller.signal.aborted) setFailure("Account details couldn’t load.");
    });
    return () => controller.abort();
  }, [attempt]);

  function report(error: unknown, fallback: string) {
    toast.error(isAxiosError(error) ? error.response?.data?.message || fallback : fallback);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !name.trim() || name.trim() === profile?.user.name) return;
    setProfileSaved(false);
    setBusy("name");
    try {
      const { data } = await API.patch<{ user: AdminProfile["user"] }>("/auth/me", { name: name.trim() });
      sessionStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("admin-profile-updated"));
      setName(data.user.name);
      setProfile(current => current && { ...current, user: data.user });
      setProfileSaved(true);
    } catch (error) {
      report(error, "Couldn’t save your display name.");
    } finally {
      setBusy("");
    }
  }

  function checkPasswords(form: HTMLFormElement) {
    const values = new FormData(form);
    const confirmed = values.get("confirmPassword");
    setPasswordMatch(confirmed ? values.get("newPassword") === confirmed : null);
  }

  function selectSpacing(value: Spacing) {
    setDensity(value);
    if (value === "comfortable") localStorage.removeItem("admin-density");
    else localStorage.setItem("admin-density", value);
    window.dispatchEvent(new Event("admin-preferences"));
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    if (values.get("newPassword") !== values.get("confirmPassword")) {
      setPasswordMatch(false);
      return;
    }
    setBusy("password");
    try {
      await API.patch("/auth/password", {
        currentPassword: values.get("currentPassword"), newPassword: values.get("newPassword"),
      });
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.setItem("admin-sign-in-notice", "Password updated. Sign in with your new password.");
      navigate("/admin", { replace: true });
    } catch (error) {
      report(error, "Couldn’t update the password.");
    } finally {
      setBusy("");
    }
  }

  const expiry = profile?.expiresAt && Number.isFinite(Date.parse(profile.expiresAt))
    ? sessionFormat.format(new Date(profile.expiresAt)) + " IST" : undefined;

  const savedName = profile?.user.name ?? "";
  const profileDirty = name !== savedName;
  const chainId = profile?.verification.chainId;
  const networkName = chainId == null ? undefined : networkNames.get(chainId);

  function closePassword() {
    setPasswordOpen(false);
    setPasswordMatch(null);
  }

  return <div className="admin-page">
    <AdminPageHeader title={translateLabel("General Settings")} description={<p><AdminText text={"Manage your admin profile, security, and display preferences."} /></p>} />
    <AdminRecentChanges />
    {!profile ? failure ? <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span>{failure}</span>
      <button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(""); setAttempt(value => value + 1); }}><AdminText text={"Retry"} /></button>
    </div> : <AdminLoading label="Loading account details" /> : (
      <div className="admin-general-settings">
        <div className="admin-settings-column">
          <section className="admin-surface" aria-labelledby="settings-profile-title">
            <h2 id="settings-profile-title" className="admin-panel-heading"><AdminText text={"Profile"} /></h2>
            <form className="admin-settings-fields" onSubmit={saveProfile}>
              <dl className="admin-contact-preview-details">
                <div><dt><AdminText text={"Work email"} /></dt><dd>{profile.user.email || "Unavailable"}</dd></div>
                <div><dt><AdminText text={"Role"} /></dt><dd className="capitalize">{profile.user.role?.replace(/[_-]/g, " ") || "Unavailable"}</dd></div>
              </dl>
              <label className="admin-field"><AdminFieldLabel><AdminText text={"Display name"} /></AdminFieldLabel><input className="admin-control" autoComplete="name" maxLength={100} required value={name}
                disabled={busy === "name"} onChange={event => { setName(event.target.value); setProfileSaved(false); }} /></label>
              <div className="admin-header-actions">
                {profileDirty && <button type="button" className="admin-button admin-button-outline" disabled={Boolean(busy)}
                  onClick={() => { setName(savedName); setProfileSaved(false); }}><AdminText text={"Cancel"} /></button>}
                <button type="submit" className="admin-button admin-button-primary" disabled={Boolean(busy) || !name.trim() || name.trim() === savedName}>
                  <AdminText text={busy === "name" ? "Saving profile..." : "Save profile"} />
                </button>
                <span role="status" className="text-sm text-[var(--admin-muted)]">
                  {busy === "name" ? "" : profileDirty ? "Unsaved changes" : profileSaved ? "Profile saved" : ""}
                </span>
              </div>
            </form>
          </section>

          <section className="admin-surface" aria-labelledby="settings-display-title">
            <h2 id="settings-display-title" className="admin-panel-heading"><AdminText text={"Display"} /></h2>
            <div className="admin-settings-fields">
              <div className="admin-header-actions" role="group" aria-label={translateLabel("Table spacing")}>
                {spacings.map(({ value, label }) => <button key={value} type="button" className="admin-button admin-button-outline admin-setting-choice"
                  aria-pressed={density === value} onClick={() => selectSpacing(value)}><AdminText text={label} /></button>)}
              </div>
              <div className="admin-header-actions">
                <p className="text-sm text-[var(--admin-muted)]"><AdminText text={"Table spacing applies immediately in this browser."} /></p>
                {density === "compact" && <button type="button" className="admin-button admin-button-outline" onClick={() => selectSpacing("comfortable")}><AdminText text={"Reset to default"} /></button>}
              </div>
              <AdminTableScroll label="Table density example"><table className="admin-data-table admin-density-example w-full" data-spacing={density}>
                <caption className="sr-only"><AdminText text={"Sample table spacing"} /></caption>
                <thead><tr><th scope="col"><AdminText text={"Section"} /></th><th scope="col"><AdminText text={"Status"} /></th></tr></thead>
                <tbody>
                  <tr><td><AdminRowLabel number={1}><AdminText text={"Annual report"} /></AdminRowLabel></td><td><AdminText text={"Published"} /></td></tr>
                  <tr><td><AdminRowLabel number={2}><AdminText text={"Rate sheet"} /></AdminRowLabel></td><td><AdminText text={"Draft"} /></td></tr>
                </tbody>
              </table></AdminTableScroll>
            </div>
          </section>
        </div>

        <div className="admin-settings-column">
          <section className="admin-surface" aria-labelledby="settings-security-title">
            <h2 id="settings-security-title" className="admin-panel-heading"><AdminText text={"Security"} /></h2>
            <div className="admin-settings-fields">
              <dl className="admin-contact-preview-details">
                <div><dt><AdminText text={"Session expires"} /></dt><dd>{expiry ?? "At sign-out"}</dd></div>
              </dl>
              <button type="button" className="admin-button admin-button-outline justify-self-start" aria-haspopup="dialog"
                disabled={Boolean(busy)} onClick={() => setPasswordOpen(true)}><AdminText text={"Change password"} /></button>
            </div>
          </section>

          <section className="admin-surface" aria-labelledby="settings-verification-title">
            <h2 id="settings-verification-title" className="admin-panel-heading"><AdminText text={"Document Verification"} /></h2>
            <div className="admin-settings-fields">
              <dl className="admin-contact-preview-details">
                <div><dt><AdminText text={"Blockchain setup"} /></dt><dd><span className="admin-status" data-status={profile.verification.configured ? "completed" : "pending"}>
                  <AdminText text={profile.verification.configured ? "Configured" : "Setup required"} />
                </span></dd></div>
                {networkName && <div><dt><AdminText text={"Network"} /></dt><dd>{networkName}</dd></div>}
                {chainId != null && <div><dt><AdminText text={"Chain ID"} /></dt><dd>{chainId}</dd></div>}
              </dl>
              <Link to="/admin/document-verification" className={"admin-button justify-self-start " + (profile.verification.configured ? "admin-button-outline" : "admin-button-primary")}>
                <AdminText text={"Open Document Verification"} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    )}
    {passwordOpen && <AdminDialog title={translateLabel("Change password")} onClose={closePassword} busy={busy === "password"} closeButton={false}>
      {closeDialog => <>
        <h2 className="admin-panel-heading"><AdminText text={"Change password"} /></h2>
        <form className="admin-settings-fields" onSubmit={savePassword} onChange={event => checkPasswords(event.currentTarget)}>
          <fieldset className="grid min-w-0 gap-3" disabled={busy === "password"}>
            <legend className="sr-only"><AdminText text={"Password details"} /></legend>
            <PasswordField label="Current password" name="currentPassword" autoComplete="current-password" />
            <PasswordField label="New password" name="newPassword" autoComplete="new-password" describedBy="settings-password-length" />
            <p className="text-sm text-[var(--admin-muted)]" id="settings-password-length">Use at least {passwordLength} characters.</p>
            <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" describedBy="settings-password-match" invalid={passwordMatch === false} />
            <p id="settings-password-match" role="status" className={passwordMatch === false ? "admin-settings-error" : "text-sm text-[var(--admin-muted)]"}>
              {passwordMatch === null ? "" : passwordMatch ? "Passwords match." : "The new passwords do not match."}
            </p>
          </fieldset>
          <p className="text-sm text-[var(--admin-muted)]" id="settings-password-signout"><AdminText text={"Changing your password signs you out of all admin sessions."} /></p>
          <div className="admin-header-actions">
            <button type="button" className="admin-button admin-button-outline" disabled={Boolean(busy)} onClick={closeDialog}><AdminText text={"Cancel"} /></button>
            <button type="submit" className="admin-button admin-button-primary" aria-describedby="settings-password-signout" disabled={Boolean(busy) || passwordMatch === false}>
              <AdminText text={busy === "password" ? "Updating password..." : "Change password"} />
            </button>
          </div>
        </form>
      </>}
    </AdminDialog>}
  </div>;
}
