import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShieldCheck, X, XCircle } from "lucide-react";
import { serif } from "./PageHero";

// Edit the notice here
const announcement = {
  bannerTitle: "Website Domain URL Migration",
  title: "Official Website Domain Migration Notice - As Per RBI Guidelines",
  circular: "Circular No. RBI/2025-26/28",
  oldDomain: "gandhicub.com",
  newDomain: "https://gandhicub.bank.in",
  footnote: "Visit our branch for more details",
};

// Remembered for the browser session, so the notice shows once per visit
const storageKey = "gcub-announcement-seen";

/** Notice shown over the page the first time the website is opened. It closes on
    Continue, the close button, a tap on the backdrop, or the Escape key. */
export default function AnnouncementPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      // Storage unavailable (private mode): still show the notice
    }
    setOpen(true);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Nothing to remember without storage
    }
  };

  // While open: lock page scroll and let the Escape key close the notice
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={close}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-brand-navy/60 backdrop-blur-sm p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-title"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)]"
          >
            {/* Banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-brand-navy via-brand-navy-mid to-brand-navy px-6 pt-7 pb-6 md:px-8 text-center text-white">
              <div className="absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <ShieldCheck strokeWidth={1} className="pointer-events-none absolute -left-6 top-4 h-40 w-40 text-white/[0.07]" />

              <button
                type="button"
                onClick={close}
                aria-label="Close announcement"
                className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
              >
                <X strokeWidth={2} className="h-4 w-4" />
              </button>

              <p className="relative text-sm font-semibold uppercase tracking-[0.3em] text-brand-gold-light">Special Announcement</p>
              <h3 className={`${serif} relative mt-2 px-8 text-xl md:text-2xl`}>{announcement.bannerTitle}</h3>

              <div className="relative mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
                <span className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-sm font-semibold shadow-lg">
                  <XCircle strokeWidth={2} className="h-4 w-4 flex-shrink-0" />
                  {announcement.oldDomain}
                </span>
                <ArrowRight strokeWidth={2.4} className="h-5 w-5 rotate-90 text-white/80 sm:rotate-0" />
                <span className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold shadow-lg ring-1 ring-emerald-300/60">
                  <CheckCircle2 strokeWidth={2} className="h-4 w-4 flex-shrink-0" />
                  {announcement.newDomain}
                </span>
              </div>
            </div>

            {/* Notice */}
            <div className="px-6 py-7 md:px-10 md:py-9 text-center">
              <h2 id="announcement-title" className={`${serif} text-lg md:text-xl text-brand-navy leading-snug`}>
                {announcement.title}
              </h2>
              <div className="mx-auto mt-3 h-[3px] w-12 rounded-full bg-brand-gold" />

              <p className="mt-5 text-sm md:text-[15px] leading-relaxed text-slate-600">
                As per RBI guidelines ({announcement.circular}), the Website Domain URL of The Gandhi
                Co-operative Urban Bank Ltd has been migrated from{" "}
                <span className="font-semibold text-red-600">{announcement.oldDomain}</span> to{" "}
                <a
                  href={announcement.newDomain}
                  className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                >
                  {announcement.newDomain}
                </a>
                . Please ensure you use {announcement.newDomain} going forward.
              </p>

              <button
                type="button"
                onClick={close}
                autoFocus
                className="mt-7 inline-flex items-center justify-center rounded-sm bg-brand-gold px-10 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy shadow-[0_16px_30px_-14px_rgba(201,162,75,0.9)] transition-colors hover:bg-brand-navy hover:text-white"
              >
                Continue
              </button>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                * {announcement.footnote}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
