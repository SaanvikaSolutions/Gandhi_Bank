import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ShieldCheck, Twitter, Youtube, type LucideIcon } from 'lucide-react';
import { getContactSettings } from '../../../services/contactSettingsService';
import logo from "../../../assets/banklogo.jpeg";

const RBI_LICENCE_NO = '';

type SocialLink = {
  icon: LucideIcon;
  href: string;
  name: string;
};

export function Footer() {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getContactSettings();
        if (res.data.success) {
          setSettings(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load footer contact settings:", err);
      }
    };
    fetchSettings();
  }, []);

  const socialLinks: SocialLink[] = [];
  if (settings) {
    if (settings.facebookEnabled && settings.facebookLink) {
      socialLinks.push({ icon: Facebook, href: settings.facebookLink, name: "Facebook" });
    }
    if (settings.instagramEnabled && settings.instagramLink) {
      socialLinks.push({ icon: Instagram, href: settings.instagramLink, name: "Instagram" });
    }
    if (settings.twitterEnabled && settings.twitterLink) {
      socialLinks.push({ icon: Twitter, href: settings.twitterLink, name: "Twitter" });
    }
    if (settings.linkedinEnabled && settings.linkedinLink) {
      socialLinks.push({ icon: Linkedin, href: settings.linkedinLink, name: "LinkedIn" });
    }
    if (settings.youtubeEnabled && settings.youtubeLink) {
      socialLinks.push({ icon: Youtube, href: settings.youtubeLink, name: "YouTube" });
    }
  }

  const phone = settings?.phone1
    ? (settings.phone2 ? `${settings.phone1} / ${settings.phone2}` : settings.phone1)
    : "0866-2433379 / 0866-2436365";
  const phoneHref = phone.replace(/[^\d+]/g, "");
  const email = settings?.email || "info@gandhibank.com";
  const workingHours = settings?.workingHours?.trim()
    || "Closed on 2nd & 4th Saturdays, Sundays and bank holidays";

  return (
    <footer className="bg-brand-navy text-white">
      <div className="h-1 w-full bg-gradient-to-r from-brand-gold via-brand-sparkle-light to-brand-gold" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          <section className="col-span-2 lg:col-span-4">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold">
              About Us
            </h2>

            <Link to="/" aria-label="Gandhi Co-operative Urban Bank home" className="inline-flex items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold">
              <img src={logo} alt="" className="h-12 w-12 rounded-sm bg-white p-0.5 object-contain" />
              <span className="flex flex-col leading-tight">
                <span className="text-[15px] font-semibold text-white">The Gandhi Co-operative</span>
                <span className="mt-1 text-[15px] font-semibold text-brand-gold">Urban Bank Ltd.</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-slate-300">
              Serving Vijayawada since 1928 with secure, community-driven banking and modern digital convenience.
            </p>

            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {socialLinks.map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={idx}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit Gandhi Bank on ${social.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-white transition-colors hover:bg-brand-gold hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                      title={social.name}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </section>

          <nav aria-label="About" className="col-span-1 lg:col-span-2">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold">
              About
            </h2>
            <ul className="space-y-1">
              {[
                { name: "About the Bank", path: "/about" },
                { name: "History", path: "/history" },
                { name: "Vision & Mission", path: "/vision-mission" },
                { name: "Management", path: "/management" },
                { name: "Branches", path: "/branches" },
                { name: "Careers", path: "/careers" },
              ].map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="inline-flex min-h-9 items-center text-[15px] leading-relaxed text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Products" className="col-span-1 lg:col-span-2">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold">
              Products
            </h2>
            <ul className="space-y-1">
              {[
                { name: "Savings Account", path: "/deposits/savings-account" },
                { name: "Fixed Deposit", path: "/deposits/fixed-deposit" },
                { name: "Personal Loan", path: "/loans/personal-loan" },
                { name: "Home Loan", path: "/loans/home-loan" },
                { name: "Interest Rates", path: "/deposits/interest-rates" },
                { name: "Internet Banking", path: "/services/internet-banking" },
              ].map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="inline-flex min-h-9 items-center text-[15px] leading-relaxed text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className="col-span-2 lg:col-span-4">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold">
              Head Office
            </h2>

            <address className="not-italic">
              <ul className="space-y-2">
                <li className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-300">
                  <MapPin className="mt-1 h-4 w-4 flex-shrink-0 text-brand-gold" />
                  <span className="break-words">{settings?.officeAddress || "Museum Road, Governorpet, Vijayawada - 520002"}</span>
                </li>
                <li className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-300">
                  <Phone className="mt-1 h-4 w-4 flex-shrink-0 text-brand-gold" />
                  <a href={`tel:${phoneHref}`} className="break-words transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                    {phone}
                  </a>
                </li>
                <li className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-300">
                  <Mail className="mt-1 h-4 w-4 flex-shrink-0 text-brand-gold" />
                  <a href={`mailto:${email}`} className="break-all transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                    {email}
                  </a>
                </li>
                <li className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-300">
                  <Clock className="mt-1 h-4 w-4 flex-shrink-0 text-brand-gold" />
                  <span className="whitespace-pre-line">{workingHours}</span>
                </li>
              </ul>
            </address>

            <Link to="/contact" className="mt-3 inline-flex min-h-9 items-center gap-2 text-[15px] font-medium text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
              Find us on maps
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            {settings?.googleMapEmbed && (
              <div className="group relative mt-4 overflow-hidden rounded-sm">
                <iframe
                  src={settings.googleMapEmbed}
                  width="100%"
                  height="92"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  allowFullScreen
                  title="Footer Map"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </section>
        </div>
      </div>

      <section aria-label="Regulatory information" className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex min-w-0 items-start gap-3 text-sm leading-relaxed text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" />
            <p>
              {RBI_LICENCE_NO && <span className="mr-2">RBI Licence No. {RBI_LICENCE_NO}</span>}
              Each depositor is insured up to ₹5,00,000 (Rupees Five Lakhs) for principal and interest held in the same right and capacity through DICGC. The Gandhi Co-operative Urban Bank Ltd. is registered with DICGC.
            </p>
          </div>
          <Link to="/services/fixed-deposits" className="inline-flex min-h-9 flex-shrink-0 items-center self-start text-[15px] font-medium text-slate-300 underline underline-offset-4 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold lg:self-center">
            DICGC details
          </Link>
        </div>
      </section>

      <div className="bg-brand-navy-deep">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-4 text-center sm:px-6 lg:flex-row lg:justify-between lg:text-left lg:px-8">
          <p className="text-[15px] leading-relaxed text-slate-300">
            © {new Date().getFullYear()} The Gandhi Co-operative Urban Bank Ltd. All rights reserved.
          </p>

          <nav aria-label="Legal links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[15px]">
            <Link to="/privacy" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">Privacy Policy</Link>
            <Link to="/terms" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">Terms &amp; Conditions</Link>
            <Link to="/disclaimer" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">Disclaimer</Link>
            <Link to="/banking-ombudsman" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">Grievance Redressal</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
