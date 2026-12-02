import { useState } from "react";
import {
  Banknote, Bell, Briefcase, Building2, Car, CircleHelp, Coins, CreditCard, FileText, GraduationCap,
  HandCoins, HeartHandshake, House, Landmark, LockKeyhole, Mail, MapPin, Percent, PiggyBank,
  ShieldCheck, Smartphone, Sprout, Tractor, Users, Wallet,
} from "lucide-react";

const icons = {
  Banknote, Bell, Briefcase, Building2, Car, Coins, CreditCard, FileText, GraduationCap,
  HandCoins, HeartHandshake, House, Landmark, LockKeyhole, Mail, MapPin, Percent, PiggyBank,
  ShieldCheck, Smartphone, Sprout, Tractor, Users, Wallet,
};
type IconName = keyof typeof icons;

export function AdminCategoryIcon({ name, iconOnly = false }: { name?: string; iconOnly?: boolean }) {
  if (iconOnly) {
    const Icon = name && Object.prototype.hasOwnProperty.call(icons, name) ? icons[name as IconName] : Briefcase;
    return <Icon size={17} aria-hidden="true" />;
  }
  if (!name) return <span className="text-sm text-[var(--admin-muted)]">None</span>;
  const Icon = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name as IconName] : CircleHelp;
  return <span className="inline-flex items-center gap-2 break-all"><Icon size={17} aria-hidden="true" /><span>{name}</span></span>;
}

export function AdminIconPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const matches = (Object.keys(icons) as IconName[]).filter(name => name.toLowerCase().includes(query.trim().toLowerCase()));
  return <fieldset className="grid gap-2 min-w-0">
    <legend className="admin-field">Category icon</legend>
    <AdminCategoryIcon name={value} />
    <label className="admin-field">Find an icon<input type="search" className="admin-control" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <div className="admin-icon-options">
      {matches.map(name => {
        const Icon = icons[name];
        return <button type="button" className="admin-icon-button" key={name} aria-label={name} title={name} aria-pressed={name === value}
          onClick={() => onChange(name)}><Icon size={19} aria-hidden="true" /></button>;
      })}
      {!matches.length && <p className="text-sm">No icons found.</p>}
    </div>
    {value && <button type="button" className="admin-button admin-button-outline justify-self-start" onClick={() => onChange("")}>Remove icon</button>}
  </fieldset>;
}

export function AdminSearchPreview({ title, description, url }: { title: string; description: string; url: string }) {
  return <section className="admin-surface p-4 space-y-1" aria-label="Search result preview">
    <h3 className="font-semibold">Search result preview</h3>
    <p className="text-sm text-[var(--admin-muted)] break-all">{url}</p>
    <p className="text-lg font-semibold text-[var(--admin-navy)] line-clamp-2">{title || "Page title"}</p>
    <p className="text-sm line-clamp-3">{description || "Add a meta description to preview it here."}</p>
  </section>;
}
