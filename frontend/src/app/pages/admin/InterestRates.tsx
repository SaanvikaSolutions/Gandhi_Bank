import { useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { AdminRowLabel, useAdminPagination } from "../../components/admin/AdminRecords";
import { AdminDialog, AdminLoading, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Save,
  ArrowRight,
  Eye,
  ShieldCheck,
  Plus,
  Trash2,
  Percent,
  Clock,
  PiggyBank,
  CreditCard,
  Info,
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

import { getAdminDocuments, type DocumentVersion } from "../../../services/documentProofService";

type RateFields = Omit<InterestRatesData, "_id">;
const rateSections = [
  { id: "general", label: "General & Savings", icon: Percent },
  { id: "deposits", label: "Fixed Deposit Slabs", icon: PiggyBank },
  { id: "loans", label: "Loan Slabs", icon: CreditCard },
  { id: "terms", label: "Terms & Conditions", icon: Info },
];

type RateChange = { label: string; before: string; after: string };

function slabChanges<T extends { _id?: string }>(before: T[], after: T[], label: (rate: T) => string, format: (rate: T) => string, group: string) {
  const remaining = new Set(after);
  const positions = new Map<T, number>(after.map((rate, index) => [rate, index]));
  const changes: RateChange[] = [];
  const matchedPositions: number[] = [];
  before.forEach((saved, index) => {
    const next = saved._id ? after.find(row => row._id === saved._id)
      : after.find(row => remaining.has(row) && row === saved)
        ?? after.find(row => remaining.has(row) && !row._id && label(row) === label(saved))
        ?? (remaining.has(after[index]) && !after[index]._id ? after[index] : undefined);
    if (next) {
      remaining.delete(next);
      matchedPositions.push(positions.get(next)!);
    }
    if (!next || format(saved) !== format(next)) changes.push({
      label: group + " · " + (label(saved) || "Unnamed slab"),
      before: format(saved),
      after: next ? format(next) : "Removed",
    });
  });
  for (const next of remaining) changes.push({ label: group + " · " + (label(next) || "Unnamed slab"), before: "New slab", after: format(next) });
  if (matchedPositions.some((position, index) => index > 0 && position < matchedPositions[index - 1])) {
    changes.push({ label: group + " display order", before: before.map(label).join(" · "), after: after.map(label).join(" · ") });
  }
  return changes;
}

function ReviewChanges({ saved, draft }: { saved: RateFields; draft: RateFields }) {
  const changes = [
    { label: "Effective date", before: saved.lastUpdated, after: draft.lastUpdated },
    { label: "Savings rate", before: saved.savingsRate, after: draft.savingsRate },
    { label: "Savings details", before: saved.savingsDescription, after: draft.savingsDescription },
    { label: "Terms and conditions", before: saved.terms.join("\n"), after: draft.terms.join("\n") },
  ].filter(item => item.before !== item.after);
  changes.push(
    ...slabChanges(saved.depositRates, draft.depositRates, rate => rate.period,
      rate => [rate.period, "General " + (rate.general || "—"), "Senior " + (rate.senior || "—"), rate.highlight ? "Featured" : ""].filter(Boolean).join(" · "), "Fixed deposit"),
    ...slabChanges(saved.loanRates, draft.loanRates, rate => rate.type,
      rate => [rate.type, "Rate " + (rate.rate || "—"), "Fee " + (rate.fee || "—")].filter(Boolean).join(" · "), "Loan"),
  );
  return <details className="admin-surface admin-rate-review" open>
    <summary className="admin-panel-heading">Review changes <span className="admin-status" data-status="pending">{changes.length}</span></summary>
    <ul>{changes.map((change, index) => <li key={index}>
      <strong>{change.label}</strong>
      <div className="admin-rate-comparison">
        <div><small>Saved</small><p>{change.before || "—"}</p></div>
        <ArrowRight size={16} aria-hidden="true" />
        <div><small>New</small><p>{change.after || "—"}</p></div>
      </div>
    </li>)}</ul>
  </details>;
}

function RatePreview({ rates, dirty, onClose }: { rates: RateFields; dirty: boolean; onClose: () => void }) {
  const deposits = useAdminPagination(rates.depositRates, "Fixed deposit preview");
  const loans = useAdminPagination(rates.loanRates, "Loan rate preview");
  return <AdminDialog title="Public rate preview" onClose={onClose} className="admin-rate-preview-dialog">
    <header className="admin-panel-heading">
      <h2>Public rate preview</h2>
      {dirty && <p className="mt-1 text-sm font-normal text-[var(--admin-muted)]">Includes unsaved changes</p>}
    </header>
    <div className="admin-rate-preview space-y-3 p-4" role="region" aria-label="Rate preview details" tabIndex={0}>
      <div><p className="text-sm text-[var(--admin-muted)]">Savings account</p><strong className="text-2xl">{rates.savingsRate || "—"}</strong></div>
      {rates.savingsDescription && <p className="text-sm">{rates.savingsDescription}</p>}
      {rates.lastUpdated && <p className="text-sm text-[var(--admin-muted)]">Updated {rates.lastUpdated}</p>}
      {Boolean(rates.depositRates.length) && <>
        <AdminTableScroll label="Deposit rate preview"><table className="admin-data-table w-full text-sm">
          <caption className="text-left font-semibold py-2">Fixed deposits</caption><thead><tr><th>Period</th><th>General</th><th>Senior</th></tr></thead>
          <tbody>{deposits.rows.map((rate, index) => <tr key={rate._id ?? deposits.start + index} data-highlight={Boolean(rate.highlight)}><td><AdminRowLabel number={deposits.start + index + 1}>{rate.period}</AdminRowLabel></td><td>{rate.general}</td><td>{rate.senior}</td></tr>)}</tbody>
        </table></AdminTableScroll>
        {deposits.pagination}
      </>}
      {Boolean(rates.loanRates.length) && <>
        <AdminTableScroll label="Loan rate preview"><table className="admin-data-table w-full text-sm">
          <caption className="text-left font-semibold py-2">Loans and advances</caption><thead><tr><th>Loan</th><th>Rate</th><th>Fee</th></tr></thead>
          <tbody>{loans.rows.map((rate, index) => <tr key={rate._id ?? loans.start + index}><td><AdminRowLabel number={loans.start + index + 1}>{rate.type}</AdminRowLabel></td><td>{rate.rate}</td><td>{rate.fee}</td></tr>)}</tbody>
        </table></AdminTableScroll>
        {loans.pagination}
      </>}
      {Boolean(rates.terms.length) && <details><summary className="font-semibold">Terms and conditions</summary><ul className="list-disc pl-5 text-sm">{rates.terms.map((term, index) => <li key={index}>{term}</li>)}</ul></details>}
    </div>
  </AdminDialog>;
}

export function AdminInterestRates() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [showDiscard, setShowDiscard] = useState(false);
  const [activeTab, setActiveTab] = useAdminFilterValue<string>("rate-section", "general", rateSections.map(section => section.id));
  const [loadError, setLoadError] = useState("");
  const navigate = useNavigate();
  const [savedRates, setSavedRates] = useState<RateFields | null>(null);
  const [proofs, setProofs] = useState<DocumentVersion[]>();
  const [proofError, setProofError] = useState(false);

  const [savingsRate, setSavingsRate] = useState("3.00%");
  const [savingsDescription, setSavingsDescription] = useState("Daily balance basis, credited quarterly");
  const [lastUpdated, setLastUpdated] = useState("");
  const [depositRates, setDepositRates] = useState<DepositRate[]>([]);
  const [loanRates, setLoanRates] = useState<LoanRate[]>([]);
  const depositList = useAdminPagination(depositRates, "Fixed deposit rates");
  const loanList = useAdminPagination(loanRates, "Loan rates");
  const [terms, setTerms] = useState<string[]>([]);
  const draft: RateFields = { savingsRate, savingsDescription, lastUpdated, depositRates, loanRates, terms };
  const dirty = savedRates !== null && JSON.stringify(draft) !== JSON.stringify(savedRates);

  useEffect(() => {
    fetchRates();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void getAdminDocuments("interest-rates", controller.signal).then(result => setProofs(result.data)).catch(() => {
      if (!controller.signal.aborted) setProofError(true);
    });
    return () => controller.abort();
  }, []);

  function displayRates(rates: RateFields) {
    setSavedRates(rates);
    setSavingsRate(rates.savingsRate);
    setSavingsDescription(rates.savingsDescription);
    setLastUpdated(rates.lastUpdated);
    setDepositRates(rates.depositRates);
    setLoanRates(rates.loanRates);
    setTerms(rates.terms);
  }

  const fetchRates = async () => {
    try {
      setFetching(true);
      setLoadError("");
      const res = await getInterestRates();
      if (!res.data.success || !res.data.data) throw new Error("Interest rates unavailable");
      const data = res.data.data;
      const rates = {
        savingsRate: data.savingsRate || "3.00%",
        savingsDescription: data.savingsDescription || "Daily balance basis, credited quarterly",
        lastUpdated: data.lastUpdated || "May 15, 2026",
        depositRates: data.depositRates || [],
        loanRates: data.loanRates || [],
        terms: data.terms || [],
      };
      displayRates(rates);
    } catch (error: any) {
      console.error(error);
      setLoadError("Failed to load interest rates data.");
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    if (!dirty || loading) return;
    try {
      setLoading(true);

      const res = await updateInterestRates(draft);
      if (!res.data.success) throw new Error("Save unsuccessful");
      const { depositRates: storedDeposits, loanRates: storedLoans } = res.data.data ?? {};
      const rates = { ...draft, depositRates: storedDeposits ?? draft.depositRates, loanRates: storedLoans ?? draft.loanRates };
      displayRates(rates);
      toast.success("Interest rates saved.", {
        description: `Savings ${rates.savingsRate} · ${rates.depositRates.length} deposit slabs · ${rates.loanRates.length} loan slabs`,
        action: { label: "View public rates", onClick: () => navigate("/deposits/interest-rates") },
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to save changes.");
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
    depositList.showIndex(depositRates.length);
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
    depositList.showIndex(targetIndex);
  };

  // Loan Slab Handlers
  const addLoanSlab = () => {
    loanList.showIndex(loanRates.length);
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
    loanList.showIndex(targetIndex);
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
      <div className="admin-page"><AdminLoading label="Loading interest rate settings" /></div>
    );
  }

  if (!savedRates) {
    return <div className="admin-page space-y-4">
      <h1 className="admin-page-title">Interest Rates Management</h1>
      <p role="alert">{loadError}</p>
      <button type="button" className="admin-button admin-button-outline" onClick={() => void fetchRates()}>Retry loading</button>
    </div>;
  }

  const saveState = loading ? "Saving changes…" : dirty ? "Unsaved changes" : "All changes saved";
  const published = proofs?.filter(item => item.status === "confirmed")
    .sort((left, right) => right.issueDate.localeCompare(left.issueDate) || right.version - left.version)[0];
  const latest = proofs?.[0];
  const proofStatus = latest && latest.status !== "confirmed" ? latest : published;
  const proofLabels = { confirmed: "Verified", pending: "Pending confirmation", draft: "Draft uploaded", failed: "Review required" };

  return (
    <div className={`admin-page max-w-6xl space-y-6 ${dirty || loading ? "admin-rate-page-with-bar" : ""}`}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="admin-page-title">Interest Rates</h1>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Effective date <strong>{lastUpdated || "Not set"}</strong></p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="admin-status" data-status={dirty ? "pending" : "completed"} role="status">{saveState}</span>
          <button type="button" onClick={() => setShowPreview(true)} className="admin-button admin-button-outline" aria-haspopup="dialog">
            <Eye size={16} aria-hidden="true" /> Preview rates
          </button>
          {dirty && <button type="button" onClick={() => setShowDiscard(true)} disabled={loading}
            className="admin-button admin-button-outline admin-rate-save-desktop" aria-haspopup="dialog">Cancel</button>}
          <button type="button" onClick={handleSave} disabled={!dirty || loading} className="admin-button admin-button-gold admin-rate-save-desktop">
            <Save size={16} aria-hidden="true" /> Save changes
          </button>
        </div>
      </div>

      <section className="admin-surface admin-rate-proof" aria-label="Rate sheet verification">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck size={18} aria-hidden="true" />
          <strong>Rate sheet PDF</strong>
          <span className="admin-status" data-status={proofStatus?.status}>
            {proofStatus ? proofLabels[proofStatus.status] : proofError ? "Status unavailable" : proofs ? "No PDF uploaded" : "Loading status…"}
          </span>
          {published && <Link className="admin-category-count" to={"/admin/document-verification?section=interest-rates&version=" + encodeURIComponent(published._id)}>
            Verified issue dated {published.issueDate.slice(0, 10)}
          </Link>}
        </div>
        <Link className="admin-button admin-button-outline" to="/admin/document-verification?section=interest-rates">Manage verified rate sheet</Link>
      </section>

      {/* Navigation Tabs */}
      <div className="admin-surface flex flex-wrap gap-2 p-2" role="group" aria-label="Interest rate sections">
        {rateSections.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={activeTab === id} onClick={() => { setActiveTab(id); }}
            className={`admin-button ${activeTab === id ? "admin-button-primary" : "admin-button-outline"}`}>
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="admin-rate-workspace">
      <fieldset disabled={loading} className="admin-surface min-w-0 overflow-hidden p-4 sm:p-6">
        <legend className="sr-only">Rate editor</legend>
        
        {/* PANEL: General & Savings */}
        {activeTab === "general" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">General Settings</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="rates-updated-date" className="block text-sm font-bold text-slate-700">Last Updated Date</label>
                <div className="flex gap-2">
                  <input
                    id="rates-updated-date"
                    type="text"
                    value={lastUpdated}
                    onChange={(e) => setLastUpdated(e.target.value)}
                    placeholder="e.g. May 15, 2026"
                    className="admin-control flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleSetToday}
                    className="admin-button admin-button-outline shrink-0"
                  >
                    <Clock className="w-4 h-4" /> Today
                  </button>
                </div>
                <p className="text-xs text-slate-400 font-medium">Specify when the rates were last updated. It appears in the header banner.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="rates-savings" className="block text-sm font-bold text-slate-700">Savings Account Interest Rate</label>
                <input
                  id="rates-savings"
                  type="text"
                  value={savingsRate}
                  onChange={(e) => setSavingsRate(e.target.value)}
                  placeholder="e.g. 3.00%"
                  className="admin-control font-semibold"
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

            <AdminTableScroll label="Editable deposit rates" className="border border-slate-150 rounded-2xl">
              <table role="table" className="admin-scroll-table admin-rate-edit-table w-full text-left border-collapse">
                <thead role="rowgroup">
                  <tr role="row" className="bg-slate-50 text-slate-600 border-b border-slate-150 text-xs font-extrabold uppercase tracking-wider">
                    <th role="columnheader" className="px-4 py-3.5 w-12 text-center">#</th>
                    <th role="columnheader" className="px-4 py-3.5 min-w-[200px]"><AdminFieldLabel>Maturity Period</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-40"><AdminFieldLabel>General Public Rate</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-40"><AdminFieldLabel>Senior Citizens Rate</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-24 text-center">Highlight?</th>
                    <th role="columnheader" className="px-4 py-3.5 w-32 text-center">Reorder</th>
                    <th role="columnheader" className="px-4 py-3.5 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="divide-y divide-slate-100 font-medium text-slate-700">
                  {depositRates.length > 0 ? (
                    depositList.rows.map((row, index) => {
                      const idx = depositList.start + index;
                      return <tr role="row" key={row._id ?? idx} className={`admin-rate-slab-row hover:bg-slate-50/50 transition-colors ${row.highlight ? 'bg-blue-50/30' : ''}`}>
                        <td role="cell" data-label="#" className="px-4 py-3 text-center text-slate-400 font-bold text-sm"><span className="admin-rate-slab-index">{idx + 1}</span>
</td>
                        <td role="cell" data-label="Maturity Period" className="px-4 py-3">
                          <input aria-label="Maturity Period" aria-required="true"
                            type="text"
                            value={row.period}
                            onChange={(e) => updateDepositSlab(idx, "period", e.target.value)}
                            placeholder="e.g. 1 year to 2 years"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none font-bold text-slate-800 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="General Public Rate" className="px-4 py-3">
                          <input aria-label="General Public Rate" aria-required="true"
                            type="text"
                            value={row.general}
                            onChange={(e) => updateDepositSlab(idx, "general", e.target.value)}
                            placeholder="e.g. 7.10%"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-blue-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="Senior Citizens Rate" className="px-4 py-3">
                          <input aria-label="Senior Citizens Rate" aria-required="true"
                            type="text"
                            value={row.senior}
                            onChange={(e) => updateDepositSlab(idx, "senior", e.target.value)}
                            placeholder="e.g. 7.60%"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-emerald-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="Highlight?" className="px-4 py-3 text-center">
                          <input aria-label="Highlight?"
                            type="checkbox"
                            checked={!!row.highlight}
                            onChange={(e) => updateDepositSlab(idx, "highlight", e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td role="cell" data-label="Reorder" className="px-4 py-3">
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
                        <td role="cell" data-label="Actions" className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeDepositSlab(idx)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                            title="Delete Slab"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>;
                    })
                  ) : (
                    <tr role="row">
                      <td role="cell" colSpan={7} className="px-4 py-10 text-center text-slate-400 font-bold">
                        No fixed deposit slabs configured. Click "Add Maturity Slab" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </AdminTableScroll>
            {depositList.pagination}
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

            <AdminTableScroll label="Editable loan rates" className="border border-slate-150 rounded-2xl">
              <table role="table" className="admin-scroll-table admin-rate-edit-table w-full text-left border-collapse">
                <thead role="rowgroup">
                  <tr role="row" className="bg-slate-50 text-slate-600 border-b border-slate-150 text-xs font-extrabold uppercase tracking-wider">
                    <th role="columnheader" className="px-4 py-3.5 w-12 text-center">#</th>
                    <th role="columnheader" className="px-4 py-3.5 min-w-[200px]"><AdminFieldLabel>Loan Type / Category Name</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-60"><AdminFieldLabel>Interest Rate Text</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-60"><AdminFieldLabel>Processing Fee Details</AdminFieldLabel></th>
                    <th role="columnheader" className="px-4 py-3.5 w-32 text-center">Reorder</th>
                    <th role="columnheader" className="px-4 py-3.5 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="divide-y divide-slate-100 font-medium text-slate-700">
                  {loanRates.length > 0 ? (
                    loanList.rows.map((row, index) => {
                      const idx = loanList.start + index;
                      return <tr role="row" key={row._id ?? idx} className="admin-rate-slab-row hover:bg-slate-50/50 transition-colors">
                        <td role="cell" data-label="#" className="px-4 py-3 text-center text-slate-400 font-bold text-sm"><span className="admin-rate-slab-index">{idx + 1}</span>
</td>
                        <td role="cell" data-label="Loan Type / Category Name" className="px-4 py-3">
                          <input aria-label="Loan Type / Category Name" aria-required="true"
                            type="text"
                            value={row.type}
                            onChange={(e) => updateLoanSlab(idx, "type", e.target.value)}
                            placeholder="e.g. Home Loan"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none font-bold text-slate-800 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="Interest Rate Text" className="px-4 py-3">
                          <input aria-label="Interest Rate Text" aria-required="true"
                            type="text"
                            value={row.rate}
                            onChange={(e) => updateLoanSlab(idx, "rate", e.target.value)}
                            placeholder="e.g. 8.40% onwards"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-blue-600 font-extrabold bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="Processing Fee Details" className="px-4 py-3">
                          <input aria-label="Processing Fee Details" aria-required="true"
                            type="text"
                            value={row.fee}
                            onChange={(e) => updateLoanSlab(idx, "fee", e.target.value)}
                            placeholder="e.g. 0.50% of loan amt"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-slate-600 bg-transparent focus:bg-white focus:border-blue-500"
                          />
                        </td>
                        <td role="cell" data-label="Reorder" className="px-4 py-3">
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
                        <td role="cell" data-label="Actions" className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeLoanSlab(idx)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                            title="Delete Slab"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>;
                    })
                  ) : (
                    <tr role="row">
                      <td role="cell" colSpan={6} className="px-4 py-10 text-center text-slate-400 font-bold">
                        No loan slabs configured. Click "Add Loan Slab" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </AdminTableScroll>
            {loanList.pagination}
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

      </fieldset>
      {dirty && <ReviewChanges saved={savedRates} draft={draft} />}
      </div>
      {showPreview && <RatePreview rates={draft} dirty={dirty} onClose={() => setShowPreview(false)} />}
      {(dirty || loading) && <div className="admin-rate-save-bar md:hidden">
        <p className="min-w-0 text-sm font-semibold">{saveState}</p>
        <div className="admin-rate-save-actions admin-header-actions">
          {dirty && <button type="button" onClick={() => setShowDiscard(true)} disabled={loading}
            className="admin-button admin-button-outline" aria-haspopup="dialog">Cancel</button>}
          <button type="button" onClick={handleSave} disabled={loading} className="admin-button admin-button-gold">
            <Save size={16} aria-hidden="true" /> {loading ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>}
      {showDiscard && <AdminDialog title="Discard interest rate changes?" onClose={() => setShowDiscard(false)}>
        <div className="grid gap-4 p-5 pr-14">
          <h2 className="text-lg font-bold">Discard interest rate changes?</h2>
          <p className="text-sm text-[var(--admin-muted)]">This will restore the last saved rates and terms.</p>
          <div className="admin-header-actions">
            <button type="button" className="admin-button admin-button-outline" onClick={() => setShowDiscard(false)}>Keep editing</button>
            <button type="button" className="admin-button admin-button-danger"
              onClick={() => { displayRates(savedRates); setShowDiscard(false); }}>Discard changes</button>
          </div>
        </div>
      </AdminDialog>}
    </div>
  );
}
