import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { DocumentChecklist } from './DocumentChecklist';
import { ProductEnquiryForm } from './ProductEnquiryForm';
import { serif } from './PageHero';
import { calculateMonthlyRepayment, singleAnnualRate } from '../../pages/loans/loanRepayment';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const estimateInput = 'min-h-11 w-full rounded-sm border border-brand-navy/20 bg-white px-3 py-2 text-brand-navy';

function LoanEstimate({ annualRate, alternativeRepayment, preview }: { annualRate?: string; alternativeRepayment?: string; preview: boolean }) {
  const id = useId();
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState('');
  const [enteredRate, setEnteredRate] = useState<string>();
  const rate = enteredRate ?? singleAnnualRate(annualRate);
  const estimate = rate.trim() && Number.isSafeInteger(Number(amount)) ? calculateMonthlyRepayment(Number(amount), Number(rate), Number(months)) : null;

  return (
    <section id="loan-emi" aria-labelledby={`${id}-estimate`} className="scroll-mt-32 rounded-sm border border-brand-navy/15 bg-white p-5 md:p-8 print:hidden">
      <h2 id={`${id}-estimate`} className={`${serif} text-2xl text-brand-navy`}>EMI estimate</h2>
      {alternativeRepayment ? <p className="mt-3 text-slate-700">{alternativeRepayment} <Link className="underline" to="/loans/loan-calculator">Use the general EMI calculator</Link> for a fixed monthly repayment example.</p> : <>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold text-brand-navy">Loan amount (₹)
            <input type="number" inputMode="numeric" min="1" max={Number.MAX_SAFE_INTEGER} step="1" disabled={preview} value={amount} onChange={event => setAmount(event.target.value)} className={estimateInput} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-brand-navy">Annual rate (%)
            <input type="number" inputMode="decimal" min="0" step="any" disabled={preview} placeholder="Enter quoted rate" value={rate} onChange={event => setEnteredRate(event.target.value)} className={estimateInput} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-brand-navy">Tenure (months)
            <input type="number" inputMode="numeric" min="1" step="1" disabled={preview} value={months} onChange={event => setMonths(event.target.value)} className={estimateInput} />
          </label>
        </div>
        <p className="mt-4 text-slate-700" aria-live="polite">{estimate ? <strong className="text-xl text-brand-navy">{currency.format(estimate.monthly)} per month</strong> : 'Enter an amount, annual rate and tenure to estimate the monthly payment.'}</p>
        <p className="mt-2 text-sm text-slate-600">Illustrative estimate for equal monthly repayments. Fees and taxes are excluded.</p>
      </>}
    </section>
  );
}

export function LoanApplicationSections({ product, annualRate, eligibility = [], documents = [], alternativeRepayment, preview = false }: {
  product: string;
  annualRate?: string;
  eligibility?: readonly string[];
  documents?: readonly string[];
  alternativeRepayment?: string;
  preview?: boolean;
}) {
  const criteria = eligibility.map(item => item.trim()).filter(Boolean);
  const sectionLinks = [
    { id: 'loan-eligibility', label: 'Eligibility' },
    { id: 'loan-documents', label: 'Documents' },
    { id: 'loan-emi', label: 'EMI estimate' },
    { id: 'product-enquiry', label: 'Apply' },
  ];
  const links = <ul className="flex flex-wrap gap-2">
    {sectionLinks.map(section => <li key={section.id}>
      <a href={`#${section.id}`} className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold text-brand-navy underline decoration-brand-gold underline-offset-4 hover:bg-brand-cream-50">{section.label}</a>
    </li>)}
  </ul>;
  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 md:gap-7 md:px-8 md:py-14">
      {!preview && <nav aria-label="On this page" className="rounded-sm border border-brand-navy/15 bg-white px-3 py-1 print:hidden">
        <details className="sm:hidden">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-brand-navy">On this page</summary>
          {links}
        </details>
        <div className="hidden flex-wrap items-center gap-x-2 sm:flex">
          <span className="px-2 text-sm font-medium text-slate-700">On this page</span>{links}
        </div>
      </nav>}
      <section id="loan-eligibility" className="scroll-mt-32 rounded-sm border border-brand-navy/15 bg-white p-5 md:p-8">
        <h2 className={`${serif} text-2xl text-brand-navy`}>Eligibility</h2>
        {criteria.length ? <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700 marker:text-brand-gold-dark">
          {criteria.map((item, index) => <li key={index}>{item}</li>)}
        </ul> : <p className="mt-3 text-slate-700">Ask the branch to confirm which eligibility requirements apply to this loan.</p>}
      </section>
      <DocumentChecklist product={product} documents={documents.filter(item => item.trim())} preview={preview} />
      <LoanEstimate annualRate={annualRate} alternativeRepayment={alternativeRepayment} preview={preview} />
      {preview ? <p className="rounded-sm border border-brand-navy/15 bg-brand-cream-50 p-5 font-semibold text-brand-navy">Apply with a short enquiry</p>
        : <ProductEnquiryForm product={product} amountLabel="Loan amount (₹)" />}
    </div>
  );
}
