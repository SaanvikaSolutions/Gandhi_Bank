import { useId, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { createProductEnquiry } from '../../../services/contactService';
import { usePublicBranchDirectory } from '../../hooks/usePublicBranches';
import { usePublicTelugu } from '../../hooks/usePublicTelugu';
import { serif } from './PageHero';

const inputClass = 'min-h-11 w-full rounded-sm border border-brand-navy/20 bg-white px-3 py-2 text-brand-navy';
type FieldName = 'name' | 'phone' | 'amount' | 'branch';

export function ProductEnquiryForm({ product, amountLabel = 'Amount (₹)' }: { product: string; amountLabel?: string }) {
  const id = useId();
  const { branches, retry } = usePublicBranchDirectory();
  const telugu = usePublicTelugu();
  // The EMI calculator passes the chosen amount in the address
  const presetAmount = useSearchParams()[0].get('amount') ?? undefined;
  const label = (english: string, translated: string) => telugu ? translated : english;
  const pending = useRef(false);
  const attempt = useRef<{ fields: string; id: string } | undefined>(undefined);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [confirmed, setConfirmed] = useState<{ phone: string; branch: string }>();

  function fieldError(field: FieldName) {
    return fieldErrors[field] && <span id={`${id}-${field}-error`} className="text-sm font-normal text-red-800">{fieldErrors[field]}</span>;
  }

  function fieldProps(field: FieldName) {
    return {
      name: field,
      'aria-invalid': fieldErrors[field] ? true : undefined,
      'aria-describedby': fieldErrors[field] ? `${id}-${field}-error` : undefined,
      className: `${inputClass} ${fieldErrors[field] ? 'border-red-700' : ''}`,
      onChange: () => setFieldErrors(previous => ({ ...previous, [field]: undefined })),
    };
  }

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
    const nextErrors: Partial<Record<FieldName, string>> = {};
    const branch = branches.find(record => record._id === enquiry.branchId);
    if (!enquiry.name) nextErrors.name = label('Enter your name.', 'మీ పేరు నమోదు చేయండి.');
    const digits = enquiry.phone.replace(/\D/g, '');
    if (!/^\+?[\d ()-]+$/.test(enquiry.phone) || digits.length < 10 || digits.length > 15) {
      nextErrors.phone = label('Enter a phone number with 10 to 15 digits.', '10 నుండి 15 అంకెల ఫోన్ నంబర్‌ను నమోదు చేయండి.');
    }
    if (!Number.isSafeInteger(enquiry.amount) || enquiry.amount < 1) {
      nextErrors.amount = label('Enter a whole amount of at least ₹1.', 'కనీసం ₹1 మొత్తాన్ని పూర్తి సంఖ్యలో నమోదు చేయండి.');
    }
    if (!branch) nextErrors.branch = label('Select your preferred branch.', 'మీకు అనుకూలమైన శాఖను ఎంచుకోండి.');
    setFieldErrors(nextErrors);
    setState('idle');
    const firstError = Object.keys(nextErrors)[0];
    if (firstError || !branch) {
      const form = event.currentTarget;
      requestAnimationFrame(() => (form.elements.namedItem(firstError) as HTMLElement | null)?.focus());
      return;
    }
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
      setConfirmed({ phone: enquiry.phone, branch: branch.name });
      setState('sent');
    } catch (cause) {
      const message = isAxiosError(cause) ? cause.response?.data?.message : undefined;
      setError(!telugu && typeof message === 'string' ? message : label('Your enquiry could not be sent. Please try again.', 'మీ అభ్యర్థనను పంపలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.'));
      setState('failed');
    } finally {
      pending.current = false;
    }
  }

  return (
    <section id="product-enquiry" lang={telugu ? 'te' : undefined} translate={telugu ? 'no' : undefined} aria-labelledby={`${id}-heading`} className={`scroll-mt-32 rounded-sm border border-brand-navy/15 bg-brand-cream-50 p-5 md:p-8 print:hidden ${telugu ? 'notranslate' : ''}`}>
      <h2 id={`${id}-heading`} className={`${serif} text-2xl text-brand-navy md:text-3xl`}>{label('Ask the bank to call you back', 'బ్యాంకు మీకు తిరిగి కాల్ చేయమని కోరండి')}</h2>
      <p className="mt-2 text-slate-700">{label('Selected product', 'ఎంచుకున్న ఉత్పత్తి')} <strong className="ml-1 text-brand-navy">{product}</strong></p>
      {state === 'sent' ? <div role="status" className="mt-5 rounded-sm border border-emerald-200 bg-white p-4 text-emerald-900">
        <p className="font-semibold">{label('Your enquiry was received.', 'మీ అభ్యర్థన అందింది.')}</p>
        <p className="mt-1">{label('The bank can contact you on the number you provided.', 'మీరు ఇచ్చిన నంబర్‌కు బ్యాంకు కాల్ చేయవచ్చు.')}</p>
        <p className="mt-2 text-sm">{confirmed?.branch} · <bdi>{confirmed?.phone}</bdi></p>
      </div> : (
        <form noValidate className="mt-5 grid gap-4" onSubmit={submit}>
          <fieldset disabled={state === 'sending'} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <label className="grid content-start gap-1 font-medium text-brand-navy">{label('Name', 'పేరు')}
              <input {...fieldProps('name')} autoComplete="name" required maxLength={100} />
              {fieldError('name')}
            </label>
            <label className="grid content-start gap-1 font-medium text-brand-navy">{label('Phone number', 'ఫోన్ నంబర్')}
              <input {...fieldProps('phone')} type="tel" autoComplete="tel" required maxLength={30} />
              {fieldError('phone')}
            </label>
            <label className="grid content-start gap-1 font-medium text-brand-navy">{label(amountLabel, 'మొత్తం (₹)')}
              <input {...fieldProps('amount')} defaultValue={presetAmount} type="number" inputMode="numeric" min="1" max={Number.MAX_SAFE_INTEGER} step="1" required />
              {fieldError('amount')}
            </label>
            <label className="grid content-start gap-1 font-medium text-brand-navy">{label('Preferred branch', 'మీకు అనుకూలమైన శాఖ')}
              <select {...fieldProps('branch')} defaultValue="" required disabled={!branches?.length}>
                <option value="" disabled>{branches === undefined ? label('Loading branches…', 'శాఖల వివరాలు లోడ్ అవుతున్నాయి…') : label('Select a branch', 'శాఖను ఎంచుకోండి')}</option>
                {branches?.map(branch => <option key={branch._id} value={branch._id}>{branch.name}{branch.city ? ` · ${branch.city}` : ''}</option>)}
              </select>
              {fieldError('branch')}
            </label>
          </fieldset>
          {branches === null && <p role="status" className="text-sm text-slate-700">{label('Branch details could not be loaded.', 'శాఖల వివరాలను లోడ్ చేయలేకపోయాము.')} <button type="button" onClick={retry} className="underline">{label('Try again', 'మళ్లీ ప్రయత్నించండి')}</button></p>}
          {branches?.length === 0 && <p role="status" className="text-sm text-slate-700">{label('No branches are listed.', 'శాఖలు అందుబాటులో లేవు.')} <Link className="underline" to="/contact">{label('Contact the bank', 'బ్యాంకును సంప్రదించండి')}</Link>.</p>}
          {state === 'failed' && <p role="alert" className="text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={state === 'sending' || !branches?.length} className="min-h-11 justify-self-start rounded-sm bg-brand-navy px-5 py-2.5 font-semibold text-white hover:bg-brand-navy-hover disabled:opacity-50">
            {state === 'sending' ? label('Sending…', 'పంపుతున్నాము…') : label('Send enquiry', 'అభ్యర్థన పంపండి')}
          </button>
        </form>
      )}
    </section>
  );
}
