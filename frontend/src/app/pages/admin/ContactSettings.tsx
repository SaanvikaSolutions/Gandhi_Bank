import { Eye, Facebook, Instagram, Linkedin, MapPin, Save, Twitter, Youtube } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminLoading, AdminPageHeader } from "../../components/admin/AdminPrimitives";
import {
  getContactSettings, getPublicContactDetails, updateContactSettings, type ContactSettings as ContactData,
} from "../../../services/contactSettingsService";

const platforms = [
  { label: "Facebook", link: "facebookLink", enabled: "facebookEnabled", Icon: Facebook },
  { label: "Instagram", link: "instagramLink", enabled: "instagramEnabled", Icon: Instagram },
  { label: "X (Twitter)", link: "twitterLink", enabled: "twitterEnabled", Icon: Twitter },
  { label: "LinkedIn", link: "linkedinLink", enabled: "linkedinEnabled", Icon: Linkedin },
  { label: "YouTube", link: "youtubeLink", enabled: "youtubeEnabled", Icon: Youtube },
] as const;

const contactFields = [
  { label: "Primary phone", name: "phone1", type: "tel" },
  { label: "Secondary phone", name: "phone2", type: "tel" },
  { label: "Email", name: "email", type: "email" },
] as const;
type Fields = Required<ContactData>;

function fieldsFrom(data: ContactData): Fields {
  const fields: Fields = {
    officeAddress: data.officeAddress ?? "", phone1: data.phone1 ?? "", phone2: data.phone2 ?? "",
    email: data.email ?? "", workingHours: data.workingHours ?? "", googleMapEmbed: data.googleMapEmbed ?? "",
    facebookLink: "", facebookEnabled: false, instagramLink: "", instagramEnabled: false,
    twitterLink: "", twitterEnabled: false, linkedinLink: "", linkedinEnabled: false, youtubeLink: "", youtubeEnabled: false,
  };
  for (const { link, enabled } of platforms) {
    fields[link] = data[link] ?? "";
    fields[enabled] = Boolean(fields[link].trim()) && data[enabled] !== false;
  }
  return fields;
}

function webUrl(value: string) {
  const source = value.trim();
  if (!/^https?:\/\//i.test(source)) return undefined;
  try {
    const url = new URL(source);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

function mapSource(value: string) {
  const text = value.trim();
  const source = /^<iframe\b/i.test(text) ? text.match(/\bsrc\s*=\s*(["'])(.*?)\1/is)?.[2] : text.split('"')[0];
  const url = webUrl(source?.replace(/&amp;/gi, "&") ?? "");
  if (url?.protocol !== "https:") return undefined;
  if (!["google.com", "www.google.com", "maps.google.com", "google.co.in", "www.google.co.in", "maps.google.co.in"].includes(url.host)) return undefined;
  if (/^\/maps\/embed(?:\/|$)/.test(url.pathname) || (/^\/maps\/?$/.test(url.pathname) && url.searchParams.get("output") === "embed")) {
    return url.href;
  }
}

function MapPreview({ src }: { src?: string }) {
  const [open, setOpen] = useState(false);
  if (!src) return null;
  return <div className="grid gap-3">
    <button type="button" className="admin-button admin-button-outline justify-self-start" aria-expanded={open}
      onClick={() => setOpen(value => !value)}><MapPin size={16} aria-hidden="true" /> {open ? "Hide map preview" : "Preview map"}</button>
    {open && <iframe src={src} title="Office location map preview" className="admin-contact-map"
      referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
  </div>;
}

function ContactPreview({ values, dirty, close }: { values: Fields; dirty: boolean; close: () => void }) {
  const { address, phones, email, hours } = getPublicContactDetails(values);
  const links = platforms.flatMap(({ enabled, link, label, Icon }) => {
    const url = values[enabled] ? webUrl(values[link]) : undefined;
    return url ? [{ label, Icon, href: url.href }] : [];
  });
  const map = mapSource(values.googleMapEmbed);

  return <AdminDialog title="Contact page preview" onClose={close} className="admin-contact-preview">
    <div className="grid gap-4 p-4 sm:p-6">
      <header className="pr-12">
        <h2 className="text-lg font-bold">Contact page preview</h2>
        {dirty && <p className="mt-1 text-sm text-[var(--admin-muted)]">Includes unsaved changes</p>}
      </header>
      <dl className="admin-contact-preview-details">
        <div><dt>Office address</dt><dd>{address}</dd></div>
        <div><dt>Phone</dt><dd>{phones.map((phone, index) => <a key={index} className="admin-directory-link" href={"tel:" + phone.replace(/[^\d+]/g, "")}>{phone}</a>)}</dd></div>
        <div><dt>Email</dt><dd><a className="admin-directory-link" href={"mailto:" + email}>{email}</a></dd></div>
        {hours && <div><dt>Working hours</dt><dd>{hours}</dd></div>}
      </dl>
      {map && <MapPreview src={map} />}
      {links.length > 0 && <section className="grid gap-2" aria-label="Website footer social links">
        <h3 className="text-sm font-semibold">Website footer social links</h3>
        <div className="admin-header-actions">{links.map(({ label, Icon, href }) => <a key={label} className="admin-button admin-button-outline" href={href} target="_blank" rel="noopener noreferrer">
          <Icon size={16} aria-hidden="true" /> {label}<span className="sr-only"> (opens in a new tab)</span>
        </a>)}</div>
      </section>}
    </div>
  </AdminDialog>;
}

export function ContactSettings() {
  const [saved, setSaved] = useState<Fields>();
  const [values, setValues] = useState<Fields>();
  const [saving, setSaving] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  async function load() {
    setUnavailable(false);
    try {
      const { data } = await getContactSettings();
      if (!data?.success || !data.data) throw new Error("Contact settings unavailable");
      const fields = fieldsFrom(data.data);
      setSaved(fields);
      setValues(fields);
    } catch {
      setUnavailable(true);
    }
  }

  useEffect(() => { void load(); }, []);

  function edit<K extends keyof Fields>(key: K, value: Fields[K]) {
    setValues(current => current && { ...current, [key]: value });
  }

  if (!saved || !values) return <div className="admin-page">
    <AdminPageHeader title="Contact Settings" />
    {unavailable ? <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span>Contact settings could not load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => void load()}>Retry</button>
    </div> : <AdminLoading label="Loading contact settings" />}
  </div>;

  const draft = values;
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const map = mapSource(draft.googleMapEmbed);
  const invalidMap = Boolean(draft.googleMapEmbed.trim()) && !map;
  const changedMap = draft.googleMapEmbed !== saved.googleMapEmbed;
  const invalidSocials = platforms.filter(({ enabled, link }) => draft[enabled] && !webUrl(draft[link]));
  const invalid = (changedMap && invalidMap) || invalidSocials.length > 0;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || saving || invalid) return;
    const submitted = { ...draft };
    if (changedMap) submitted.googleMapEmbed = map ?? "";
    for (const { link } of platforms) submitted[link] = submitted[link].trim();
    setSaving(true);
    try {
      const { data } = await updateContactSettings(submitted);
      if (!data?.success) throw new Error("Contact settings could not save");
      const committed = fieldsFrom(data.data ?? submitted);
      setSaved(committed);
      setValues(committed);
      toast.success("Contact settings saved.");
    } catch {
      toast.error("Could not save contact settings.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="admin-page">
    <AdminPageHeader title="Contact Settings" description={<p>Update the contact details, location map, and social links shown on the website.</p>} actions={
      <Link to="/contact" className="admin-button admin-button-outline">View public contact page</Link>
    } />
    <form className="grid gap-4" onSubmit={save}>
      <fieldset className="grid min-w-0 gap-4" disabled={saving}>
        <legend className="sr-only">Public contact settings</legend>
        <section className="admin-surface" aria-labelledby="contact-details-heading">
          <h2 id="contact-details-heading" className="admin-panel-heading">Contact details</h2>
          <div className="admin-settings-fields admin-contact-fields">
            <label className="admin-field sm:col-span-2">Office address<textarea className="admin-control" rows={2} value={draft.officeAddress} onChange={event => edit("officeAddress", event.target.value)} /></label>
            {contactFields.map(({ label, name, type }) => <label key={name} className="admin-field">{label}
              <input type={type} className="admin-control" value={draft[name]} onChange={event => edit(name, event.target.value)} />
            </label>)}
            <label className="admin-field">Working hours<textarea className="admin-control" rows={2} value={draft.workingHours} onChange={event => edit("workingHours", event.target.value)} /></label>
          </div>
        </section>
        <section className="admin-surface" aria-labelledby="contact-map-heading">
          <h2 id="contact-map-heading" className="admin-panel-heading">Map</h2>
          <div className="admin-settings-fields">
            <label className="admin-field">Google Maps embed URL
              <input className="admin-control" inputMode="url" value={draft.googleMapEmbed} onChange={event => edit("googleMapEmbed", event.target.value)}
                aria-invalid={invalidMap || undefined} aria-describedby={invalidMap ? "contact-map-error" : "contact-map-hint"} />
            </label>
            {invalidMap ? <p id="contact-map-error" className="admin-settings-error">Use an embed URL or iframe code from Google Maps.</p> :
              <p id="contact-map-hint" className="text-sm text-[var(--admin-muted)]">In Google Maps, open Share, then Embed a map.</p>}
            <MapPreview src={map} />
          </div>
        </section>
        <section className="admin-surface" aria-labelledby="contact-social-heading">
          <h2 id="contact-social-heading" className="admin-panel-heading">Social links</h2>
          {platforms.map(platform => {
            const { label, link, enabled, Icon } = platform;
            const error = invalidSocials.includes(platform);
            return <div className="admin-contact-social-row" key={link}>
              <label className="admin-field"><span className="flex items-center gap-2"><Icon size={16} aria-hidden="true" /> {label}</span>
                <input className="admin-control" inputMode="url" value={draft[link]} onChange={event => edit(link, event.target.value)}
                  aria-invalid={error || undefined} aria-describedby={error ? link + "-error" : undefined} placeholder="https://" />
              </label>
              <label className="admin-visibility-switch">
                <input type="checkbox" role="switch" checked={draft[enabled]} onChange={event => edit(enabled, event.target.checked)} />
                <span>Show {label}<span className="sr-only"> in the website footer</span></span>
              </label>
              {error && <p id={link + "-error"} className="admin-settings-error">{draft[link].trim() ? "Enter a valid http:// or https:// link." : "Add a link before showing this platform."}</p>}
            </div>;
          })}
        </section>
      </fieldset>
      <footer className="admin-sticky-save admin-surface admin-contact-save">
        {dirty && <p role="status" className="text-sm font-semibold">{saving ? "Saving changes..." : "Unsaved changes"}</p>}
        <div className="admin-header-actions">
          <button type="button" className="admin-button admin-button-outline" aria-haspopup="dialog" onClick={() => setShowPreview(true)}>
            <Eye size={16} aria-hidden="true" /> Preview contact page
          </button>
          <button type="submit" className="admin-button admin-button-primary" disabled={!dirty || saving || invalid}>
            <Save size={16} aria-hidden="true" /> Save changes
          </button>
        </div>
      </footer>
    </form>
    {showPreview && <ContactPreview values={draft} dirty={dirty} close={() => setShowPreview(false)} />}
  </div>;
}
