import { motion } from 'framer-motion'; // Use framer-motion for consistency
import { Link } from "react-router-dom";
import { Mail, Phone, PhoneCall, MapPin, Clock, Navigation, ArrowRight, ShieldAlert, Scale, Building2, type LucideIcon } from 'lucide-react';
import { createContact } from "../../services/contactService";
import bannerbg from "../../assets/hero-banner-bg.jpg";
import { PageHero, serif } from "../components/common/PageHero";
import { useEffect, useState } from "react";
import { getContactSettings } from "../../services/contactSettingsService";

const requestTypes = ["General Enquiry", "Fraud Complaint", "Lodge a Complaint", "Feedback"];

const helpTopics: { icon: LucideIcon; title: string; text: string; action: string; to?: string; href?: string }[] = [
  {
    icon: Building2,
    title: "Branch Network",
    text: "Find the address, phone number, IFSC and MICR code and map location of every branch.",
    action: "Locate a Branch",
    to: "/branches",
  },
  {
    icon: Scale,
    title: "Complaints & Grievances",
    text: "Not satisfied with our response? Lodge a complaint using the form above, or see how to approach the Banking Ombudsman.",
    action: "Banking Ombudsman",
    to: "/banking-ombudsman",
  },
  {
    icon: ShieldAlert,
    title: "Report a Fraud",
    text: "The bank never asks for your PIN, password or OTP. If you suspect a fraudulent transaction, inform your branch at once and call the national cyber crime helpline 1930.",
    action: "cybercrime.gov.in",
    href: "https://cybercrime.gov.in",
  },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    requestType: requestTypes[0],
    subject: '',
    message: '',
  });

  const [contactSettings, setContactSettings] = useState({
    officeAddress: "",
    phone1: "",
    phone2: "",
    email: "",
    workingHours: "",
    googleMapEmbed: "",
  });


  const fetchContactSettings = async () => {
    try {
      const res = await getContactSettings();

      if (res.data.success) {
        setContactSettings(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContactSettings();
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await createContact(formData);
      if (response.data.success) {
        setFeedback({ ok: true, text: "Thank you. Your message has been sent and our team will get back to you soon." });
        setFormData({ name: "", email: "", phone: "", requestType: requestTypes[0], subject: "", message: "" });
      }
    } catch (error: any) {
      setFeedback({ ok: false, text: error?.response?.data?.message || "Failed to send message. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  // Details not yet set in the admin panel fall back to the same defaults the footer uses
  const address = contactSettings.officeAddress || "Museum Road, Governorpet, Vijayawada - 520002";
  const phones = [contactSettings.phone1 || "0866-2433379", contactSettings.phone1 ? contactSettings.phone2 : "0866-2436365"].filter(Boolean);
  const email = contactSettings.email || "info@gandhibank.com";
  const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
  // The saved embed value may carry leftover iframe attributes after the URL
  const mapSrc = contactSettings.googleMapEmbed.split('"')[0];

  const quickLinks = [
    { icon: PhoneCall, label: "Call Us", text: phones[0], href: telHref(phones[0]) },
    { icon: Mail, label: "Email Us", text: email, href: `mailto:${email}` },
    { icon: MapPin, label: "Visit a Branch", text: "Find your nearest branch", to: "/branches" },
  ];

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* BANNER SECTION */}
      <PageHero image={bannerbg} title="Contact Us" tagline="We are here to help" />

      <section className="py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-4 md:px-8">

          {/* Quick ways to reach us */}
          <div className="grid sm:grid-cols-3 border-y border-brand-navy/10 divide-y sm:divide-y-0 sm:divide-x divide-brand-navy/10">
            {quickLinks.map((item) => {
              const content = (
                <>
                  <item.icon strokeWidth={1.5} className="w-[18px] h-[18px] flex-shrink-0 text-brand-gold-dark" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{item.label}</span>
                    <span className="block text-sm font-semibold text-brand-navy truncate transition-colors group-hover:text-brand-gold-dark">{item.text}</span>
                  </span>
                </>
              );
              return item.to ? (
                <Link key={item.label} to={item.to} className={quickLinkClass}>{content}</Link>
              ) : (
                <a key={item.label} href={item.href} className={quickLinkClass}>{content}</a>
              );
            })}
          </div>

          <div className="mt-10 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-7"
            >
              <h2 className={`${serif} text-xl md:text-2xl text-brand-navy`}>Send us a Message</h2>
              <p className="mt-1 mb-6 text-sm text-slate-500">
                Fill out the form and we'll get back to you as soon as possible.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-request-type" className={labelClass}>Type of Request</label>
                    <select
                      id="contact-request-type"
                      value={formData.requestType}
                      onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                      className={`${fieldClass} cursor-pointer`}
                      required
                    >
                      {requestTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <Input label="Subject" type="text" placeholder="What is this regarding?" value={formData.subject} onChange={(v) => setFormData({ ...formData, subject: v })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input label="Name" type="text" placeholder="Full name" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} />
                  <Input label="Email" type="email" placeholder="you@example.com" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} />
                  <Input label="Phone" type="tel" placeholder="+91 00000 00000" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} />
                </div>
                <div>
                  <label htmlFor="contact-message" className={labelClass}>Message</label>
                  <textarea
                    id="contact-message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    placeholder="Type your message here..."
                    className={`${fieldClass} resize-y`}
                    required
                  />
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`rounded-sm border px-3.5 py-2.5 text-sm ${feedback.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}
                  >
                    {feedback.text}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-7 py-3 bg-brand-navy text-white rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Sending..." : "Send Message"}
                    <ArrowRight strokeWidth={1.8} className="w-3.5 h-3.5" />
                  </button>
                  <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-500">
                    <ShieldAlert strokeWidth={1.6} className="w-3.5 h-3.5 flex-shrink-0 text-brand-gold-dark mt-0.5" />
                    Never share your PIN, password, OTP or card details in this form.
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  We use your name, email and phone number only to reply to this message.
                  See our <Link to="/privacy" className="font-semibold text-brand-navy underline underline-offset-2">Privacy Policy</Link> for how we handle personal data.
                </p>
              </form>
            </motion.div>

            {/* Contact details */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-5 lg:border-l lg:border-brand-navy/10 lg:pl-14"
            >
              <h2 className={`${serif} text-xl md:text-2xl text-brand-navy mb-5`}>Get in Touch</h2>
              <div className="space-y-5">
                <InfoRow icon={MapPin} title="Head Office">
                  <p className="whitespace-pre-line">{address}</p>
                </InfoRow>
                <InfoRow icon={Phone} title="Phone">
                  {phones.map((phone) => (
                    <a key={phone} href={telHref(phone)} className="block hover:text-brand-gold-dark transition-colors">{phone}</a>
                  ))}
                </InfoRow>
                <InfoRow icon={Mail} title="Email">
                  <a href={`mailto:${email}`} className="break-all hover:text-brand-gold-dark transition-colors">{email}</a>
                </InfoRow>
                <InfoRow icon={Clock} title="Working Hours">
                  {contactSettings.workingHours && <p className="whitespace-pre-line">{contactSettings.workingHours}</p>}
                  <p className="text-slate-500">Closed on 2nd &amp; 4th Saturdays, Sundays and bank holidays</p>
                </InfoRow>
              </div>
            </motion.div>
          </div>

          {/* More ways we can help */}
          <div className="mt-10 md:mt-14 grid md:grid-cols-3 border-y border-brand-navy/10 divide-y md:divide-y-0 md:divide-x divide-brand-navy/10">
            {helpTopics.map((topic) => (
              <div key={topic.title} className="py-5 md:py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                <h3 className="flex items-center gap-2.5 text-sm font-semibold text-brand-navy">
                  <topic.icon strokeWidth={1.5} className="w-[18px] h-[18px] text-brand-gold-dark" />
                  {topic.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{topic.text}</p>
                {topic.to ? (
                  <Link to={topic.to} className={helpLinkClass}>
                    {topic.action} <ArrowRight strokeWidth={1.8} className="w-3 h-3" />
                  </Link>
                ) : (
                  <a href={topic.href} target="_blank" rel="noopener noreferrer" className={helpLinkClass}>
                    {topic.action} <ArrowRight strokeWidth={1.8} className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Map */}
          <div className="mt-10 md:mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className={`${serif} text-xl md:text-2xl text-brand-navy`}>Find Us on Map</h2>
                <p className="mt-1 text-sm text-slate-500">{address.replace(/\n/g, ", ")}</p>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("The Gandhi Co-operative Urban Bank Ltd, Museum Road, Governorpet, Vijayawada")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark hover:text-brand-navy transition-colors"
              >
                <Navigation strokeWidth={1.8} className="w-3.5 h-3.5" />
                Get Directions
              </a>
            </div>

            {/* Slightly muted to sit with the page; full colour on hover or focus */}
            <div className="group overflow-hidden rounded-sm border border-brand-navy/10 bg-brand-cream-300">
              {mapSrc ? (
                <iframe
                  src={mapSrc}
                  title="Bank location on Google Maps"
                  width="100%"
                  className="block h-[260px] md:h-[340px] [filter:grayscale(0.45)_contrast(1.05)] transition-[filter] duration-500 group-hover:[filter:none] focus:[filter:none]"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-sm text-slate-500">
                  <MapPin strokeWidth={1.2} className="w-6 h-6 text-brand-gold" />
                  Google Map Not Available
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const quickLinkClass =
  "group flex items-center gap-3.5 py-4 sm:px-6 sm:first:pl-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold";
const labelClass = "block text-sm font-semibold uppercase tracking-[0.12em] text-slate-500 mb-1.5";
const fieldClass =
  "w-full px-3.5 py-2.5 bg-white border border-brand-navy/15 rounded-sm text-sm text-brand-navy placeholder:text-slate-400 outline-none transition-colors focus:border-brand-gold";
const helpLinkClass =
  "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark hover:text-brand-navy transition-colors";

// One row of the contact details list
function InfoRow({ icon: Icon, title, children }: { icon: LucideIcon, title: string, children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3.5">
      <Icon strokeWidth={1.5} className="w-[18px] h-[18px] flex-shrink-0 text-brand-gold-dark mt-0.5" />
      <div className="min-w-0">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 mb-1">{title}</h3>
        <div className="text-brand-navy text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

// Helper component for cleaner code
function Input({ label, type, placeholder, value, onChange }: { label: string, type: string, placeholder?: string, value: string, onChange: (v: string) => void }) {
  const id = `contact-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={fieldClass}
        required
      />
    </div>
  );
}
