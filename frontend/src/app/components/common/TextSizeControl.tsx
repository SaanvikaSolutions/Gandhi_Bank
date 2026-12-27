import { useEffect, useState } from 'react';

// Text sizes in percent. Only reading text is scaled (see accessibility.css): widths, spacing,
// columns and the header stay as they are, so everything keeps its place.
const SIZES = [100, 112.5, 125];
const storageKey = 'gcub-text-size';
const changeEvent = 'gcub-text-size-change';

function readSaved() {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return SIZES.includes(saved) ? SIZES.indexOf(saved) : 0;
  } catch {
    return 0;
  }
}

function applySize(index: number) {
  if (index === 0) document.documentElement.style.removeProperty('--text-scale');
  else document.documentElement.style.setProperty('--text-scale', String(SIZES[index] / 100));
}

/** Applies the visitor's saved text size. Call once when the site starts. */
export function applySavedTextSize() {
  applySize(readSaved());
}

function saveSize(index: number) {
  applySize(index);
  try {
    localStorage.setItem(storageKey, String(SIZES[index]));
  } catch {
    // Nothing to remember without storage
  }
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: index }));
}

/** A- / A / A+ buttons that change the size of the page text and remember the choice. */
export default function TextSizeControl({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const [index, setIndex] = useState(readSaved);

  // Keep every copy of the control (header bar and phone menu) in step
  useEffect(() => {
    const onChange = (event: Event) => setIndex((event as CustomEvent<number>).detail);
    window.addEventListener(changeEvent, onChange);
    return () => window.removeEventListener(changeEvent, onChange);
  }, []);

  const base =
    tone === 'dark'
      ? 'text-white hover:bg-white/15 disabled:opacity-40 aria-pressed:bg-brand-gold aria-pressed:text-brand-navy'
      : 'text-brand-navy border border-brand-navy/20 hover:border-brand-gold disabled:opacity-40 aria-pressed:bg-brand-navy aria-pressed:text-white';
  const button = `inline-flex h-8 min-w-8 items-center justify-center rounded-sm px-1.5 font-semibold transition-colors ${base}`;

  return (
    <div role="group" aria-label="Text size" className="flex items-center gap-1 print:hidden">
      <button type="button" className={`${button} text-sm`} onClick={() => saveSize(Math.max(0, index - 1))} disabled={index === 0} aria-label="Decrease text size" title="Decrease text size">
        A-
      </button>
      <button type="button" className={`${button} text-base`} onClick={() => saveSize(0)} aria-pressed={index === 0} aria-label="Normal text size" title="Normal text size">
        A
      </button>
      <button type="button" className={`${button} text-lg`} onClick={() => saveSize(Math.min(SIZES.length - 1, index + 1))} disabled={index === SIZES.length - 1} aria-label="Increase text size" title="Increase text size">
        A+
      </button>
    </div>
  );
}
