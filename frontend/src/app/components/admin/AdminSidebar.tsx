import {
  Briefcase, Clock, Download, FileText, Film, Gavel, Image, Landmark, LayoutDashboard,
  Mail, MapPin, PanelLeftClose, PanelLeftOpen, Percent, Settings, ShieldCheck, UserCheck, Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { BankBrand } from "../common/BankBrand";

export const adminNavigation = [
  { label: "Overview", links: [
    { title: "Dashboard", slug: "dashboard", icon: LayoutDashboard },
  ] },
  { label: "Publishing", links: [
    { title: "Document Verification", slug: "document-verification", icon: ShieldCheck },
    { title: "Annual Reports", slug: "annual-reports", icon: FileText },
    { title: "Auditor’s Reports", slug: "auditors-reports", icon: FileText },
    { title: "Downloads", slug: "downloads", icon: Download },
    { title: "Auctions", slug: "auctions", icon: Gavel },
  ] },
  { label: "Banking Products", links: [
    { title: "Interest Rates", slug: "interest-rates", icon: Percent },
    { title: "Loan Management", slug: "loans", icon: Landmark },
    { title: "Loan Categories", slug: "loan-categories", icon: Landmark },
    { title: "Service Management", slug: "service-pages", icon: FileText },
    { title: "Service Categories", slug: "service-categories", icon: Landmark },
  ] },
  { label: "Website Content", links: [
    { title: "Hero Banners", slug: "hero-banners", icon: Image },
    { title: "Media Management", slug: "media", icon: Film },
    { title: "Branches", slug: "branches", icon: MapPin },
    { title: "History", slug: "history", icon: Clock },
    { title: "Management", slug: "management", icon: Users },
  ] },
  { label: "Enquiries & Recruitment", links: [
    { title: "Contact Enquiries", slug: "contacts", icon: Mail },
    { title: "Careers", slug: "careers", icon: Briefcase },
    { title: "Applicants", slug: "applicants", icon: UserCheck },
  ] },
  { label: "Settings", links: [
    { title: "Contact Settings", slug: "contact-settings", icon: MapPin },
    { title: "General Settings", slug: "settings", icon: Settings },
  ] },
];

export function AdminSidebar({ onNavigate, onToggle, collapsed = false, counts = {} }: {
  onNavigate?: () => void; onToggle?: () => void; collapsed?: boolean; counts?: Record<string, number>;
}) {
  return (
    <>
      <div className="admin-identity">
        <BankBrand />
        {onToggle && <button type="button" className="admin-icon-button admin-collapse" onClick={onToggle}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} title={collapsed ? "Expand navigation" : "Collapse navigation"} aria-expanded={!collapsed}>
          {collapsed ? <PanelLeftOpen size={15} aria-hidden="true" /> : <PanelLeftClose size={15} aria-hidden="true" />}
        </button>}
      </div>
      <nav className="admin-navigation" aria-label="Administration">
        {adminNavigation.map(group => (
          <div className="admin-nav-group" key={group.label}>
            <p className="admin-nav-label">{group.label}</p>
            <ul>
              {group.links.map(({ title, slug, icon: Icon }) => (
                <li key={slug}>
                  <NavLink to={`/admin/${slug}`} end onClick={onNavigate} className="admin-nav-link"
                    title={collapsed ? title : undefined} aria-label={counts[slug] > 0 ? `${title}, ${counts[slug]} pending` : title}>
                    <Icon size={17} aria-hidden="true" />
                    <span className="admin-nav-name">{title}</span>
                    {counts[slug] > 0 && <span className="admin-nav-count" aria-hidden="true">{counts[slug] > 99 ? "99+" : counts[slug]}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
