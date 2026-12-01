import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Save,
  Plus,
  Trash2,
  AlertCircle,
  Percent,
  Clock,
  PiggyBank,
  CreditCard,
  Info,
  CheckCircle,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import {
  getInterestRates,
  updateInterestRates,
  InterestRatesData,
  DepositRate,
  LoanRate
} from "../../../services/interestRateService";

export function AdminInterestRates() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [activeTab, setActiveTab] = useState("general"); // general, deposits, loans, terms
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [savingsRate, setSavingsRate] = useState("3.00%");
  const [savingsDescription, setSavingsDescription] = useState("Daily balance basis, credited quarterly");
  const [lastUpdated, setLastUpdated] = useState("");
  const [depositRates, setDepositRates] = useState<DepositRate[]>([]);
  const [loanRates, setLoanRates] = useState<LoanRate[]>([]);
  const [terms, setTerms] = useState<string[]>([]);

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    try {
      setFetching(true);
      const res = await getInterestRates();
      if (res.data.success && res.data.data) {
        const data = res.data.data as InterestRatesData;
        setSavingsRate(data.savingsRate || "3.00%");
        setSavingsDescription(data.savingsDescription || "Daily balance basis, credited quarterly");
        setLastUpdated(data.lastUpdated || "May 15, 2026");
        setDepositRates(data.depositRates || []);
        setLoanRates(data.loanRates || []);
        setTerms(data.terms || []);
      }
    } catch (error: any) {
      console.error(error);
      setMessage({ type: "error", text: "Failed to load interest rates data." });
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setMessage(null);

      const payload: Partial<InterestRatesData> = {
        savingsRate,
        savingsDescription,
        lastUpdated,
        depositRates,
        loanRates,
        terms
      };

      const res = await updateInterestRates(payload);
      if (res.data.success) {
        setMessage({ type: "success", text: "Interest rates updated successfully!" });
        // Auto scroll to top to see success message
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Dismiss toast after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error: any) {
      console.error(error);
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to save changes." });
    } finally {
      setLoading(false);
    }
  };

  const handleSetToday = () => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('en-US', options);
    setLastUpdated(today);
  };

  // Deposit Slab Handlers
  const addDepositSlab = () => {
    setDepositRates([
      ...depositRates,
      { period: "1 Year to 2 Years", general: "7.00%", senior: "7.55%", highlight: false }
    ]);
  };

  const updateDepositSlab = (index: number, key: keyof DepositRate, value: any) => {
    const updated = [...depositRates];
    updated[index] = { ...updated[index], [key]: value };
    setDepositRates(updated);
  };

  const removeDepositSlab = (index: number) => {
    setDepositRates(depositRates.filter((_, i) => i !== index));
  };

  const moveDepositSlab = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === depositRates.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...depositRates];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setDepositRates(updated);
  };

  // Loan Slab Handlers
  const addLoanSlab = () => {
    setLoanRates([
      ...loanRates,
      { type: "New Loan Type", rate: "8.50% onwards", fee: "Nil" }
    ]);
  };

  const updateLoanSlab = (index: number, key: keyof LoanRate, value: string) => {
    const updated = [...loanRates];
    updated[index] = { ...updated[index], [key]: value };
    setLoanRates(updated);
  };

  const removeLoanSlab = (index: number) => {
    setLoanRates(loanRates.filter((_, i) => i !== index));
  };

  const moveLoanSlab = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === loanRates.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...loanRates];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setLoanRates(updated);
  };

  // Terms Handlers
  const addTerm = () => {
    setTerms([...terms, "New terms and conditions bullet point."]);
  };

  const updateTerm = (index: number, value: string) => {
    const updated = [...terms];
    updated[index] = value;
    setTerms(updated);
  };

  const removeTerm = (index: number) => {
    setTerms(terms.filter((_, i) => i !== index));
  };

  const moveTerm = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === terms.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...terms];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setTerms(updated);
  };

  if (fetching) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Fetching interest rates settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0A2342] tracking-tight">Interest Rates Management</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Configure interest rates for savings accounts, term deposits, loans, and disclosures</p>
          <Link className="mt-2 inline-block text-sm font-medium text-[#0A2342] underline underline-offset-4" to="/admin/document-verification?section=interest-rates">Publish a blockchain-verified rate sheet</Link>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl font-bold shadow-lg shadow-blue-100 transition-all cursor-pointer active:scale-95 text-sm"
        >
          <Save className="w-4 h-4" />
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className={`p-4 rounded-2xl flex items-start gap-3 border ${message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'} animate-in fade-in duration-300`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
          <div>
            <p className="font-bold">{message.type === 'success' ? 'Success' : 'Error'}</p>
            <p className="text-sm opacity-90 mt-0.5">{message.text}</p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm cursor-pointer ${activeTab === 'general' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <Percent className="w-4 h-4" /> General & Savings
        </button>
        <button
          onClick={() => setActiveTab("deposits")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm cursor-pointer ${activeTab === 'deposits' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <PiggyBank className="w-4 h-4" /> Fixed Deposits Slabs
        </button>
        <button
          onClick={() => setActiveTab("loans")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm cursor-pointer ${activeTab === 'loans' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <CreditCard className="w-4 h-4" /> Loan Slabs
        </button>
        <button
          onClick={() => setActiveTab("terms")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm cursor-pointer ${activeTab === 'terms' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <Info className="w-4 h-4" /> Terms & Conditions
        </button>
      </div>

      {/* Tab Panels */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6 md:p-8">
        
        {/* PANEL: General & Savings */}
        {activeTab === "general" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">General Settings</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Last Updated Date</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lastUpdated}
                    onChange={(e) => setLastUpdated(e.target.value)}
                    placeholder="e.g. May 15, 2026"
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSetToday}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-600 transition-all flex items-center gap-1.5 cursor-pointer text-xs shrink-0"
                  >
                    <Clock className="w-4 h-4" /> Today
                  </button>
                </div>
                <p className="text-xs text-slate-400 font-medium">Specify when the rates were last updated. It appears in the header banner.</p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Savings Account Interest Rate</label>
                <input
                  type="text"
                  value={savingsRate}
                  onChange={(e) => setSavingsRate(e.target.value)}
                  placeholder="e.g. 3.00%"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-black text-slate-800 outline-none"
                />
                <p className="text-xs text-slate-400 font-medium">Standard savings account interest rate shown in the highlighted banner.</p>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-slate-700">Savings Account Details/Frequency</label>
                <input
                  type="text"
                  value={savingsDescription}
                  onChange={(e) => setSavingsDescription(e.target.value)}
                  placeholder="e.g. Daily balance basis, credited quarterly"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800 outline-none"
                />
                <p className="text-xs text-slate-400 font-medium">Subtitle descriptor below the savings account rate.</p>
              </div>
            </div>
          </div>
        )}

        {/* PANEL: Fixed Deposits */}
        {activeTab === "deposits" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">Fixed Deposit Maturity slabs</h3>
              <button
                type="button"
                onClick={addDepositSlab}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-150 rounded-xl font-bold cursor-pointer transition-all active:scale-95 text-xs"
              >
                <Plus className="w-4 h-4" /> Add Maturity Slab
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-150 text-xs font-extrabold uppercase tracking-wider">
                    <th className="px-4 py-3.5 w-12 text-center">#</th>
                    <th className="px-4 py-3.5 min-w-[200px]">Maturity Period</th>
                    <th className="px-4 py-3.5 w-40">General Public Rate</th>
                    <th className="px-4 py-3.5 w-40">Senior Citizens Rate</th>
                    <th className="px-4 py-3.5 w-24 text-center">Highlight?</th>
                    <th className="px-4 py-3.5 w-32 text-center">Reorder</th>
                    <th className="px-4 py-3.5 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {depositRates.length > 0 ? (
                    depositRates.map((row, idx) => (
                      <tr key={idx} className={`hover:bg-slate-50/50 transition-colors ${row.highlight ? 'bg-blue-50/30' : ''}`}>
                        <td className="px-4 py-3 text-center text-slate-400 font-bold text-sm">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.period}
                            onChange={(e) => updateDepositSlab(idx, "period", e.target.value)}
                            placeholder="e.g. 1 year to 2 years"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none font-bold text-slate-800 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.general}
                            onChange={(e) => updateDepositSlab(idx, "general", e.target.value)}
                            placeholder="e.g. 7.10%"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-blue-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.senior}
                            onChange={(e) => updateDepositSlab(idx, "senior", e.target.value)}
                            placeholder="e.g. 7.60%"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-emerald-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={!!row.highlight}
                            onChange={(e) => updateDepositSlab(idx, "highlight", e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveDepositSlab(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 hover:bg-slate-100 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                              title="Move Up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDepositSlab(idx, 'down')}
                              disabled={idx === depositRates.length - 1}
                              className="p-1 hover:bg-slate-100 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                              title="Move Down"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeDepositSlab(idx)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                            title="Delete Slab"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-400 font-bold">
                        No fixed deposit slabs configured. Click "Add Maturity Slab" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PANEL: Loan Rates */}
        {activeTab === "loans" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">Loans & Advances Slabs</h3>
              <button
                type="button"
                onClick={addLoanSlab}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-150 rounded-xl font-bold cursor-pointer transition-all active:scale-95 text-xs"
              >
                <Plus className="w-4 h-4" /> Add Loan Slab
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-150 text-xs font-extrabold uppercase tracking-wider">
                    <th className="px-4 py-3.5 w-12 text-center">#</th>
                    <th className="px-4 py-3.5 min-w-[200px]">Loan Type / Category Name</th>
                    <th className="px-4 py-3.5 w-60">Interest Rate Text</th>
                    <th className="px-4 py-3.5 w-60">Processing Fee Details</th>
                    <th className="px-4 py-3.5 w-32 text-center">Reorder</th>
                    <th className="px-4 py-3.5 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {loanRates.length > 0 ? (
                    loanRates.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 text-center text-slate-400 font-bold text-sm">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.type}
                            onChange={(e) => updateLoanSlab(idx, "type", e.target.value)}
                            placeholder="e.g. Home Loan"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none font-bold text-slate-800 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.rate}
                            onChange={(e) => updateLoanSlab(idx, "rate", e.target.value)}
                            placeholder="e.g. 8.40% onwards"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-blue-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={row.fee}
                            onChange={(e) => updateLoanSlab(idx, "fee", e.target.value)}
                            placeholder="e.g. 0.50% of loan amt"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-slate-600 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveLoanSlab(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 hover:bg-slate-100 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                              title="Move Up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveLoanSlab(idx, 'down')}
                              disabled={idx === loanRates.length - 1}
                              className="p-1 hover:bg-slate-100 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                              title="Move Down"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeLoanSlab(idx)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                            title="Delete Slab"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400 font-bold">
                        No loan slabs configured. Click "Add Loan Slab" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PANEL: Terms & Conditions */}
        {activeTab === "terms" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-800">Disclosure & Terms</h3>
              </div>
              <button
                type="button"
                onClick={addTerm}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-150 rounded-xl font-bold cursor-pointer transition-all active:scale-95 text-xs"
              >
                <Plus className="w-4 h-4" /> Add Term Line
              </button>
            </div>

            <div className="space-y-4">
              {terms.length > 0 ? (
                terms.map((term, idx) => (
                  <div key={idx} className="flex gap-3 items-start bg-slate-50 hover:bg-slate-100/70 border border-slate-150 p-4 rounded-2xl transition-all">
                    <span className="bg-slate-200 text-slate-600 font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs shrink-0 mt-2.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <textarea
                        rows={2}
                        value={term}
                        onChange={(e) => updateTerm(idx, e.target.value)}
                        placeholder="Type terms detail..."
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-medium text-slate-800"
                      />
                    </div>
                    <div className="flex flex-col gap-1 items-center self-stretch justify-center shrink-0">
                      <button
                        type="button"
                        onClick={() => moveTerm(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 hover:bg-slate-200 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                        title="Move Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTerm(idx, 'down')}
                        disabled={idx === terms.length - 1}
                        className="p-1 hover:bg-slate-200 disabled:opacity-30 rounded text-slate-500 cursor-pointer"
                        title="Move Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTerm(idx)}
                      className="p-2 hover:bg-rose-100 text-rose-500 hover:text-rose-700 rounded-xl transition-all self-center cursor-pointer shrink-0"
                      title="Delete Term"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-slate-400 border border-dashed border-slate-250 rounded-2xl font-bold">
                  No terms & conditions configured. Click "Add Term Line" to create one.
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
