import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Clock, 
  Info, 
  ArrowRight, 
  PiggyBank, 
  CreditCard, 
  BadgePercent,
  CalendarCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero, serif } from '../../components/common/PageHero';
import { DocumentVerification } from '../../components/common/DocumentVerification';
import interestRatesHero from '../../../assets/hero-banner-bg.jpg';
import { getInterestRates, InterestRatesData } from '../../../services/interestRateService';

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

  const defaultLastUpdated = "May 15, 2026";
  const defaultSavingsRate = "3.00%";
  const defaultSavingsDescription = "Daily balance basis, credited quarterly";
  const defaultDepositRates = [
    { period: "7 days to 45 days", general: "3.50%", senior: "4.00%", highlight: false },
    { period: "46 days to 179 days", general: "4.50%", senior: "5.00%", highlight: false },
    { period: "180 days to 210 days", general: "5.25%", senior: "5.75%", highlight: false },
    { period: "211 days to less than 1 year", general: "6.00%", senior: "6.50%", highlight: false },
    { period: "1 year to 2 years", general: "7.10%", senior: "7.60%", highlight: true },
    { period: "Above 2 years to 3 years", general: "7.00%", senior: "7.50%", highlight: false },
    { period: "Above 3 years to 5 years", general: "6.75%", senior: "7.25%", highlight: false },
    { period: "5 years to 10 years", general: "6.50%", senior: "7.00%", highlight: false },
  ];

  const defaultLoanRates = [
    { type: "Home Loan", rate: "8.40% onwards", fee: "0.50% of loan amt" },
    { type: "Personal Loan", rate: "10.50% - 15.00%", fee: "Up to 2%" },
    { type: "Vehicle Loan", rate: "8.75% onwards", fee: "Flat ₹1,500" },
    { type: "Education Loan", rate: "9.20% onwards", fee: "Nil" },
    { type: "Gold Loan", rate: "9.00% onwards", fee: "Flat ₹500" },
    { type: "Business Loan", rate: "12.00% onwards", fee: "2% of loan amt" },
  ];

  const defaultTerms = [
    "Interest rates are subject to change without prior notice.",
    "Premature withdrawal of Fixed Deposits will attract a penalty as per bank policy.",
    "TDS will be applicable as per Income Tax rules.",
    "Senior citizen rates are applicable only to domestic residents above the age of 60."
  ];

  const lastUpdated = ratesData?.lastUpdated || defaultLastUpdated;
  const savingsRate = ratesData?.savingsRate || defaultSavingsRate;
  const savingsDescription = ratesData?.savingsDescription || defaultSavingsDescription;
  const depositRates = ratesData?.depositRates || defaultDepositRates;
  const loanRates = ratesData?.loanRates || defaultLoanRates;
  const terms = ratesData?.terms || defaultTerms;

  const tabClass = (tab: string) =>
    `flex items-center gap-2.5 px-5 md:px-8 py-3 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
      activeTab === tab ? 'bg-[#0A2342] text-white' : 'text-slate-500 hover:text-[#0A2342]'
    }`;

  return (
    <div className="min-h-screen selection:bg-[#C9A24B]/30 selection:text-[#0A2342]">
      {/* Hero Header */}
      <PageHero
        image={interestRatesHero}
        eyebrow="Rate Charts"
        title="Interest Rates"
        description="We offer competitive interest rates on all our deposit and loan products. Grow your wealth and fund your dreams with Gandhi Bank."
        parent={{ label: 'Services', path: '/services' }}
        aside={
          <div className="inline-block bg-white/10 backdrop-blur-md px-6 py-5 rounded-sm border border-white/15">
            <div className="flex items-center gap-2 text-[#E2C582] mb-2">
              <Clock strokeWidth={1.6} className="w-4 h-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Last Updated</span>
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
        <div className="bg-white p-1.5 rounded-sm inline-flex gap-1 mb-10 border border-[#0A2342]/10" role="tablist" aria-label="Rate charts">
          <button
            role="tab"
            aria-selected={activeTab === 'deposits'}
            onClick={() => setActiveTab('deposits')}
            className={tabClass('deposits')}
          >
            <PiggyBank strokeWidth={1.6} className="w-4 h-4" /> Deposits
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'loans'}
            onClick={() => setActiveTab('loans')}
            className={tabClass('loans')}
          >
            <CreditCard strokeWidth={1.6} className="w-4 h-4" /> Loans & Advances
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-2 border-[#C9A24B] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium">Loading rate charts...</p>
          </div>
        ) : activeTab === 'deposits' ? (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
            {/* Savings Rate Card */}
            <div className="relative bg-[#0A2342] rounded-sm px-7 py-9 md:px-12 md:py-11 text-white flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden">
              <div className="absolute -top-40 -right-32 w-[30rem] h-[30rem] rounded-full bg-[#C9A24B]/10 blur-3xl pointer-events-none" />
              <div className="absolute inset-3 border border-[#C9A24B]/30 rounded-sm pointer-events-none" />
              <div className="relative text-center md:text-left">
                <h3 className={`${serif} text-2xl md:text-3xl font-medium mb-2`}>Savings Account Interest</h3>
                <p className="text-slate-300">{savingsDescription}</p>
              </div>
              <div className="relative text-center">
                <span className={`${serif} text-5xl md:text-6xl font-medium text-[#C9A24B] tabular-nums`}>{savingsRate}</span>
                <span className="ml-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">Per Annum</span>
              </div>
            </div>

            {/* FD Table Card */}
            <div className="relative bg-white rounded-sm border border-[#0A2342]/10 overflow-hidden shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C9A24B] via-[#E8D29C] to-[#C9A24B]" />
              <div className="px-6 md:px-8 pt-8 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className={`${serif} text-2xl md:text-3xl font-medium text-[#0A2342]`}>Fixed Deposit Rates</h3>
                  <p className="text-slate-500 text-sm mt-1.5">*Rates applicable for deposits below ₹2 Crore</p>
                </div>
                <div className="flex items-center gap-2 bg-[#C9A24B]/15 text-[#0A2342] px-4 py-2 rounded-sm border border-[#C9A24B]/40">
                  <CalendarCheck strokeWidth={1.6} className="w-4 h-4 text-[#A07C2C]" />
                  <span className="text-sm font-semibold">Special Senior Citizen Bonus: +0.50%</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#0A2342] text-[#E2C582] uppercase text-[11px] font-semibold tracking-[0.18em]">
                      <th className="px-3 md:px-8 py-4 font-semibold align-bottom">Maturity Period</th>
                      <th className="px-3 md:px-8 py-4 font-semibold align-bottom">General Public (p.a)</th>
                      <th className="px-3 md:px-8 py-4 font-semibold align-bottom">Senior Citizens (p.a)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0A2342]/10">
                    {depositRates.map((row, idx) => (
                      <tr key={idx} className={`transition-colors hover:bg-[#C9A24B]/[0.08] ${row.highlight ? 'bg-[#C9A24B]/15' : ''}`}>
                        <td className="px-3 md:px-8 py-4 text-sm md:text-base font-medium text-[#0A2342]">
                          {row.period}
                          {row.highlight && (
                            <span className="ml-2 md:ml-3 inline-block align-middle whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] text-[#0A2342] bg-[#C9A24B] rounded-full px-2 py-0.5">Best Rate</span>
                          )}
                        </td>
                        <td className={`${serif} px-3 md:px-8 py-4 text-lg md:text-xl font-medium text-[#0A2342] tabular-nums`}>{row.general}</td>
                        <td className={`${serif} px-3 md:px-8 py-4 text-lg md:text-xl font-medium text-[#A07C2C] tabular-nums`}>{row.senior}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 animate-in fade-in duration-500">
            {loanRates.map((loan, idx) => (
              <div key={idx} className="group relative bg-white p-7 md:p-9 rounded-sm border border-[#0A2342]/10 overflow-hidden transition-all duration-300 hover:border-[#C9A24B]/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]">
                <span className="absolute left-0 top-0 h-[2px] w-0 bg-[#C9A24B] transition-all duration-500 group-hover:w-full" />
                <div className="flex justify-between items-start gap-4 mb-7">
                  <div>
                    <h3 className={`${serif} text-2xl md:text-3xl font-medium text-[#0A2342]`}>{loan.type}</h3>
                    <p className="text-[11px] font-semibold text-[#A07C2C] uppercase tracking-[0.2em] mt-2">ROI (Fixed/Floating)</p>
                  </div>
                  <div className="w-12 h-12 flex-shrink-0 rounded-full border border-[#C9A24B]/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-[#0A2342] group-hover:border-[#0A2342]">
                    <TrendingUp strokeWidth={1.5} className="w-5 h-5 text-[#A07C2C] transition-colors duration-300 group-hover:text-[#C9A24B]" />
                  </div>
                </div>
                <div className="flex flex-wrap justify-between items-end gap-4">
                  <div>
                    <p className={`${serif} text-3xl md:text-4xl font-medium text-[#0A2342] mb-1.5 tabular-nums`}>{loan.rate}</p>
                    <p className="text-sm text-slate-500">Processing Fee: {loan.fee}</p>
                  </div>
                  <Link to="/loans/loan-calculator" className="group/link flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A2342] hover:text-[#A07C2C] transition-colors">
                    Calc EMI <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer info/Disclosure */}
        {!loading && (
          <div className="mt-10 md:mt-12 flex gap-4 md:gap-5 border-l-2 border-[#C9A24B] bg-[#C9A24B]/10 px-6 py-6 md:px-8 md:py-7 rounded-r-sm">
            <Info strokeWidth={1.4} className="w-6 h-6 text-[#A07C2C] flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 leading-relaxed">
              <p className={`${serif} text-xl font-medium text-[#0A2342] mb-3`}>Terms & Conditions Apply:</p>
              <ul className="list-disc pl-5 space-y-2 marker:text-[#C9A24B]">
                {terms.map((term, idx) => (
                  <li key={idx}>{term}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>
      <DocumentVerification
        category="interest-rates"
        title="Verify published rate sheets"
        description="Check an approved PDF against its publication record. Refer to the sheet for its effective dates."
      />
    </div>
  );
}
