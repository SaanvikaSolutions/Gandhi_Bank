import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Youtube, Instagram, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getContactSettings } from '../../../services/contactSettingsService';
import logo from "../../../assets/banklogo.jpeg";
import gandhi from "../../../assets/gandhilogo.png";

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

  const socialLinks = [];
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
  } else {
    // Fallback static links
    socialLinks.push(
      { icon: Facebook, href: "#", name: "Facebook" },
      { icon: Twitter, href: "#", name: "Twitter" },
      { icon: Linkedin, href: "#", name: "LinkedIn" },
      { icon: Youtube, href: "#", name: "YouTube" }
    );
  }

  return (
    <footer className="bg-[#0A2342] text-white relative overflow-hidden">
      {/* Brand accent strip matching the logo highlights */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#C9A24B] via-[#F4D068] to-[#C9A24B]" />

      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#C9A24B]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-7 md:pt-8 pb-4 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 sm:gap-x-8 gap-y-7 lg:gap-x-10">

          {/* Brand/About Section */}
          <div className="flex flex-col gap-3 col-span-2 lg:col-span-4 lg:pr-6">
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="Bank Logo"
                className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain shadow-md"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-extrabold tracking-wider text-slate-100">
                  THE GANDHI CO-OPERATIVE
                </span>
                <span className="text-sm font-bold tracking-widest text-[#C9A24B]">
                  URBAN BANK LTD.
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  Since 1928
                </span>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed max-w-xs">
              Delivering secure, community-driven banking solutions for over 95 years with traditional values and modern digital convenience.
            </p>

            <div className="flex items-center gap-4">
              <img
                src={gandhi}
                alt="Mahatma Gandhi"
                className="w-14 h-[4.5rem] object-cover rounded-sm"
              />

              <div className="h-10 w-px bg-[#C9A24B]/30" />

              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#C9A24B] font-semibold">
                  Trusted Values
                </p>
                <p className="text-white text-sm font-medium">
                  Since 1928
                </p>

                {socialLinks.length > 0 && (
                  <div className="flex gap-2 mt-2.5">
                    {socialLinks.map((social, idx) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={idx}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 bg-white/5 hover:bg-[#C9A24B] hover:text-[#0A2342] border border-white/5 rounded-full flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5"
                          title={social.name}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#C9A24B] mb-3 border-b border-white/10 pb-2 leading-none lg:mt-1.5">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {[
                { name: "About Us", path: "/about" },
                { name: "History", path: "/history" },
                { name: "Vision & Mission", path: "/vision-mission" },
                { name: "Management", path: "/management" },
                { name: "Branches", path: "/branches" }
              ].map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.path}
                    className="text-slate-300 hover:text-white transition-all text-xs font-medium inline-flex items-center group"
                  >
                    <span className="h-1.5 w-0 mr-0 bg-[#C9A24B] rounded-full group-hover:w-1.5 group-hover:mr-2 transition-all duration-200" />
                    <span>
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Services */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#C9A24B] mb-3 border-b border-white/10 pb-2 leading-none lg:mt-1.5">
              Key Products
            </h3>
            <ul className="space-y-2">
              {[
                { name: "Savings Account", path: "/deposits/savings-account" },
                { name: "Fixed Deposit", path: "/deposits/fixed-deposit" },
                { name: "Personal Loan", path: "/loans/personal-loan" },
                { name: "Home Loan", path: "/loans/home-loan" },
                { name: "Internet Banking", path: "/services/internet-banking" }
              ].map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.path}
                    className="text-slate-300 hover:text-white transition-all text-xs font-medium inline-flex items-center group"
                  >
                    <span className="h-1.5 w-0 mr-0 bg-[#C9A24B] rounded-full group-hover:w-1.5 group-hover:mr-2 transition-all duration-200" />
                    <span>
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#C9A24B] mb-3 border-b border-white/10 pb-2 leading-none lg:mt-1.5">
              Contact Us
            </h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C9A24B] flex-shrink-0 mt-0.5" />
                <span className="text-slate-300 text-xs leading-relaxed">
                  {settings?.officeAddress || "Museum Road, Governorpet, Vijayawada - 520002"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C9A24B] flex-shrink-0" />
                <span className="text-slate-300 text-xs">
                  {settings?.phone1 ? (settings.phone2 ? `${settings.phone1} / ${settings.phone2}` : settings.phone1) : "0866-2433379 / 0866-2436365"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C9A24B] flex-shrink-0" />
                <span className="text-slate-300 text-xs">
                  {settings?.email || "info@gandhibank.com"}
                </span>
              </li>
            </ul>

            {settings?.googleMapEmbed && (
              <div className="group relative mt-3 overflow-hidden rounded-sm border border-[#C9A24B]/40">
                <div className="absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-[#C9A24B] via-[#F4D068] to-[#C9A24B]" />
                {/* Muted to sit on the navy footer; full colour on hover */}
                <iframe
                  src={settings.googleMapEmbed}
                  width="100%"
                  height="92"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  allowFullScreen
                  title="Footer Map"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="[filter:grayscale(0.6)_contrast(1.05)] transition-[filter] duration-500 group-hover:[filter:none]"
                />
              </div>
            )}

            <div className="mt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#C9A24B] hover:text-white transition-colors group"
              >
                <span>Find Us On Maps</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </Link>
            </div>
          </div>

        </div>

        {/* Divider line */}
        <div className="border-t border-white/10 mt-6 pt-3.5 flex flex-col lg:flex-row justify-between items-center gap-x-6 gap-y-3">
          <p className="text-slate-400 text-xs text-center md:text-left">
            © {new Date().getFullYear()} The Gandhi Co-operative Urban Bank Ltd. All rights reserved.
          </p>

          {/* Security Badge */}
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4 text-[#C9A24B]" />
            Secured by 256-bit SSL Encryption
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 leading-none">
            <Link to="/terms" className="text-slate-400 hover:text-white transition-colors text-xs">Terms & Conditions</Link>
            <span className="text-white/10">|</span>
            <Link to="/privacy" className="text-slate-400 hover:text-white transition-colors text-xs">Privacy Policy</Link>
            <span className="text-white/10">|</span>
            <Link to="/disclaimer" className="text-slate-400 hover:text-white transition-colors text-xs">Disclaimer</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
