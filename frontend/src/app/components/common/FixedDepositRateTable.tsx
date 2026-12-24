import type { DepositRate } from '../../../services/interestRateService';
import { serif } from './PageHero';

export function FixedDepositRateTable({ rates, lastUpdated }: { rates: DepositRate[]; lastUpdated?: string }) {
  if (!rates.length) {
    return <p className="rounded-sm border border-brand-navy/10 bg-white px-6 py-8 text-slate-700" role="status">Fixed deposit rates are currently unavailable.</p>;
  }

  return (
    <div className="relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
      <div className="px-6 md:px-8 pt-8 pb-6">
        <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy`}>Fixed Deposit Rates</h3>
        {lastUpdated && <p className="text-sm text-slate-700 mt-1.5">Effective from <time>{lastUpdated}</time></p>}
      </div>

      <p className="px-6 pb-2 text-sm text-slate-600 md:hidden print:hidden" aria-hidden="true">Swipe sideways to see all columns →</p>
      <div className="overflow-auto max-h-[75vh] print:max-h-none print:overflow-visible" tabIndex={0} role="region" aria-label="Fixed deposit rates table">
        <table className="w-full text-left">
          <caption className="sr-only">Fixed deposit interest rates{lastUpdated && `, effective from ${lastUpdated}`}</caption>
          <thead className="sticky top-0 z-10">
            <tr className="bg-brand-navy text-brand-gold-light uppercase text-sm font-semibold tracking-[0.12em]">
              <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom">Maturity Period</th>
              <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom text-right">General Public (p.a.)</th>
              <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom text-right">Senior Citizens (p.a.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-navy/10">
            {rates.map((row, idx) => (
              <tr key={idx} className={`transition-colors hover:bg-brand-gold/[0.08] ${row.highlight ? 'bg-brand-gold/15' : ''}`}>
                <th scope="row" className="px-3 md:px-8 py-4 text-sm md:text-base font-medium text-brand-navy">
                  {row.period}
                  {row.highlight && (
                    <span className="ml-2 md:ml-3 inline-block align-middle whitespace-nowrap text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy bg-brand-gold rounded-full px-2 py-0.5">Best Rate</span>
                  )}
                </th>
                <td className={`${serif} px-3 md:px-8 py-4 text-lg md:text-xl font-medium text-brand-navy tabular-nums text-right`}>{row.general}</td>
                <td className={`${serif} px-3 md:px-8 py-4 text-lg md:text-xl font-medium text-brand-gold-deep tabular-nums text-right`}>{row.senior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
