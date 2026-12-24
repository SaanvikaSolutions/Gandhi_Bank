import { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';

// Hidden for the rest of the browser session once closed; shows again on the next visit.
const storageKey = 'gcub-fraud-alert-closed';

function wasClosed() {
  try {
    return sessionStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

/** Site-wide warning that the bank never asks for PIN, OTP, password or CVV. */
export default function FraudAlertBanner() {
  const [open, setOpen] = useState(() => !wasClosed());
  if (!open) return null;

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // Nothing to remember without storage
    }
  };

  return (
    <aside
      aria-label="Fraud alert"
      className="bg-alert text-white print:hidden"
    >
      <div className="max-w-7xl mx-auto flex items-start gap-3 px-4 py-2.5 md:items-center">
        <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0 text-alert-highlight md:mt-0" />
        <p className="flex-1 text-sm leading-snug">
          <strong className="font-semibold">Beware of fraud.</strong>{' '}
          Gandhi Bank will never ask for your PIN, OTP, password or CVV by phone, SMS, email or link. Never share them with anyone.{' '}
          Report cyber fraud on{' '}
          <a href="tel:1930" className="font-semibold underline underline-offset-2 hover:text-alert-highlight">1930</a>
          {' '}or{' '}
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-2 hover:text-alert-highlight"
          >
            cybercrime.gov.in
          </a>
          .
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Close fraud alert"
          className="-mr-2 -my-1 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm hover:bg-white/15"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}
