import React, { useState, useEffect } from 'react';
import { Calculator, Landmark, Calendar, Percent, Info } from 'lucide-react';

export default function LoanCalculator() {
  // States for inputs
  const [loanAmount, setLoanAmount] = useState(500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenure, setLoanTenure] = useState(5);
  const [tenureType, setTenureType] = useState<'years' | 'months'>('years');

  // States for results
  const [monthlyEMI, setMonthlyEMI] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  // EMI Calculation Logic
  useEffect(() => {
    const principal = loanAmount;
    const monthlyRate = interestRate / 12 / 100;
    const numberOfMonths = tenureType === 'years' ? loanTenure * 12 : loanTenure;

    if (loanAmount > 0 && interestRate > 0 && loanTenure > 0) {
      // EMI Formula: [P x R x (1+R)^N]/[(1+R)^N-1]
      const emi = 
        (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfMonths)) / 
        (Math.pow(1 + monthlyRate, numberOfMonths) - 1);
      
      const totalPayable = emi * numberOfMonths;
      
      setMonthlyEMI(Math.round(emi));
      setTotalPayment(Math.round(totalPayable));
      setTotalInterest(Math.round(totalPayable - principal));
    }
  }, [loanAmount, interestRate, loanTenure, tenureType]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0A2342] mb-2 flex items-center justify-center gap-3">
            <Landmark className="text-blue-600 w-10 h-10" />
            Loan EMI Calculator
          </h1>
          <p className="text-slate-500 font-medium">Plan your finances with Gandhi Bank's smart calculator</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-2 space-y-8 bg-white p-8 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100">
            
            {/* Loan Amount */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-slate-700 font-bold flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-blue-500" /> Loan Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-bold">₹</span>
                  <input 
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="pl-8 pr-4 py-2 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800 w-40"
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
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>₹10K</span>
                <span>₹1 Cr</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-slate-700 font-bold flex items-center gap-2">
                  <Percent className="w-5 h-5 text-emerald-500" /> Interest Rate (p.a)
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="pr-8 pl-4 py-2 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800 w-24 text-right"
                  />
                  <span className="absolute right-3 top-2 text-slate-400 font-bold">%</span>
                </div>
              </div>
              <input 
                type="range"
                min="1"
                max="20"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>1%</span>
                <span>20%</span>
              </div>
            </div>

             {/* Tenure */}
             <div className="space-y-4">
               <div className="flex justify-between items-center">
                 <label className="text-slate-700 font-bold flex items-center gap-2">
                   <Calendar className="w-5 h-5 text-orange-500" /> Loan Tenure
                 </label>
                 <div className="flex bg-slate-100 p-1 rounded-xl">
                   <button
                     type="button"
                     onClick={() => {
                       if (tenureType === 'months') {
                         setTenureType('years');
                         setLoanTenure(Math.round(loanTenure / 12) || 1);
                       }
                     }}
                     className={`px-4 py-1 rounded-lg text-sm font-bold transition-all ${
                       tenureType === 'years'
                         ? 'bg-white shadow-sm text-blue-600'
                         : 'text-slate-400 hover:text-slate-600'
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
                     className={`px-4 py-1 rounded-lg text-sm font-bold transition-all ${
                       tenureType === 'months'
                         ? 'bg-white shadow-sm text-blue-600'
                         : 'text-slate-400 hover:text-slate-600'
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
                   className="flex-grow h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                 />
                 <span className="text-xl font-black text-slate-800 w-24 text-right">
                   {loanTenure}{' '}
                   <small className="text-[10px] uppercase text-slate-400">
                     {tenureType === 'years' ? 'Yrs' : 'Mos'}
                   </small>
                 </span>
               </div>
             </div>

             {/* Apply Button & Footnote */}
             <div className="pt-8 border-t border-slate-100 flex flex-col items-center sm:items-start gap-3 mt-6">
                <button className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 w-full sm:w-auto text-center">
                  Apply For This Loan
                </button>
                <p className="text-slate-400 text-xs">*This is an estimate. Actual values may vary based on bank policies.</p>
              </div>

           </div>

          {/* Right Column: Results Summary */}
          <div className="space-y-6">
            
            {/* EMI Result Card */}
            <div className="bg-[#0A2342] rounded-3xl p-8 text-white shadow-2xl shadow-blue-200 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
               <p className="text-blue-400 font-bold text-sm uppercase tracking-widest mb-2">Your Monthly EMI</p>
               <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-1">{formatCurrency(monthlyEMI)}</h2>
               <p className="text-slate-400 text-xs">Calculated based on decreasing balance</p>
            </div>

            {/* Stats List */}
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200 border border-slate-100 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase mb-1">Principal Amount</p>
                  <p className="text-lg font-black text-slate-800">{formatCurrency(loanAmount)}</p>
                </div>
                <div className="w-2 h-10 bg-blue-500 rounded-full"></div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase mb-1">Total Interest</p>
                  <p className="text-lg font-black text-slate-800">{formatCurrency(totalInterest)}</p>
                </div>
                <div className="w-2 h-10 bg-emerald-500 rounded-full"></div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase mb-1 text-blue-600">Total Payment</p>
                  <p className="text-2xl font-black text-[#0A2342]">{formatCurrency(totalPayment)}</p>
                </div>
              </div>
            </div>

            {/* Quick Tip */}
            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 flex gap-4">
              <div className="bg-white p-2 rounded-lg h-fit">
                <Info className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-sm text-blue-800 font-medium leading-relaxed">
                Interest rates may vary based on your credit score. Check our <span className="underline font-bold cursor-pointer">Interest Rates</span> page for current updates.
              </p>
            </div>

          </div>

        </div>

        {/* Bottom spacing */}
        <div className="h-8"></div>
      </div>
    </div>
  );
}