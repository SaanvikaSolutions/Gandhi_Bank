import React, { useState } from 'react';
import { Link } from 'react-router';
import { Calculator, Calendar, Percent, Info } from 'lucide-react';
import { PageHero, serif } from '../../../components/common/PageHero';
import headerBanner from '../../../../assets/headerbanner.jpg';
import { calculateMonthlyRepayment } from '../loanRepayment';
import { loanDirectory } from '../loanDirectory';

export default function LoanCalculator() {
  // States for inputs
  const [loanAmount, setLoanAmount] = useState(500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenure, setLoanTenure] = useState(5);
  const [tenureType, setTenureType] = useState<'years' | 'months'>('years');
  const products = loanDirectory.flatMap((group) => group.loans.filter((loan) => loan.stats));
  const [productPath, setProductPath] = useState('/loans/home-loan');

  const repayment = calculateMonthlyRepayment(loanAmount, interestRate, tenureType === 'years' ? loanTenure * 12 : loanTenure);
  const monthlyEMI = Math.round(repayment?.monthly ?? 0);
  const totalInterest = Math.round(repayment?.interest ?? 0);
  const totalPayment = Math.round(repayment?.total ?? 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Share of the total repayment that is principal, for the breakdown bar
  const principalShare = totalPayment > 0 ? Math.min(100, Math.round((loanAmount / totalPayment) * 100)) : 100;

  const sliderClass = "w-full h-1.5 bg-brand-navy/10 rounded-full appearance-none cursor-pointer accent-brand-gold";
  const numberInputClass = "py-2 border border-brand-navy/15 rounded-sm bg-brand-cream-50 focus:border-brand-gold focus:bg-white outline-none font-semibold text-brand-navy tabular-nums transition-colors";
  const labelClass = "text-brand-navy font-semibold flex items-center gap-3";
  const iconRingClass = "w-9 h-9 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center";

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={headerBanner}
        eyebrow="Tools"
        title="Loan EMI Calculator"
        tagline="Plan your finances with Gandhi Bank's smart calculator"
        parent={{ label: 'Loans', path: '/loans' }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-start">

          {/* Left Column: Inputs */}
          <div className="relative lg:col-span-2 space-y-9 bg-white p-6 md:p-10 rounded-sm border border-brand-navy/10 shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />

            {/* Loan Amount */}
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <label htmlFor="loan-amount" className={labelClass}>
                  <span className={iconRingClass}><Calculator strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark" /></span>
                  Loan Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
                  <input
                    id="loan-amount"
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className={`pl-8 pr-3 w-40 ${numberInputClass}`}
                  />
                </div>
              </div>
              <input
                type="range"
                min="10000"
                max="10000000"
                step="10000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                aria-label="Loan amount"
                className={sliderClass}
              />
              <div className="flex justify-between text-sm font-semibold uppercase tracking-wider text-slate-400">
                <span>₹10K</span>
                <span>₹1 Cr</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <label htmlFor="interest-rate" className={labelClass}>
                  <span className={iconRingClass}><Percent strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark" /></span>
                  Interest Rate (p.a)
                </label>
                <div className="relative">
                  <input
                    id="interest-rate"
                    type="number"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className={`pr-8 pl-3 w-24 text-right ${numberInputClass}`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">%</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                aria-label="Interest rate"
                className={sliderClass}
              />
              <div className="flex justify-between text-sm font-semibold uppercase tracking-wider text-slate-400">
                <span>1%</span>
                <span>20%</span>
              </div>
            </div>

            {/* Tenure */}
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <span className={labelClass}>
                  <span className={iconRingClass}><Calendar strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark" /></span>
                  Loan Tenure
                </span>
                <div className="flex border border-brand-navy/15 p-1 rounded-sm">
                  <button
                    type="button"
                    onClick={() => {
                      if (tenureType === 'months') {
                        setTenureType('years');
                        setLoanTenure(Math.round(loanTenure / 12) || 1);
                      }
                    }}
                    aria-pressed={tenureType === 'years'}
                    className={`px-4 py-1.5 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] transition-colors ${
                      tenureType === 'years'
                        ? 'bg-brand-navy text-white'
                        : 'text-slate-500 hover:text-brand-navy'
                    }`}
                  >
                    Years
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tenureType === 'years') {
                        setTenureType('months');
                        setLoanTenure(loanTenure * 12);
                      }
                    }}
                    aria-pressed={tenureType === 'months'}
                    className={`px-4 py-1.5 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] transition-colors ${
                      tenureType === 'months'
                        ? 'bg-brand-navy text-white'
                        : 'text-slate-500 hover:text-brand-navy'
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <input
                  type="range"
                  min="1"
                  max={tenureType === 'years' ? 30 : 360}
                  step="1"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(Number(e.target.value))}
                  aria-label="Loan tenure"
                  className={`flex-grow ${sliderClass}`}
                />
                <span className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy w-24 text-right tabular-nums`}>
                  {loanTenure}{' '}
                  <small className="font-sans text-sm font-semibold uppercase tracking-wider text-slate-400">
                    {tenureType === 'years' ? 'Yrs' : 'Mos'}
                  </small>
                </span>
              </div>
            </div>

            {/* Apply Button & Footnote */}
            <div className="pt-8 border-t border-brand-navy/10 flex flex-col items-center sm:items-start gap-4">
              <label className="grid w-full gap-1.5 text-sm font-semibold text-brand-navy sm:max-w-sm">
                Which loan are you interested in?
                <select value={productPath} onChange={(e) => setProductPath(e.target.value)} className={`min-h-11 px-3 ${numberInputClass}`}>
                  {products.map((loan) => <option key={loan.path} value={loan.path}>{loan.title}</option>)}
                </select>
              </label>
              <Link
                to={`${productPath}?amount=${Math.max(0, Math.round(loanAmount))}#product-enquiry`}
                className="bg-brand-navy text-white px-10 py-4 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors w-full sm:w-auto text-center"
              >
                Send enquiry for this amount
              </Link>
              <p className="text-slate-500 text-sm">*This is an estimate. Actual values may vary based on bank policies.</p>
            </div>

          </div>

          {/* Right Column: Results Summary */}
          <div className="space-y-5 md:space-y-6 lg:sticky lg:top-28">

            {/* EMI Result Card */}
            <div className="relative bg-brand-navy rounded-sm p-7 md:p-9 text-white overflow-hidden" aria-live="polite">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute inset-3 border border-brand-gold/30 rounded-sm pointer-events-none" />
              <div className="relative">
                <p className="text-brand-gold-light font-semibold text-sm uppercase tracking-[0.12em] mb-3">Your Monthly EMI</p>
                <h2 className={`${serif} text-4xl md:text-5xl font-medium mb-3 tabular-nums`}>{formatCurrency(monthlyEMI)}</h2>
                <p className="text-slate-300 text-sm">Calculated based on decreasing balance</p>
              </div>
            </div>

            {/* Stats List */}
            <div className="bg-white rounded-sm p-7 md:p-9 border border-brand-navy/10 space-y-5">
              <div
                className="flex h-2 rounded-full overflow-hidden bg-brand-gold"
                role="img"
                aria-label={`Principal is ${principalShare}% of the total payment, interest is ${100 - principalShare}%`}
              >
                <div className="h-full bg-brand-navy transition-all duration-300" style={{ width: `${principalShare}%` }} />
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="flex items-center gap-2 text-slate-500 text-sm font-semibold uppercase tracking-[0.12em] mb-1">
                    <span className="w-2 h-2 rounded-full bg-brand-navy" /> Principal Amount
                  </p>
                  <p className="text-lg font-semibold text-brand-navy tabular-nums">{formatCurrency(loanAmount)}</p>
                </div>
                <span className="text-sm font-semibold text-slate-500 tabular-nums">{principalShare}%</span>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="flex items-center gap-2 text-slate-500 text-sm font-semibold uppercase tracking-[0.12em] mb-1">
                    <span className="w-2 h-2 rounded-full bg-brand-gold" /> Total Interest
                  </p>
                  <p className="text-lg font-semibold text-brand-navy tabular-nums">{formatCurrency(totalInterest)}</p>
                </div>
                <span className="text-sm font-semibold text-slate-500 tabular-nums">{100 - principalShare}%</span>
              </div>

              <div className="pt-5 border-t border-brand-navy/10">
                <p className="text-brand-gold-dark text-sm font-semibold uppercase tracking-[0.12em] mb-1">Total Payment</p>
                <p className={`${serif} text-3xl font-medium text-brand-navy tabular-nums`}>{formatCurrency(totalPayment)}</p>
              </div>
            </div>

            {/* Quick Tip */}
            <div className="flex gap-4 border-l-2 border-brand-gold bg-brand-gold/10 p-5 md:p-6 rounded-r-sm">
              <Info strokeWidth={1.5} className="w-5 h-5 text-brand-gold-dark flex-shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 leading-relaxed">
                Interest rates may vary based on your credit score. Check our <Link to="/deposits/interest-rates" className="underline underline-offset-2 font-semibold text-brand-navy hover:text-brand-gold-dark">Interest Rates</Link> page for current updates.
              </p>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
