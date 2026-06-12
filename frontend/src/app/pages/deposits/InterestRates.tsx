import React, { useState } from 'react';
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

export default function InterestRates() {
  const [activeTab, setActiveTab] = useState('deposits');

  const lastUpdated = "May 15, 2026";

  const depositRates = [
    { period: "7 days to 45 days", general: "3.50%", senior: "4.00%" },
    { period: "46 days to 179 days", general: "4.50%", senior: "5.00%" },
    { period: "180 days to 210 days", general: "5.25%", senior: "5.75%" },
    { period: "211 days to less than 1 year", general: "6.00%", senior: "6.50%" },
    { period: "1 year to 2 years", general: "7.10%", senior: "7.60%", highlight: true },
    { period: "Above 2 years to 3 years", general: "7.00%", senior: "7.50%" },
    { period: "Above 3 years to 5 years", general: "6.75%", senior: "7.25%" },
    { period: "5 years to 10 years", general: "6.50%", senior: "7.00%" },
  ];

  const loanRates = [
    { type: "Home Loan", rate: "8.40% onwards", fee: "0.50% of loan amt" },
    { type: "Personal Loan", rate: "10.50% - 15.00%", fee: "Up to 2%" },
    { type: "Vehicle Loan", rate: "8.75% onwards", fee: "Flat ₹1,500" },
    { type: "Education Loan", rate: "9.20% onwards", fee: "Nil" },
    { type: "Gold Loan", rate: "9.00% onwards", fee: "Flat ₹500" },
    { type: "Business Loan", rate: "12.00% onwards", fee: "2% of loan amt" },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Hero Header */}
      <div className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-2 text-blue-400 font-bold mb-4">
                <BadgePercent className="w-6 h-6" />
                <span className="tracking-widest uppercase text-sm">Rate Charts</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4">Interest Rates</h1>
              <p className="text-slate-400 max-w-xl leading-relaxed">
                We offer competitive interest rates on all our deposit and loan products. 
                Grow your wealth and fund your dreams with Gandhi Bank.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">Last Updated</span>
              </div>
              <p className="text-2xl font-black text-white">{lastUpdated}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8">
        {/* Tab Switcher */}
        <div className="bg-white p-2 rounded-2xl shadow-xl inline-flex gap-2 mb-10 border border-gray-100">
          <button 
            onClick={() => setActiveTab('deposits')}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'deposits' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <PiggyBank className="w-5 h-5" /> Deposits
          </button>
          <button 
            onClick={() => setActiveTab('loans')}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'loans' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <CreditCard className="w-5 h-5" /> Loans & Advances
          </button>
        </div>

        {activeTab === 'deposits' ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Savings Rate Card */}
            <div className="bg-[#0066cc] rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl shadow-blue-100">
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-bold mb-2">Savings Account Interest</h3>
                <p className="text-blue-100">Daily balance basis, credited quarterly</p>
              </div>
              <div className="text-center">
                <span className="text-5xl font-black tracking-tighter">3.00%</span>
                <span className="ml-2 font-bold opacity-80 uppercase">Per Annum</span>
              </div>
            </div>

            {/* FD Table Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Fixed Deposit Rates</h3>
                  <p className="text-gray-500 text-sm italic mt-1">*Rates applicable for deposits below ₹2 Crore</p>
                </div>
                <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg border border-amber-100">
                  <CalendarCheck className="w-4 h-4" />
                  <span className="text-sm font-bold">Special Senior Citizen Bonus: +0.50%</span>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-black tracking-widest">
                      <th className="px-8 py-5">Maturity Period</th>
                      <th className="px-8 py-5">General Public (p.a)</th>
                      <th className="px-8 py-5">Senior Citizens (p.a)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {depositRates.map((row, idx) => (
                      <tr key={idx} className={`hover:bg-blue-50/30 transition-colors ${row.highlight ? 'bg-blue-50/50' : ''}`}>
                        <td className="px-8 py-5 font-bold text-gray-800">{row.period}</td>
                        <td className="px-8 py-5 font-black text-blue-600 text-lg">{row.general}</td>
                        <td className="px-8 py-5 font-black text-emerald-600 text-lg">{row.senior}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
            {loanRates.map((loan, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl border border-gray-100 hover:shadow-xl transition-all group">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">{loan.type}</h3>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">ROI (Fixed/Floating)</p>
                  </div>
                  <div className="bg-gray-100 p-3 rounded-2xl text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>
                <div className="flex justify-between items-end">
                   <div>
                      <p className="text-4xl font-black text-gray-900 mb-1">{loan.rate}</p>
                      <p className="text-xs text-gray-500 font-medium">Processing Fee: {loan.fee}</p>
                   </div>
                   <Link to="/loans/loan-calculator" className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:underline">
                      Calc EMI <ArrowRight className="w-4 h-4" />
                   </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer info/Disclosure */}
        <div className="mt-12 p-8 bg-white rounded-3xl border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="bg-gray-100 p-2 rounded-lg mt-1">
              <Info className="w-5 h-5 text-gray-500" />
            </div>
            <div className="text-sm text-gray-500 leading-relaxed space-y-4">
              <p className="font-bold text-gray-700">Terms & Conditions Apply:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Interest rates are subject to change without prior notice.</li>
                <li>Premature withdrawal of Fixed Deposits will attract a penalty as per bank policy.</li>
                <li>TDS will be applicable as per Income Tax rules.</li>
                <li>Senior citizen rates are applicable only to domestic residents above the age of 60.</li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}