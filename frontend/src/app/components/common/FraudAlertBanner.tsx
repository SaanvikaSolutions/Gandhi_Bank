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
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2 px-4 py-1.5 lg:items-center lg:px-3">
        <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 text-alert-highlight lg:mt-0" />
        <div className="flex min-w-0 flex-col gap-x-2 gap-y-0.5 text-sm leading-snug lg:flex-row lg:flex-wrap lg:items-baseline lg:justify-between">
          <p className="max-w-full">
            <strong className="font-semibold">Beware of fraud.</strong>{' '}
            Gandhi Bank will never ask for your PIN, OTP, password or CVV by phone, SMS, email or link. Never share them with anyone.
          </p>
          <p className="max-w-full">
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
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close fraud alert"
          className="-my-1.5 -mr-2 inline-flex size-11 items-center justify-center rounded-sm hover:bg-white/15"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}
