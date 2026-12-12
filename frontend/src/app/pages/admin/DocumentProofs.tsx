import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import { AdminRowLabel, useAdminPagination } from "../../components/admin/AdminRecords";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminFieldLabel, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { AdminFileDrop } from "../../components/admin/AdminFileDrop";
import {
  attachTransaction, createDocument, documentCategories, documentError, getAdminDocuments,
  getProofProgress, getPublishingTransaction, refreshTransaction, type DocumentCategory, type DocumentVersion, type ProofStage,
} from "../../../services/documentProofService";

const categories = Object.entries(documentCategories) as [DocumentCategory, string][];
const control = "admin-control";
const primary = "admin-button admin-button-primary";
const secondary = "admin-button admin-button-outline";
const proofStatuses = { draft: "Draft", pending: "In progress", confirmed: "Published", failed: "Failed" };
const issueDateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const transactionPhases = {
  wallet: { label: "Waiting for wallet approval", next: "Approve or cancel the transaction in your wallet." },
  linking: { label: "Linking transaction", next: "The transaction hash is being linked to this document." },
  checking: { label: "Checking confirmation", next: "Checking the blockchain for the latest status." },
};
type TransactionPhase = keyof typeof transactionPhases;
const proofStages: Record<ProofStage, { label: string; next?: string }> = {
  draft: { label: "Draft", next: "Register the proof with your wallet to begin verification." },
  pending: { label: "Checking network status", next: "Transaction status updates automatically here." },
  confirmed: { label: "Published" },
  failed: { label: "Failed", next: "Register the proof again or link a valid replacement transaction." },
  submitted: { label: "Transaction submitted", next: "Waiting for the network to include the transaction in a block." },
  finalizing: { label: "Waiting for finality", next: "The transaction is in a block. You can leave this page and return later." },
  ready: { label: "Ready to confirm", next: "Select Check confirmation to make this version public." },
  review: { label: "Action required", next: "Check confirmation for details or link a valid replacement transaction." },
};

function ProofProgress({ version, networkAvailable, phase }: {
  version: DocumentVersion; networkAvailable: boolean; phase?: TransactionPhase;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<ProofStage>("pending");
  const [unavailable, setUnavailable] = useState(false);
  const live = version.status === "pending" && networkAvailable;

  useEffect(() => {
    if (!live || !container.current) return;
    const controller = new AbortController();
    let visible = false;
    let checking = false;

    async function check() {
      if (!visible || checking || document.hidden || controller.signal.aborted) return;
      checking = true;
      try {
        const next = await getProofProgress(version._id, controller.signal);
        if (!Object.prototype.hasOwnProperty.call(proofStages, next)) throw new Error("Unexpected proof stage");
        if (controller.signal.aborted) return;
        setStage(next);
        setUnavailable(false);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      } finally {
        checking = false;
      }
    }

    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) void check();
    });
    if (observer) observer.observe(container.current);
    else { visible = true; void check(); }
    const timer = window.setInterval(check, 15000);
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.abort();
      observer?.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [version._id, live]);

  const current = live ? stage : version.status;
  const { label, next } = phase ? transactionPhases[phase] : proofStages[current];
  const hint = phase ? next : unavailable ? "Live status is temporarily unavailable. The page will retry." :
    version.status === "pending" && !networkAvailable ? "Blockchain settings are incomplete. Check again after setup." : next;
  return <div ref={container} className="admin-proof-status" aria-live="polite">
    <span className="admin-status" data-status={phase ? "pending" : current}>{label}</span>
    {hint && <p className="mt-1 text-xs text-[var(--admin-muted)]">{hint}</p>}
  </div>;
}

interface EthereumWallet {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
}

interface WalletRequestError {
  code?: number | string;
  message?: string;
  data?: { message?: string; originalError?: WalletRequestError };
}

class WalletNetworkMissingError extends Error {}

const sepoliaNetwork = {
  chainId: "0xaa36a7",
  chainName: "Ethereum Sepolia",
  nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
};

async function requestWallet(wallet: EthereumWallet, method: string, action: string, params?: unknown[]) {
  try {
    return await wallet.request({ method, params });
  } catch (error) {
    const failure = error as WalletRequestError | null;
    const original = failure?.data?.originalError;
    const codes = [Number(failure?.code), Number(original?.code)];
    if (codes.includes(4001)) throw new Error("You cancelled the wallet request.");
    if (codes.includes(-32002)) throw new Error("A wallet request is already open. Open your wallet extension to finish it.");
    if (codes.includes(4902)) throw new WalletNetworkMissingError("Add the configured network to your wallet and try again.");

    const details = [original?.message, failure?.data?.message, failure?.message]
      .find(message => typeof message === "string" && message.trim());
    const safeDetails = details?.replace(/https?:\/\/[^\s"'<>]+/gi, "[RPC URL]")
      .replace(/0x[0-9a-f]{40,}/gi, "[hex data]")
      .replace(/\s+/g, " ").trim().slice(0, 200);
    const code = codes.find(Number.isInteger);
    const switchHint = method === "wallet_switchEthereumChain" ? " Select the configured network in your wallet and try again." : "";
    throw new Error(`Your wallet could not ${action}${code === undefined ? "" : ` (code ${code})`}.${safeDetails ? ` ${safeDetails}` : ""}${switchHint}`);
  }
}

function savedTransaction(id: string) {
  try {
    return window.localStorage.getItem(`document-proof-${id}`) ?? "";
  } catch {
    return "";
  }
}

function rememberTransaction(id: string, hash?: string) {
  try {
    if (hash) window.localStorage.setItem(`document-proof-${id}`, hash);
    else window.localStorage.removeItem(`document-proof-${id}`);
  } catch {
    // The wallet history also provides the hash if browser storage is blocked.
  }
}

async function publishWithWallet(id: string) {
  const wallet = (window as Window & { ethereum?: EthereumWallet }).ethereum;
  if (!wallet) throw new Error("Open the admin dashboard in a browser with an Ethereum wallet.");

  const anchor = await getPublishingTransaction(id);
  const accounts = await requestWallet(wallet, "eth_requestAccounts", "connect to this site");
  if (!Array.isArray(accounts) || String(accounts[0]).toLowerCase() !== anchor.publisher) {
    throw new Error("Select the configured bank publishing account in your wallet.");
  }

  const chainId = `0x${anchor.chainId.toString(16)}`;
  const getChain = () => requestWallet(wallet, "eth_chainId", "read its active network");
  if (await getChain() !== chainId) {
    const switchChain = () => requestWallet(wallet, "wallet_switchEthereumChain", "switch networks", [{ chainId }]);
    try {
      await switchChain();
    } catch (error) {
      if (!(error instanceof WalletNetworkMissingError) || chainId !== sepoliaNetwork.chainId) throw error;
      await requestWallet(wallet, "wallet_addEthereumChain", "add Ethereum Sepolia", [sepoliaNetwork]);
      if (await getChain() !== chainId) await switchChain();
    }
    if (await getChain() !== chainId) {
      throw new Error("The wallet is still on a different network. Select the configured network and try again.");
    }
  }

  const hash = await requestWallet(wallet, "eth_sendTransaction", "submit the proof", [{
    from: anchor.publisher, to: anchor.publisher, value: "0x0", data: anchor.input,
  }]);
  if (typeof hash !== "string" || !/^0x[0-9a-f]{64}$/i.test(hash)) {
    throw new Error("The wallet did not return a transaction hash. Check wallet history before trying again.");
  }
  return hash;
}

export function AdminDocumentProofs() {
  const [searchParams, setSearchParams] = useAdminFilterParams();
  const showUpload = searchParams.get("create") === "1";
  const requestedCategory = searchParams.get("section");
  const category = categories.find(([value]) => value === requestedCategory)?.[0] ?? categories[0][0];
  const requestedStatus = searchParams.get("status") ?? "";
  const status = Object.prototype.hasOwnProperty.call(proofStatuses, requestedStatus) ? requestedStatus : "";
  const query = searchParams.get("q") ?? "";

  const version = searchParams.get("version") ?? "";
  const subject = category === "loan-documents" ? searchParams.get("subject") ?? "" : "";

  function changeFilters(section: DocumentCategory, nextStatus: string, nextQuery: string, upload = showUpload, selectedVersion = "", selectedSubject = subject) {
    const next = new URLSearchParams({ section });
    if (nextStatus) next.set("status", nextStatus);
    if (nextQuery) next.set("q", nextQuery);
    if (upload) next.set("create", "1");
    if (selectedVersion) next.set("version", selectedVersion);
    if (section === category && selectedSubject) next.set("subject", selectedSubject);
    setSearchParams(next, { replace: true });
  }

  return <DocumentProofAdminSection key={category + ":" + subject} category={category} subject={subject} status={status} query={query} version={version} showUpload={showUpload} changeFilters={changeFilters} />;
}

function DocumentProofAdminSection({ category, subject, status, query, version, showUpload, changeFilters }: {
  category: DocumentCategory;
  subject: string;
  status: string;
  query: string;
  version: string;
  showUpload: boolean;
  changeFilters: (section: DocumentCategory, status: string, query: string, upload?: boolean, selectedVersion?: string, selectedSubject?: string) => void;
}) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminDocuments>>>();
  const [subjectId, setSubjectId] = useState(subject);
  const [file, setFile] = useState<File | null>(null);
  const [previousId, setPreviousId] = useState("");
  const [filtersExpanded, setFiltersExpanded] = useState(Boolean(status));
  const [uploadFieldsDirty, setUploadFieldsDirty] = useState(false);
  const uploadDirty = uploadFieldsDirty || Boolean(file || previousId) || subjectId !== subject;
  const [uploadFailure, setUploadFailure] = useState("");
  const [working, setWorking] = useState("");
  const [transactionPhase, setTransactionPhase] = useState<TransactionPhase>();
  const [failure, setFailure] = useState("");
  const [showRecovery, setShowRecovery] = useState("");
  const [recoveryHash, setRecoveryHash] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getAdminDocuments(category, controller.signal)
      .then(setData)
      .catch(error => {
        if (!controller.signal.aborted) setFailure(documentError(error, "The document list could not load."));
      });
    return () => controller.abort();
  }, [category, refresh]);

  const hasListing = category === "auction-notices" || category === "loan-documents";
  const documents = data?.data ?? [];
  const search = query.trim().toLowerCase();
  const subjectLabel = data?.listings.find(listing => listing.id === subject)?.label;
  const subjectDocuments = subject ? documents.filter(item => item.subjectId === subject) : documents;
  const displayed = subjectDocuments.filter(item => (!version || item._id === version) && (!status || item.status === status) && item.title.toLowerCase().includes(search));
  const documentList = useAdminPagination(displayed, "Document versions", JSON.stringify([version, status, search]));
  const latest = new Map<string, DocumentVersion>();
  for (const document of documents) {
    if (document.version > (latest.get(document.documentId)?.version ?? 0)) latest.set(document.documentId, document);
  }
  const previousVersions = Array.from(latest.values()).filter(document =>
    document.status === "confirmed" && (document.subjectId || "") === subjectId);

  function resetUpload() {
    setFile(null);
    setSubjectId(subject);
    setPreviousId("");
    setUploadFailure("");
    setUploadFieldsDirty(false);
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    if (!file) {
      setUploadFailure("Choose an approved PDF to save the draft.");
      return;
    }
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("file", file);
    formData.set("category", category);
    formData.set("previousId", previousId);
    setWorking("draft");
    setUploadFailure("");
    try {
      const document = await createDocument(formData);
      setData(current => current && { ...current, data: [document, ...current.data] });
      documentList.resetPage();
      resetUpload();
      changeFilters(category, status && status !== "draft" ? "" : status,
        document.title.toLowerCase().includes(search) ? query : "", false);
      toast.success("Draft uploaded", { description: "Register its proof to publish this version." });
    } catch (error) {
      setUploadFailure(documentError(error, "The draft could not be saved. Try again."));
    } finally {
      setWorking("");
    }
  }

  async function updateDocument(document: DocumentVersion, action: "publish" | "refresh" | "recover") {
    let attemptedHash = "";
    setWorking(document._id);
    const storedHash = action === "publish" ? savedTransaction(document._id) : "";
    setTransactionPhase(action === "refresh" ? "checking" : action === "recover" || storedHash ? "linking" : "wallet");
    try {
      let updated: DocumentVersion;
      if (action === "refresh") {
        updated = await refreshTransaction(document._id);
      } else {
        attemptedHash = action === "recover" ? recoveryHash.trim() :
          storedHash || await publishWithWallet(document._id);
        if (action === "publish") rememberTransaction(document._id, attemptedHash);
        setTransactionPhase("linking");
        updated = await attachTransaction(document._id, attemptedHash);
        setShowRecovery("");
      }
      rememberTransaction(document._id);
      setData(current => current && { ...current, data: current.data.map(item => item._id === updated._id ? updated : item) });
      window.dispatchEvent(new Event("admin-queues-updated"));
      if (updated.status === "confirmed") {
        toast.success("Proof confirmed. This version is now public.");
      } else if (updated.status === "failed") {
        toast.error("The transaction failed. You can register the proof again.");
      } else if (action === "refresh") {
        toast.info("The proof is still awaiting finality. Check again later.");
      } else {
        toast.info("Transaction linked. Follow its progress in the document list.");
      }
    } catch (error) {
      const fallback = error instanceof Error ? error.message : "The proof could not be updated.";
      toast.error(documentError(error, fallback));
      const saved = attemptedHash || savedTransaction(document._id);
      if (saved) {
        setShowRecovery(document._id);
        setRecoveryHash(saved);
      }
    } finally {
      setTransactionPhase(undefined);
      setWorking("");
    }
  }

  const hasFilters = Boolean(status || query || version);
  const openUpload = () => changeFilters(category, status, query, true, version);

  return (
    <div className="admin-page admin-proof-page">
      <AdminPageHeader title="Document Verification"
        description={<p>Publish approved PDFs and check their blockchain status.</p>}
        actions={<button className={primary} type="button" disabled={!data || Boolean(working)} onClick={openUpload}>
          <Plus size={17} aria-hidden="true" /> Upload PDF
        </button>} />

      <fieldset className="admin-surface admin-proof-filters" aria-label="Document filters" disabled={Boolean(working)}>
        <label className="admin-field admin-proof-search">
          Search by title
          <input className={control} type="search" value={query} onChange={event => changeFilters(category, status, event.target.value)} />
        </label>
        <label className="admin-field admin-proof-section">
          Website section
          <select className={control} value={category} onChange={event => changeFilters(event.target.value as DocumentCategory, status, query)}>
            {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button className={secondary + " admin-proof-filter-toggle"} type="button" aria-expanded={filtersExpanded}
          aria-controls="admin-proof-more-filters" onClick={() => setFiltersExpanded(value => !value)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filters{status && " (1)"}
        </button>
        <div className="admin-proof-more-filters" id="admin-proof-more-filters" data-expanded={filtersExpanded}>
          <label className="admin-field">
            Proof status
            <select className={control} value={status} onChange={event => changeFilters(category, event.target.value, query)}>
              <option value="">All</option>
              {Object.entries(proofStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {hasFilters && <button className={secondary} type="button" onClick={() => changeFilters(category, "", "")}>Clear filters</button>}
        </div>
      </fieldset>
      {subject && <div className="admin-surface flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
        <p><strong>Loan product</strong> {subjectLabel || "Selected loan"}</p>
        <button type="button" className={secondary} disabled={Boolean(working)} onClick={() => changeFilters(category, status, query, false, "", "")}>Show all loan products</button>
      </div>}
      {version && <div className="admin-header-actions text-sm">
        <span>Showing one linked document version</span>
        <button type="button" className={secondary} disabled={Boolean(working)} onClick={() => changeFilters(category, "", "")}>Show all versions</button>
      </div>}

      {failure && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">{failure}</p>}
      {!data && (failure
        ? <button className={secondary} type="button" onClick={() => { setFailure(""); setRefresh(value => value + 1); }}>Retry loading</button>
        : <AdminLoading label="Loading documents" />)}

      {data && <>
        {!data.network && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">Blockchain settings are incomplete. You can upload drafts while the network and publishing account are set up.</p>}
        <section className="admin-surface" aria-labelledby="admin-proof-versions">
          <header className="admin-panel-heading flex flex-wrap items-center justify-between gap-2">
            <h2 id="admin-proof-versions">Document versions</h2>
            {subjectDocuments.length > 0 && <p className="text-sm font-normal text-[var(--admin-muted)]" role="status">{displayed.length} of {subjectDocuments.length} versions</p>}
          </header>
          {displayed.length === 0 ? <AdminEmptyState>
            {subjectDocuments.length === 0 ? (subject ? "No PDFs have been uploaded for this loan." : "No PDFs have been uploaded for this section.") : "No document versions match these filters."}
            <span className="mt-3 block">
              {subjectDocuments.length === 0
                ? <button className={primary} type="button" disabled={Boolean(working)} onClick={openUpload}>Upload a PDF</button>
                : <button className={secondary} type="button" onClick={() => changeFilters(category, "", "")}>Clear filters</button>}
            </span>
          </AdminEmptyState> : <>
            <AdminTableScroll label="Document versions">
              <div className="admin-proof-rows">
            <div className="admin-proof-row admin-proof-table-heading" aria-hidden="true">
              <span>Document title</span><span>Version</span><span>Issue date</span><span>Proof status</span><span>Actions</span>
            </div>
            <ul className="admin-proof-list">
              {documentList.rows.map((document, index) => (
                <li key={document._id} className="admin-proof-record">
                  <div className="admin-proof-row">
                    <AdminRowLabel number={documentList.start + index + 1}>
                      <a href={document.fileUrl} target="_blank" rel="noreferrer" className="break-words font-semibold text-[var(--admin-navy)] underline underline-offset-4">
                        {document.title}<span className="sr-only"> (PDF, opens in a new tab)</span>
                      </a>
                    </AdminRowLabel>
                    <span className="admin-proof-list-meta"><span className="sr-only">Version </span>{document.version}</span>
                    <time className="admin-proof-list-meta" dateTime={document.issueDate}><span className="sr-only">Issued </span>
                      {Number.isFinite(Date.parse(document.issueDate)) ? issueDateFormat.format(new Date(document.issueDate)) : "Date unavailable"}
                    </time>
                    <ProofProgress key={document.transactionHash ?? ""} version={document} networkAvailable={Boolean(data.network)}
                      phase={working === document._id ? transactionPhase : undefined} />
                    <div className="admin-proof-row-actions">
                      {document.status === "pending" && <button className={primary} disabled={!data.network || Boolean(working)} type="button"
                        onClick={() => void updateDocument(document, "refresh")}>{working === document._id ? "Working…" : "Check confirmation"}</button>}
                      {(document.status === "draft" || document.status === "failed") && <button className={primary} disabled={!data.network || Boolean(working)} type="button"
                        onClick={() => void updateDocument(document, "publish")}>{working === document._id ? "Working…" : "Register proof with wallet"}</button>}
                    </div>
                  </div>
                  <details className="admin-proof-row-details" open={showRecovery === document._id || undefined}>
                    <summary>Details<span className="sr-only"> for {document.title}</span></summary>
                    <div className="admin-proof-details-content">
                      {document.transactionHash && <p className="min-w-0 break-all text-sm">Transaction hash <code className="admin-mono">{document.transactionHash}</code></p>}
                      <div className="admin-header-actions">
                        {document.explorerUrl && <a href={document.explorerUrl} target="_blank" rel="noreferrer" className={secondary}>
                          View transaction<span className="sr-only"> (opens in a new tab)</span>
                        </a>}
                        {document.status !== "confirmed" && <button className={secondary} disabled={!data.network || Boolean(working)} type="button"
                          aria-expanded={showRecovery === document._id} onClick={() => {
                            setShowRecovery(showRecovery === document._id ? "" : document._id);
                            setRecoveryHash(savedTransaction(document._id));
                          }}>Link existing transaction</button>}
                      </div>
                      {showRecovery === document._id && <form className="flex flex-wrap items-end gap-2"
                        onSubmit={event => { event.preventDefault(); void updateDocument(document, "recover"); }}>
                        <label className="admin-field flex-1 basis-48"><AdminFieldLabel>Transaction hash</AdminFieldLabel>
                          <input className={control} value={recoveryHash} onChange={event => setRecoveryHash(event.target.value)} required pattern="0[xX][0-9a-fA-F]{64}" />
                        </label>
                        <button className={secondary} disabled={Boolean(working)} type="submit">Check and link</button>
                      </form>}
                      {document.status === "confirmed" && !document.transactionHash && !document.explorerUrl &&
                        <p className="text-sm text-[var(--admin-muted)]">Transaction details are unavailable for this version.</p>}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
              </div>
            </AdminTableScroll>
            {documentList.pagination}
          </>}
        </section>

        {showUpload && <AdminDialog title="Upload an approved PDF" className="admin-upload-dialog" busy={working === "draft"}
          dirty={uploadDirty} onClose={() => { resetUpload(); changeFilters(category, status, query, false, version); }}>
          {closeEditor => <>
          <header className="admin-upload-dialog-heading">
            <h2 className="admin-page-title">Upload an approved PDF</h2>
            <p className="text-sm text-[var(--admin-muted)]">{documentCategories[category]}</p>
          </header>
          <form className="admin-upload-dialog-form" onSubmit={saveDraft} onChange={event => {
            const form = new FormData(event.currentTarget);
            setUploadFieldsDirty(["title", "issueDate", "publicFile"].some(field => Boolean(form.get(field))));
          }}>
            <div className="admin-upload-dialog-fields">
              <fieldset className="grid min-w-0 gap-4" disabled={Boolean(working)}>
                {hasListing && <label className="admin-field">
                  <AdminFieldLabel>{category === "auction-notices" ? "Auction listing" : "Loan product"}</AdminFieldLabel>
                  <select className={control} name="subjectId" required value={subjectId} onChange={event => { setSubjectId(event.target.value); setPreviousId(""); }}>
                    <option value="">Select a listing</option>
                    {data.listings.map(listing => <option key={listing.id} value={listing.id}>{listing.label}</option>)}
                  </select>
                </label>}
                <label className="admin-field">
                  Document history
                  <select className={control} value={previousId} onChange={event => setPreviousId(event.target.value)}>
                    <option value="">New document</option>
                    {previousVersions.map(document => <option key={document._id} value={document._id}>New version of {document.title} (v{document.version})</option>)}
                  </select>
                </label>
                <label className="admin-field"><AdminFieldLabel>Document title</AdminFieldLabel><input className={control} name="title" required maxLength={160} /></label>
                <label className="admin-field"><AdminFieldLabel>Issue date</AdminFieldLabel><input className={control} name="issueDate" type="date" required /></label>
                <AdminFileDrop label="Approved PDF file" required value={file} onChange={setFile} disabled={Boolean(working)} />
                <label className="flex items-start gap-2 text-sm text-slate-700">
                  <input className="mt-0.5 size-4 shrink-0" type="checkbox" name="publicFile" value="true" required />
                  <AdminFieldLabel>This PDF is approved for public distribution and contains no private customer information.</AdminFieldLabel>
                </label>
              </fieldset>
            </div>
            <footer className="admin-upload-dialog-footer">
              {uploadFailure && <p role="alert" className="text-sm text-red-900">{uploadFailure}</p>}
              <div className="admin-header-actions">
                {uploadDirty && <button className={secondary} disabled={Boolean(working)} type="button" onClick={closeEditor}>Cancel</button>}
                <button className={primary} disabled={Boolean(working)} type="submit">{working === "draft" ? "Uploading…" : "Save draft"}</button>
              </div>
            </footer>
          </form>
          </>}
        </AdminDialog>}
      </>}
    </div>
  );
}
