import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { ChevronDown, ExternalLink, Eye, Facebook, Instagram, Linkedin, MapPin, Save, Twitter, Youtube } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminLoading, AdminPageHeader, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminUnsavedNavigation } from "../../components/admin/AdminUnsavedNavigation";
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
  const { t: translateLabel } = useAdminLanguage();
  const [open, setOpen] = useState(false);
  if (!src) return null;
  return <div className="grid gap-3">
    <button type="button" className="admin-button admin-button-outline justify-self-start" aria-expanded={open}
      onClick={() => setOpen(value => !value)}><MapPin size={16} aria-hidden="true" /> <AdminText text={open ? "Hide map preview" : "Preview map"} /></button>
    {open && <iframe src={src} title={translateLabel("Office location map preview")} className="admin-contact-map"
      referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
  </div>;
}

function ContactPreview({ values, dirty, close }: { values: Fields; dirty: boolean; close: () => void }) {
  const { t: translateLabel } = useAdminLanguage();
  const { address, phones, email, hours } = getPublicContactDetails(values);
  const links = platforms.flatMap(({ enabled, link, label, Icon }) => {
    const url = values[enabled] ? webUrl(values[link]) : undefined;
    return url ? [{ label, Icon, href: url.href }] : [];
  });
  const map = mapSource(values.googleMapEmbed);

  return <AdminDialog title={translateLabel("Contact page preview")} onClose={close} className="admin-contact-preview">
    <div className="grid gap-4 p-4 sm:p-6">
      <header className="pr-12">
        <h2 className="text-lg font-bold"><AdminText text={"Contact page preview"} /></h2>
        {dirty && <p className="mt-1 text-sm text-[var(--admin-muted)]"><AdminText text={"Includes unsaved changes"} /></p>}
      </header>
      <dl className="admin-contact-preview-details">
        <div><dt><AdminText text={"Office address"} /></dt><dd>{address}</dd></div>
        <div><dt><AdminText text={"Phone"} /></dt><dd>{phones.map((phone, index) => <a key={index} className="admin-directory-link" href={"tel:" + phone.replace(/[^\d+]/g, "")}>{phone}</a>)}</dd></div>
        <div><dt><AdminText text={"Email"} /></dt><dd><a className="admin-directory-link" href={"mailto:" + email}>{email}</a></dd></div>
        {hours && <div><dt><AdminText text={"Working hours"} /></dt><dd>{hours}</dd></div>}
      </dl>
      {map && <MapPreview src={map} />}
      {links.length > 0 && <section className="grid gap-2" aria-label={translateLabel("Website footer social links")}>
        <h3 className="text-sm font-semibold"><AdminText text={"Website footer social links"} /></h3>
        <div className="admin-header-actions">{links.map(({ label, Icon, href }) => <a key={label} className="admin-button admin-button-outline" href={href} target="_blank" rel="noopener noreferrer">
          <Icon size={16} aria-hidden="true" /> {label}<span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
        </a>)}</div>
      </section>}
    </div>
  </AdminDialog>;
}

export function ContactSettings() {
  const { t: translateLabel } = useAdminLanguage();
  const [saved, setSaved] = useState<Fields>();
  const [values, setValues] = useState<Fields>();
  const [saving, setSaving] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showDiscard, setShowDiscard] = useState(false);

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
    <AdminPageHeader title={translateLabel("Contact Settings")} />
    {unavailable ? <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span><AdminText text={"Contact settings could not load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void load()}><AdminText text={"Retry"} /></button>
    </div> : <AdminLoading label="Loading contact settings" />}
  </div>;

  const draft = values;
  const map = mapSource(draft.googleMapEmbed);
  const invalidMap = Boolean(draft.googleMapEmbed.trim()) && !map;
  const changedMap = draft.googleMapEmbed !== saved.googleMapEmbed;
  const changedSections = [
    (draft.officeAddress !== saved.officeAddress || draft.workingHours !== saved.workingHours
      || contactFields.some(({ name }) => draft[name] !== saved[name])) && "Contact details",
    changedMap && "Map",
    platforms.some(({ enabled, link }) => draft[enabled] !== saved[enabled] || draft[link] !== saved[link]) && "Social links",
  ].filter(section => typeof section === "string");
  const dirty = changedSections.length > 0;
  const changedSummary = changedSections.length > 1
    ? changedSections.slice(0, -1).join(", ") + " and " + changedSections[changedSections.length - 1]
    : changedSections[0];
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
    <AdminPageHeader title={translateLabel("Contact Settings")} description={<p><AdminText text={"Update the contact details, location map, and social links shown on the website."} /></p>} actions={<>
      <button type="button" className="admin-button admin-button-outline" aria-haspopup="dialog" onClick={() => setShowPreview(true)}>
        <Eye size={16} aria-hidden="true" /> <AdminText text={"Preview changes"} />
      </button>
      <Link to="/contact" target="_blank" rel="noopener" className="admin-button admin-button-outline">
        <ExternalLink size={16} aria-hidden="true" /> <AdminText text={"View live page"} /><span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
      </Link>
    </>} />
    <form className="grid gap-4" onSubmit={save}>
      <fieldset className="grid min-w-0 gap-4" disabled={saving}>
        <legend className="sr-only"><AdminText text={"Public contact settings"} /></legend>
        <section className="admin-surface" aria-labelledby="contact-details-heading">
          <h2 id="contact-details-heading" className="admin-panel-heading"><AdminText text={"Contact details"} /></h2>
          <div className="admin-settings-fields admin-contact-fields">
            <label className="admin-field sm:col-span-2"><AdminText text={"Office address"} /><textarea className="admin-control" rows={2} value={draft.officeAddress} onChange={event => edit("officeAddress", event.target.value)} /></label>
            {contactFields.map(({ label, name, type }) => <label key={name} className="admin-field"><AdminText text={label} />
              <input type={type} className="admin-control" value={draft[name]} onChange={event => edit(name, event.target.value)} />
            </label>)}
            <label className="admin-field"><AdminText text={"Working hours"} /><textarea className="admin-control" rows={2} value={draft.workingHours} onChange={event => edit("workingHours", event.target.value)} /></label>
          </div>
        </section>
        <section className="admin-surface" aria-labelledby="contact-map-heading">
          <header className="admin-panel-heading admin-contact-section-heading">
            <h2 id="contact-map-heading"><AdminText text={"Map"} /></h2>
            <span className="admin-status" data-status={invalidMap ? "failed" : map ? "live" : "draft"}>
              {invalidMap ? "Invalid embed link" : map ? "Map added" : "No map set"}
            </span>
          </header>
          <div className="admin-settings-fields">
            <label className="admin-field"><AdminText text={"Google Maps embed URL"} />
              <input className="admin-control" inputMode="url" value={draft.googleMapEmbed} onChange={event => edit("googleMapEmbed", event.target.value)}
                aria-invalid={invalidMap || undefined} aria-describedby={invalidMap ? "contact-map-error" : "contact-map-hint"} />
            </label>
            {invalidMap ? <p id="contact-map-error" className="admin-settings-error"><AdminText text={"Use an embed URL or iframe code from Google Maps."} /></p> :
              <p id="contact-map-hint" className="text-sm text-[var(--admin-muted)]"><AdminText text={"In Google Maps, open Share, then Embed a map."} /></p>}
            <MapPreview src={map} />
          </div>
        </section>
        <section className="admin-surface" aria-labelledby="contact-social-heading">
          <h2 id="contact-social-heading" className="admin-panel-heading"><AdminText text={"Social links"} /></h2>
          {platforms.map(platform => {
            const { label, link, enabled, Icon } = platform;
            const error = invalidSocials.includes(platform);
            const hasLink = Boolean(draft[link].trim());
            const visible = draft[enabled] && !error;
            return <details className="admin-contact-social-row" key={link}>
              <summary>
                <span className="admin-contact-platform"><Icon size={17} aria-hidden="true" /> {label}</span>
                <span className="admin-status" data-status={error ? "failed" : visible ? "live" : "draft"}>
                  {!hasLink ? "No link added" : error ? "Invalid link" : visible ? "Visible" : "Hidden"}
                </span>
                <ChevronDown className="admin-contact-social-chevron" size={16} aria-hidden="true" />
              </summary>
              <div className="admin-contact-social-fields">
                <label className="admin-field"><AdminFieldLabel required={draft[enabled]}>{label} URL</AdminFieldLabel>
                  <input className="admin-control" inputMode="url" value={draft[link]} onChange={event => edit(link, event.target.value)}
                    aria-required={draft[enabled] || undefined} aria-invalid={error || undefined} aria-describedby={error ? link + "-error" : undefined} placeholder="https://" />
                </label>
                {error && <p id={link + "-error"} className="admin-settings-error"><AdminText text={hasLink ? "Enter a valid http:// or https:// link." : "Add a link before showing this platform."} /></p>}
                <label className="admin-visibility-switch">
                  <input type="checkbox" role="switch" checked={draft[enabled]} onChange={event => edit(enabled, event.target.checked)} />
                  <span><AdminText text="Show {name} in the website footer" values={{ name: label }} /></span>
                </label>
              </div>
            </details>;
          })}
        </section>
      </fieldset>
      <footer className="admin-sticky-save admin-surface admin-contact-save" data-dirty={dirty}>
        <div className="admin-contact-save-copy">
          <p role="status" className="text-sm font-semibold">
            {saving ? "Saving changes…" : dirty ? "Unsaved changes in " + changedSummary : "All changes saved"}
          </p>
          {dirty && invalid && <p className="admin-settings-error"><AdminText text={"Check the highlighted links before saving."} /></p>}
        </div>
        <div className="admin-header-actions">
          {dirty && <button type="button" className="admin-button admin-button-outline" disabled={saving} aria-haspopup="dialog" onClick={() => setShowDiscard(true)}>
            <AdminText text={"Cancel"} />
          </button>}
          <button type="submit" className="admin-button admin-button-primary" disabled={!dirty || saving || invalid}>
            <Save size={16} aria-hidden="true" /> <AdminText text={"Save changes"} />
          </button>
        </div>
      </footer>
    </form>
    {showPreview && <ContactPreview values={draft} dirty={dirty} close={() => setShowPreview(false)} />}
    {showDiscard && <AdminDialog title={translateLabel("Discard contact settings changes?")} onClose={() => setShowDiscard(false)}>
      <div className="grid gap-4 p-5 pr-14">
        <h2 className="text-lg font-bold"><AdminText text={"Discard contact settings changes?"} /></h2>
        <p className="text-sm text-[var(--admin-muted)]"><AdminText text={"This will restore the last saved contact details, map, and social links."} /></p>
        <div className="admin-header-actions">
          <button type="button" className="admin-button admin-button-outline" onClick={() => setShowDiscard(false)}><AdminText text={"Keep editing"} /></button>
          <button type="button" className="admin-button admin-button-danger" onClick={() => { setValues(saved); setShowDiscard(false); }}>
            <AdminText text={"Discard changes"} />
          </button>
        </div>
      </div>
    </AdminDialog>}
    <AdminUnsavedNavigation dirty={dirty} title="Discard contact settings changes?"
      description="Your edits to contact settings will be lost if you leave this page." />
  </div>;
}
