import { useId, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import { createProductEnquiry } from '../../../services/contactService';
import { usePublicBranches } from '../../hooks/usePublicBranches';
import { serif } from './PageHero';

const inputClass = 'min-h-11 w-full rounded-sm border border-brand-navy/20 bg-white px-3 py-2 text-brand-navy';

export function ProductEnquiryForm({ product, amountLabel = 'Amount (₹)' }: { product: string; amountLabel?: string }) {
  const id = useId();
  const branches = usePublicBranches();
  const pending = useRef(false);
  const attempt = useRef<{ fields: string; id: string } | undefined>(undefined);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || state === 'sent' || !branches?.length) return;
    const fields = new FormData(event.currentTarget);
    const enquiry = {
      product,
      name: String(fields.get('name') ?? '').trim(),
      phone: String(fields.get('phone') ?? '').trim(),
      amount: Number(fields.get('amount')),
      branchId: String(fields.get('branch') ?? ''),
    };
    const fieldValues = JSON.stringify(enquiry);
    if (attempt.current?.fields !== fieldValues) {
      const random = crypto.getRandomValues(new Uint8Array(12));
      attempt.current = { fields: fieldValues, id: Array.from(random, byte => byte.toString(16).padStart(2, '0')).join('') };
    }
    pending.current = true;
    setState('sending');
    try {
      const { data } = await createProductEnquiry({ ...enquiry, submissionId: attempt.current.id });
      if (!data.success) throw new Error('Enquiry submission failed');
      setState('sent');
    } catch (cause) {
      const message = isAxiosError(cause) ? cause.response?.data?.message : undefined;
      setError(typeof message === 'string' ? message : 'Your enquiry could not be sent. Please try again.');
      setState('failed');
    } finally {
      pending.current = false;
    }
  }

  return (
    <section id="product-enquiry" aria-labelledby={`${id}-heading`} className="scroll-mt-32 rounded-sm border border-brand-navy/15 bg-brand-cream-50 p-5 md:p-8 print:hidden">
      <h2 id={`${id}-heading`} className={`${serif} text-2xl text-brand-navy md:text-3xl`}>Apply with a short enquiry</h2>
      <p className="mt-2 text-slate-700">Ask the bank to call you back about <strong>{product}</strong>.</p>
      {state === 'sent' ? <p role="status" className="mt-5 rounded-sm border border-emerald-200 bg-white p-4 text-emerald-900">Your enquiry was received. The bank can contact you on the phone number you provided.</p> : (
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <fieldset disabled={state === 'sending'} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <label className="grid gap-1 font-medium text-brand-navy">Name
              <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
            </label>
            <label className="grid gap-1 font-medium text-brand-navy">Phone number
              <input name="phone" type="tel" autoComplete="tel" required maxLength={30} className={inputClass} />
            </label>
            <label className="grid gap-1 font-medium text-brand-navy">{amountLabel}
              <input name="amount" type="number" inputMode="numeric" min="1" max={Number.MAX_SAFE_INTEGER} step="1" required className={inputClass} />
            </label>
            <label className="grid gap-1 font-medium text-brand-navy">Preferred branch
              <select name="branch" defaultValue="" required disabled={!branches?.length} className={inputClass}>
                <option value="" disabled>{branches === undefined ? 'Loading branches…' : 'Select a branch'}</option>
                {branches?.map(branch => <option key={branch._id} value={branch._id}>{branch.name}{branch.city ? ` · ${branch.city}` : ''}</option>)}
              </select>
            </label>
          </fieldset>
          {branches !== undefined && !branches?.length && <p role="status" className="text-sm text-slate-700">Branch selection is unavailable. Please <Link className="underline" to="/contact">contact the bank</Link> for help.</p>}
          {state === 'failed' && <p role="alert" className="text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={state === 'sending' || !branches?.length} className="min-h-11 justify-self-start rounded-sm bg-brand-navy px-5 py-2.5 font-semibold text-white hover:bg-brand-navy-hover disabled:opacity-50">
            {state === 'sending' ? 'Sending…' : 'Send enquiry'}
          </button>
        </form>
      )}
    </section>
  );
}
