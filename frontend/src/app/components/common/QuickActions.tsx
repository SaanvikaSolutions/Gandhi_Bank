import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Calculator, ChevronDown, Headset, MapPin, MousePointerClick, PhoneCall } from "lucide-react";
import { getContactSettings } from "../../../services/contactSettingsService";

// Used until a phone number is set under Contact Settings in the admin panel
const fallbackPhone = "0866-2433379";

/** Quick help beside the right edge of every public page (inset so the browser
    scrollbar never covers it). Only a small horizontal tab shows until it is tapped; the
    list of actions then unfolds beneath it and closes again on an outside tap,
    Escape, the tab, or after an action is chosen. */
export default function QuickActions({ hidden }: { hidden?: boolean }) {
  const [phone, setPhone] = useState(fallbackPhone);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    getContactSettings()
      .then((res) => {
        if (res.data.success && res.data.data?.phone1) setPhone(res.data.data.phone1);
      })
      .catch(() => {});
  }, []);

  // Close after navigating to another page
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // While open: a tap outside the panel or the Escape key closes it
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const actions = [
    { icon: PhoneCall, label: "Give A Missed Call", note: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    { icon: MousePointerClick, label: "Apply Online", note: "Start your application", to: "/contact" },
    { icon: Calculator, label: "EMI Calculator", note: "Plan your repayments", to: "/loans/loan-calculator" },
    { icon: MapPin, label: "Find A Branch", note: "Locate us near you", to: "/branches" },
  ];

  const itemClass =
    "group flex items-center gap-3 w-full pl-3.5 pr-5 py-2.5 md:py-3 outline-none transition-colors hover:bg-white/[0.07] focus-visible:bg-white/[0.07]";

  if (hidden) return null;

  return (
    <aside
      ref={panelRef}
      aria-label="Quick actions"
      className="fixed right-3.5 md:right-5 top-[42%] z-40 flex flex-col items-stretch rounded-md overflow-hidden border border-[#C9A24B]/60 bg-[#0A2342] shadow-[0_20px_50px_-18px_rgba(6,23,45,0.8)] print:hidden"
    >
      {/* The tab: a horizontal pill, always visible, opens and closes the list */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="quick-actions-panel"
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 cursor-pointer transition-colors hover:bg-[#C9A24B]"
      >
        <span className="flex items-center gap-2.5">
          <Headset strokeWidth={1.6} className="w-4 h-4 text-[#E2C582] transition-colors group-hover:text-[#0A2342]" />
          <span className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.2em] text-white whitespace-nowrap transition-colors group-hover:text-[#0A2342]">
            Quick Help
          </span>
        </span>
        <ChevronDown
          strokeWidth={2}
          className={`w-3.5 h-3.5 text-[#E2C582] transition-all duration-300 group-hover:text-[#0A2342] ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* List of actions that unfolds beneath the tab */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="list"
            id="quick-actions-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col divide-y divide-white/10 border-t border-[#C9A24B]/40">
              {actions.map((action, index) => {
                const content = (
                  <>
                    <span className="flex-shrink-0 w-9 h-9 md:w-10 md:h-10 rounded-full border border-[#C9A24B]/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-[#C9A24B] group-focus-visible:bg-[#C9A24B]">
                      <action.icon
                        strokeWidth={1.5}
                        className="w-4 h-4 md:w-[18px] md:h-[18px] text-[#E2C582] transition-colors duration-300 group-hover:text-[#0A2342] group-focus-visible:text-[#0A2342]"
                      />
                    </span>
                    <span className="text-xs md:text-[13px] font-semibold leading-tight text-white whitespace-nowrap">{action.label}</span>
                  </>
                );

                return (
                  <motion.div
                    key={action.label}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + index * 0.06, duration: 0.3 }}
                    className="flex"
                  >
                    {action.href ? (
                      <a href={action.href} title={action.note} onClick={() => setOpen(false)} className={itemClass}>
                        {content}
                      </a>
                    ) : (
                      <Link to={action.to!} title={action.note} onClick={() => setOpen(false)} className={itemClass}>
                        {content}
                      </Link>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
