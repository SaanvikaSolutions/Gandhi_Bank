import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';

const storageKey = 'gcub-cookie-notice-accepted';

function wasAccepted() {
  try {
    return localStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

/** Tells visitors the site stores language and display preferences in the browser. */
export default function CookieNotice() {
  const [open, setOpen] = useState(() => !wasAccepted());
  if (!open) return null;

  const accept = () => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // Nothing to remember without storage
    }
  };

  return (
    <section
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-3 bottom-[4.5rem] z-[45] mx-auto max-w-2xl border-l-4 border-brand-gold bg-white px-4 py-3 shadow-2xl md:inset-x-auto md:left-5 md:bottom-5 print:hidden"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex flex-1 items-start gap-2.5 text-sm leading-snug text-slate-700">
          <Cookie aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold-dark" />
          <span>
            We use cookies and browser storage to remember your language and text size. Google Translate may set its own cookies.{' '}
            <Link to="/privacy" className="font-semibold text-brand-navy underline underline-offset-2">Privacy Policy</Link>
          </span>
        </p>
        <button
          type="button"
          onClick={accept}
          className="min-h-11 flex-shrink-0 self-end rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white hover:bg-brand-gold hover:text-brand-navy sm:self-auto"
        >
          OK
        </button>
      </div>
    </section>
  );
}
