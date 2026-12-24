import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Clock, 
  Info, 
  ArrowRight, 
  PiggyBank, 
  CreditCard, 
  BadgePercent,
  CalendarCheck,
  Printer
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero, serif } from '../../components/common/PageHero';
import interestRatesHero from '../../../assets/hero-banner-bg.jpg';
import { getInterestRates, InterestRatesData } from '../../../services/interestRateService';
import { defaultInterestRates, formatRateDate } from '../../data/defaultInterestRates';

export default function InterestRates() {
  const [activeTab, setActiveTab] = useState('deposits');
  const [loading, setLoading] = useState(true);
  const [ratesData, setRatesData] = useState<InterestRatesData | null>(null);

  useEffect(() => {
    getInterestRates()
      .then((res) => {
        if (res.data.success) {
          setRatesData(res.data.data);
        }
      })
      .catch((err) => {
        console.error("Error fetching interest rates:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const lastUpdated = formatRateDate(ratesData?.lastUpdated || defaultInterestRates.lastUpdated);
  const savingsRate = ratesData?.savingsRate || defaultInterestRates.savingsRate;
  const savingsDescription = ratesData?.savingsDescription || defaultInterestRates.savingsDescription;
  const depositRates = ratesData?.depositRates?.length ? ratesData.depositRates : defaultInterestRates.depositRates;
  const loanRates = ratesData?.loanRates?.length ? ratesData.loanRates : defaultInterestRates.loanRates;
  const terms = ratesData?.terms?.length ? ratesData.terms : defaultInterestRates.terms;

  const effectiveNote = (
    <p className="flex items-center gap-2 text-sm text-slate-700 mt-1.5">
      <CalendarCheck strokeWidth={1.6} className="w-4 h-4 text-brand-gold-dark" aria-hidden="true" />
      Effective from <time className="font-semibold text-brand-navy">{lastUpdated}</time>
    </p>
  );

  const tabClass = (tab: string) =>
    `flex items-center gap-2.5 px-5 md:px-8 py-3 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
      activeTab === tab ? 'bg-brand-navy text-white' : 'text-slate-500 hover:text-brand-navy'
    }`;

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Header */}
      <PageHero
        image={interestRatesHero}
        eyebrow="Rate Charts"
        title="Interest Rates"
        description="We offer competitive interest rates on all our deposit and loan products. Grow your wealth and fund your dreams with Gandhi Bank."
        parent={{ label: 'Services', path: '/services' }}
        aside={
          <div className="inline-block bg-white/10 backdrop-blur-md px-6 py-5 rounded-sm border border-white/15">
            <div className="flex items-center gap-2 text-brand-gold-light mb-2">
              <Clock strokeWidth={1.6} className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase tracking-[0.2em]">Effective From</span>
            </div>
            {loading ? (
              <div className="h-8 w-28 bg-white/20 animate-pulse rounded-sm"></div>
            ) : (
              <p className={`${serif} text-2xl font-medium text-white`}>{lastUpdated}</p>
            )}
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 print:hidden">
        <div className="bg-white p-1.5 rounded-sm inline-flex gap-1 border border-brand-navy/10" role="tablist" aria-label="Rate charts">
          <button
            role="tab"
            id="rates-tab-deposits"
            aria-controls="rates-panel"
            aria-selected={activeTab === 'deposits'}
            onClick={() => setActiveTab('deposits')}
            className={tabClass('deposits')}
          >
            <PiggyBank strokeWidth={1.6} className="w-4 h-4" /> Deposits
          </button>
          <button
            role="tab"
            id="rates-tab-loans"
            aria-controls="rates-panel"
            aria-selected={activeTab === 'loans'}
            onClick={() => setActiveTab('loans')}
            className={tabClass('loans')}
          >
            <CreditCard strokeWidth={1.6} className="w-4 h-4" /> Loans & Advances
          </button>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-brand-navy/20 bg-white px-5 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-gold hover:bg-brand-gold/10"
        >
          <Printer strokeWidth={1.6} className="w-4 h-4" aria-hidden="true" />
          Print or save as PDF
        </button>
        </div>

        <h2 className="hidden print:block text-2xl font-semibold text-brand-navy mb-4">
          {activeTab === 'deposits' ? 'Deposit interest rates' : 'Loan interest rates'} (effective from {lastUpdated})
        </h2>

        {loading ? (
          <div className="space-y-6" role="status" aria-label="Loading rate charts">
            <div className="h-36 rounded-sm bg-brand-navy/10 animate-pulse motion-reduce:animate-none" />
            <div className="rounded-sm border border-brand-navy/10 bg-white p-6 md:p-8 space-y-4">
              <div className="h-7 w-64 max-w-full rounded-sm bg-slate-200 animate-pulse motion-reduce:animate-none" />
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-10 rounded-sm bg-slate-100 animate-pulse motion-reduce:animate-none" />
              ))}
            </div>
            <span className="sr-only">Loading rate charts</span>
          </div>
        ) : activeTab === 'deposits' ? (
          <div id="rates-panel" role="tabpanel" aria-labelledby="rates-tab-deposits" className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
            {/* Savings Rate Card */}
            <div className="relative bg-brand-navy rounded-sm px-7 py-9 md:px-12 md:py-11 text-white flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden">
              <div className="absolute -top-40 -right-32 w-[30rem] h-[30rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
              <div className="absolute inset-3 border border-brand-gold/30 rounded-sm pointer-events-none" />
              <div className="relative text-center md:text-left">
                <h3 className={`${serif} text-2xl md:text-3xl font-medium mb-2`}>Savings Account Interest</h3>
                <p className="text-slate-300">{savingsDescription}</p>
              </div>
              <div className="relative text-center">
                <span className={`${serif} text-5xl md:text-6xl font-medium text-brand-gold tabular-nums`}>{savingsRate}</span>
                <span className="ml-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">Per Annum</span>
              </div>
            </div>

            {/* FD Table Card */}
            <div className="relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <div className="px-6 md:px-8 pt-8 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy`}>Fixed Deposit Rates</h3>
                  <p className="text-slate-600 text-sm mt-1.5">*Rates applicable for deposits below ₹2 Crore</p>
                  {effectiveNote}
                </div>
                <div className="flex items-center gap-2 bg-brand-gold/15 text-brand-navy px-4 py-2 rounded-sm border border-brand-gold/40">
                  <CalendarCheck strokeWidth={1.6} className="w-4 h-4 text-brand-gold-dark" />
                  <span className="text-sm font-semibold">Special Senior Citizen Bonus: +0.50%</span>
                </div>
              </div>

              <p className="px-6 pb-2 text-sm text-slate-600 md:hidden print:hidden" aria-hidden="true">Swipe sideways to see all columns →</p>
              <div className="overflow-auto max-h-[75vh] print:max-h-none print:overflow-visible" tabIndex={0} role="region" aria-label="Fixed deposit rates table">
                <table className="w-full text-left">
                  <caption className="sr-only">Fixed deposit interest rates, effective from {lastUpdated}</caption>
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-brand-navy text-brand-gold-light uppercase text-sm font-semibold tracking-[0.12em]">
                      <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom">Maturity Period</th>
                      <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom text-right">General Public (p.a.)</th>
                      <th scope="col" className="px-3 md:px-8 py-4 font-semibold align-bottom text-right">Senior Citizens (p.a.)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-navy/10">
                    {depositRates.map((row, idx) => (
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
          </div>
        ) : (
          <div id="rates-panel" role="tabpanel" aria-labelledby="rates-tab-loans" className="animate-in fade-in duration-500">
          <div className="mb-6">{effectiveNote}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 print:grid-cols-2">
            {loanRates.map((loan, idx) => (
              <div key={idx} className="group relative bg-white p-7 md:p-9 rounded-sm border border-brand-navy/10 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]">
                <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                <div className="flex justify-between items-start gap-4 mb-7">
                  <div>
                    <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy`}>{loan.type}</h3>
                    <p className="text-sm font-semibold text-brand-gold-dark uppercase tracking-[0.2em] mt-2">ROI (Fixed/Floating)</p>
                  </div>
                  <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                    <TrendingUp strokeWidth={1.5} className="w-5 h-5 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                  </div>
                </div>
                <div className="flex flex-wrap justify-between items-end gap-4">
                  <div>
                    <p className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mb-1.5 tabular-nums`}>{loan.rate}</p>
                    <p className="text-sm text-slate-600">Processing Fee: {loan.fee}</p>
                  </div>
                  <Link to="/loans/loan-calculator" className="print:hidden group/link flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy hover:text-brand-gold-dark transition-colors">
                    Calc EMI <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          </div>
        )}

        {/* Footer info/Disclosure */}
        {!loading && (
          <div className="mt-10 md:mt-12 flex gap-4 md:gap-5 border-l-2 border-brand-gold bg-brand-gold/10 px-6 py-6 md:px-8 md:py-7 rounded-r-sm">
            <Info strokeWidth={1.4} className="w-6 h-6 text-brand-gold-dark flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 leading-relaxed">
              <p className={`${serif} text-xl font-medium text-brand-navy mb-3`}>Terms & Conditions Apply:</p>
              <ul className="list-disc pl-5 space-y-2 marker:text-brand-gold">
                {terms.map((term, idx) => (
                  <li key={idx}>{term}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
