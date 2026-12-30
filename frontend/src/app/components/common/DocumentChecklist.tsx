import { useRef } from 'react';
import { Printer, Share2 } from 'lucide-react';
import { serif } from './PageHero';

export const branchVisitDocuments = ['Photo identification', 'Proof of address'] as const;

export function DocumentChecklist({ product, documents, preview = false }: { product: string; documents: readonly string[]; preview?: boolean }) {
  const checklist = useRef<HTMLElement>(null);
  const items = [...new Set((documents.length ? documents : branchVisitDocuments).map(item => item.trim()).filter(Boolean))];

  function printChecklist() {
    const section = checklist.current;
    if (!section) return;
    section.setAttribute('data-printing-checklist', '');
    window.addEventListener('afterprint', () => section.removeAttribute('data-printing-checklist'), { once: true });
    window.print();
  }

  return (
    <section id="loan-documents" ref={checklist} className="scroll-mt-32 rounded-sm border border-brand-navy/15 bg-white p-5 md:p-8">
      <p className="hidden text-sm font-semibold print:block">The Gandhi Co-operative Urban Bank Ltd. · {product}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${serif} text-2xl text-brand-navy`}>Document checklist</h2>
        {!preview && <a href={`https://wa.me/?text=${encodeURIComponent(`${product} - document checklist\nThe Gandhi Co-operative Urban Bank Ltd.\n\n${items.map(item => `• ${item}`).join('\n')}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-brand-navy/25 px-4 text-sm font-semibold text-brand-navy hover:bg-brand-cream-50 print:hidden">
          <Share2 size={16} aria-hidden="true" /> Share on WhatsApp
        </a>}
        {!preview && <button type="button" onClick={printChecklist} className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-brand-navy/25 px-4 text-sm font-semibold text-brand-navy hover:bg-brand-cream-50 print:hidden">
          <Printer size={16} aria-hidden="true" /> Print or save as PDF
        </button>}
      </div>
      <p className="mt-2 text-sm text-slate-700">Use this to prepare for your visit. Ask the branch which documents apply to your enquiry.</p>
      <ul className="mt-4 space-y-2">
        {items.map(item => <li key={item}>
          <label className="flex items-start gap-3 py-1.5 text-slate-700">
            <input type="checkbox" disabled={preview} className="mt-1 size-4 shrink-0 accent-brand-navy" />
            <span>{item}</span>
          </label>
        </li>)}
      </ul>
    </section>
  );
}
