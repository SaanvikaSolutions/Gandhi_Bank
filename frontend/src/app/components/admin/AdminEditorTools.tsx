import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useId, useRef, useState } from "react";
import {
  Banknote, Bell, Briefcase, Building2, Car, CircleHelp, Coins, CreditCard, FileText, GraduationCap,
  HandCoins, HeartHandshake, House, Landmark, LockKeyhole, Mail, MapPin, Percent, PiggyBank,
  ShieldCheck, Smartphone, Sprout, Tractor, Users, Wallet,
} from "lucide-react";

export function AdminPublicationButtons({ form, editing, busy }: { form: string; editing: boolean; busy: boolean }) {
  return <>
    <button type="submit" form={form} className="admin-button admin-button-primary" disabled={busy}>
      <AdminText text={busy ? "Saving…" : editing ? "Save changes" : "Save draft"} />
    </button>
    {!editing && <button type="submit" form={form} value="publish" className="admin-button admin-button-outline" disabled={busy}>
      <AdminText text={"Publish"} />
    </button>}
  </>;
}

const icons = {
  Banknote, Bell, Briefcase, Building2, Car, Coins, CreditCard, FileText, GraduationCap,
  HandCoins, HeartHandshake, House, Landmark, LockKeyhole, Mail, MapPin, Percent, PiggyBank,
  ShieldCheck, Smartphone, Sprout, Tractor, Users, Wallet,
};
type IconName = keyof typeof icons;
const iconLabel = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1 $2");

export function AdminCategoryIcon({ name, iconOnly = false }: { name?: string; iconOnly?: boolean }) {
  if (iconOnly) {
    const Icon = name && Object.prototype.hasOwnProperty.call(icons, name) ? icons[name as IconName] : Briefcase;
    return <Icon size={17} aria-hidden="true" />;
  }
  if (!name) return <span className="text-sm text-[var(--admin-muted)]"><AdminText text={"None"} /></span>;
  const Icon = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name as IconName] : CircleHelp;
  return <span className="inline-flex items-center gap-2"><Icon size={17} aria-hidden="true" /><span>{iconLabel(name)}</span></span>;
}

export function AdminIconPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const matches = (Object.keys(icons) as IconName[]).filter(name => name.toLowerCase().includes(query.toLowerCase().replace(/\s/g, "")));

  function select(name: string) {
    onChange(name);
    setOpen(false);
    setQuery("");
    trigger.current?.focus();
  }

  return <fieldset className="admin-category-picker">
    <legend className="admin-field"><AdminText text={"Category icon"} /></legend>
    <div className="admin-category-picker-summary">
      <AdminCategoryIcon name={value} />
      <button ref={trigger} type="button" className="admin-button admin-button-outline" aria-expanded={open} aria-controls={panelId}
        onClick={() => { setOpen(!open); setQuery(""); }}>
        {open ? "Done" : value ? "Change icon" : "Choose icon"}
      </button>
    </div>
    <div id={panelId} hidden={!open}>
      {open && <div className="admin-category-picker-options">
        <label className="admin-field"><AdminText text={"Find an icon"} />
          <input type="search" className="admin-control" autoFocus value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        {matches.length ? <div className="admin-icon-options">
          {matches.map(name => {
            const Icon = icons[name];
            return <button type="button" className="admin-icon-button" key={name} aria-label={iconLabel(name)} title={iconLabel(name)}
              aria-pressed={name === value} onClick={() => select(name)}><Icon size={19} aria-hidden="true" /></button>;
          })}
        </div> : <p className="text-sm" role="status"><AdminText text={"No icons found."} /></p>}
        {value && <button type="button" className="admin-button admin-button-outline justify-self-start" onClick={() => select("")}><AdminText text={"Remove icon"} /></button>}
      </div>}
    </div>
  </fieldset>;
}

export function AdminSearchPreview({ title, description, url }: { title: string; description: string; url: string }) {
  const { t: translateLabel } = useAdminLanguage();
  return <section className="admin-surface p-4 space-y-1" aria-label={translateLabel("Search result preview")}>
    <h3 className="font-semibold"><AdminText text={"Search result preview"} /></h3>
    <p className="text-sm text-[var(--admin-muted)] break-all">{url}</p>
    <p className="text-lg font-semibold text-[var(--admin-navy)] line-clamp-2">{title || "Page title"}</p>
    <p className="text-sm line-clamp-3">{description || "Add a meta description to preview it here."}</p>
  </section>;
}
export function previewProductDescription(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const formatting = new Set(["P", "BR", "H2", "H3", "H4", "B", "STRONG", "I", "EM", "U", "S", "UL", "OL", "LI", "BLOCKQUOTE", "DIV", "SPAN", "HR"]);
  for (const element of template.content.querySelectorAll("*")) {
    if (element.tagName === "A") {
      element.replaceWith(document.createTextNode(element.textContent ?? ""));
    } else if (!formatting.has(element.tagName)) {
      element.remove();
    } else {
      for (const attribute of Array.from(element.attributes)) element.removeAttribute(attribute.name);
    }
  }
  return template.innerHTML;
}
