import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import { AdminFilterChips, AdminRowLabel, useAdminRecords } from "../../components/admin/AdminRecords";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminFieldLabel, AdminRowActions, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Copy, ExternalLink, Plus, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { AdminFileDrop } from "../../components/admin/AdminFileDrop";
import {
  attachTransaction, createDocument, documentCategories, documentError, getAdminDocuments,
  getProofProgress, getPublishingTransaction, refreshTransaction, type DocumentCategory, type DocumentVersion, type ProofStage,
} from "../../../services/documentProofService";

const categories = Object.entries(documentCategories) as [DocumentCategory, string][];
type SectionFilter = DocumentCategory | "";
const control = "admin-control";
const primary = "admin-button admin-button-primary";
const secondary = "admin-button admin-button-outline";
const proofStatuses = { draft: "Draft", pending: "In progress", confirmed: "Published", failed: "Failed" };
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
  ready: { label: "Ready to confirm", next: "Select Confirm and publish to make this version public." },
  review: { label: "Action required", next: "Check confirmation for details or link a valid replacement transaction." },
};

function ProofProgress({ version, networkAvailable, phase, onStage }: {
  version: DocumentVersion; networkAvailable: boolean; phase?: TransactionPhase;
  onStage: (key: string, stage: ProofStage) => void;
}) {
  const { t } = useAdminLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<ProofStage>("pending");
  const [unavailable, setUnavailable] = useState(false);
  const live = version.status === "pending" && networkAvailable;
  const proofKey = version._id + ":" + (version.transactionHash ?? "");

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
        onStage(proofKey, next);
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
  }, [version._id, proofKey, live, onStage]);

  const current = live ? stage : version.status;
  const { label, next } = phase ? transactionPhases[phase] : proofStages[current];
  const hint = phase ? next : unavailable ? "Live status is temporarily unavailable. The page will retry." :
    version.status === "pending" && !networkAvailable ? "Blockchain settings are incomplete. Check again after setup." : next;
  return <div ref={container} className="admin-proof-status" aria-live="polite">
    <span className="admin-status" data-status={phase ? "pending" : current}>{t(label)}</span>
    {hint && <small className="admin-table-secondary admin-table-truncate" title={t(hint)}>{t(hint)}</small>}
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
  const category = categories.find(([value]) => value === requestedCategory)?.[0] ?? "";
  const requestedStatus = searchParams.get("status") ?? "";
  const status = Object.prototype.hasOwnProperty.call(proofStatuses, requestedStatus) ? requestedStatus : "";
  const query = searchParams.get("q") ?? "";

  const version = searchParams.get("version") ?? "";
  const subject = category === "loan-documents" ? searchParams.get("subject") ?? "" : "";

  function changeFilters(section: SectionFilter, nextStatus: string, nextQuery: string, upload = showUpload, selectedVersion = "", selectedSubject = subject) {
    const next = new URLSearchParams();
    if (section) next.set("section", section);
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
  category: SectionFilter;
  subject: string;
  status: string;
  query: string;
  version: string;
  showUpload: boolean;
  changeFilters: (section: SectionFilter, status: string, query: string, upload?: boolean, selectedVersion?: string, selectedSubject?: string) => void;
}) {
  const { t, locale } = useAdminLanguage();
  const issueDateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Kolkata" });
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminDocuments>>>();
  const [uploadCategory, setUploadCategory] = useState<SectionFilter>(category);
  const [uploadOptions, setUploadOptions] = useState<{
    category: DocumentCategory; data?: Awaited<ReturnType<typeof getAdminDocuments>>; error?: string;
  }>();
  const [uploadRetry, setUploadRetry] = useState(0);
  const [subjectId, setSubjectId] = useState(subject);
  const [file, setFile] = useState<File | null>(null);
  const [previousId, setPreviousId] = useState("");
  const [filtersExpanded, setFiltersExpanded] = useState(Boolean(status));
  const [uploadFieldsDirty, setUploadFieldsDirty] = useState(false);
  const uploadDirty = uploadFieldsDirty || Boolean(file || previousId) || uploadCategory !== category || subjectId !== subject;
  const [uploadFailure, setUploadFailure] = useState("");
  const [working, setWorking] = useState("");
  const [reviewDocument, setReviewDocument] = useState<DocumentVersion>();
  const [readyProofs, setReadyProofs] = useState<Record<string, boolean>>({});
  const onProofStage = useCallback((key: string, stage: ProofStage) => {
    const ready = stage === "ready";
    setReadyProofs(current => Boolean(current[key]) === ready ? current : { ...current, [key]: ready });
  }, []);
  const [transactionPhase, setTransactionPhase] = useState<TransactionPhase>();
  const [failure, setFailure] = useState("");
  const [expandedDocument, setExpandedDocument] = useState("");
  const [showRecovery, setShowRecovery] = useState("");
  const [recoveryHash, setRecoveryHash] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getAdminDocuments(category || undefined, controller.signal)
      .then(setData)
      .catch(error => {
        if (!controller.signal.aborted) setFailure(documentError(error, "The document list could not load."));
      });
    return () => controller.abort();
  }, [category, refresh]);

  useEffect(() => {
    if (!showUpload || !uploadCategory || uploadCategory === category) return;
    const controller = new AbortController();
    getAdminDocuments(uploadCategory, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setUploadOptions({ category: uploadCategory, data: result });
      })
      .catch(error => {
        if (!controller.signal.aborted) setUploadOptions({
          category: uploadCategory, error: documentError(error, "This section’s upload options could not load."),
        });
      });
    return () => controller.abort();
  }, [category, showUpload, uploadCategory, uploadRetry]);

  const optionsForSection = uploadOptions?.category === uploadCategory ? uploadOptions : undefined;
  const uploadData = uploadCategory === category ? data : optionsForSection?.data;
  const hasListing = uploadCategory === "auction-notices" || uploadCategory === "loan-documents";
  const documents = data?.data ?? [];
  const search = query.trim().toLowerCase();
  const subjectLabel = data?.listings.find(listing => listing.id === subject)?.label;
  const subjectDocuments = subject ? documents.filter(item => item.subjectId === subject) : documents;
  const displayed = subjectDocuments.filter(item => (!version || item._id === version) && (!status || item.status === status) && item.title.toLowerCase().includes(search));
  const documentList = useAdminRecords(displayed, [
    { label: "Document title", read: (item: DocumentVersion) => item.title },
    { label: "Website section", read: (item: DocumentVersion) => documentCategories[item.category] },
    { label: "Version", read: (item: DocumentVersion) => item.version },
    { label: "Issue date", read: (item: DocumentVersion) => item.issueDate },
    { label: "Proof status", read: (item: DocumentVersion) => proofStatuses[item.status] },
  ], { name: "Document versions", pageScope: JSON.stringify([category, subject, version, status, search]) });
  const latest = new Map<string, DocumentVersion>();
  for (const document of uploadCategory ? uploadData?.data ?? [] : []) {
    if (document.version > (latest.get(document.documentId)?.version ?? 0)) latest.set(document.documentId, document);
  }
  const previousVersions = Array.from(latest.values()).filter(document =>
    document.status === "confirmed" && (document.subjectId || "") === subjectId);

  function resetUpload() {
    setFile(null);
    setUploadCategory(category);
    setUploadOptions(undefined);
    setSubjectId(subject);
    setPreviousId("");
    setUploadFailure("");
    setUploadFieldsDirty(false);
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working || !uploadCategory || !uploadData) return;
    if (!file) {
      setUploadFailure("Choose an approved PDF to save the draft.");
      return;
    }
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("file", file);
    formData.set("category", uploadCategory);
    formData.set("previousId", previousId);
    setWorking("draft");
    setUploadFailure("");
    try {
      const document = await createDocument(formData);
      if (!category || document.category === category) setData(current => current && { ...current, data: [document, ...current.data] });
      documentList.resetPage();
      resetUpload();
      changeFilters(category ? document.category : "", status && status !== "draft" ? "" : status,
        document.title.toLowerCase().includes(search) ? query : "", false, "", subject === document.subjectId ? subject : "");
      toast.success(t("Draft uploaded"), { description: t("Register its proof to publish this version.") });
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
        toast.success(t("Proof confirmed. This version is now public."));
      } else if (updated.status === "failed") {
        toast.error(t("The transaction failed. You can register the proof again."));
      } else if (action === "refresh") {
        toast.info(t("The proof is still awaiting finality. Check again later."));
      } else {
        toast.info(t("Transaction linked. Follow its progress in the document list."));
      }
    } catch (error) {
      const fallback = error instanceof Error ? error.message : "The proof could not be updated.";
      toast.error(t(documentError(error, fallback)));
      const saved = attemptedHash || savedTransaction(document._id);
      if (saved) {
        setExpandedDocument(document._id);
        setShowRecovery(document._id);
        setRecoveryHash(saved);
      }
    } finally {
      setTransactionPhase(undefined);
      setWorking("");
    }
  }

  async function copyTransactionHash(hash: string) {
    try {
      await navigator.clipboard.writeText(hash);
      toast.success(t("Transaction hash copied."));
    } catch {
      toast.error(t("Could not copy the hash. Select and copy it from the details."));
    }
  }

  const openUpload = () => changeFilters(category, status, query, true, version);

  return (
    <div className="admin-page admin-proof-page">
      <AdminPageHeader title={t("Document Verification")}
        description={<p><AdminText text={"Publish approved PDFs and check their blockchain status."} /></p>}
        actions={<><Link className={secondary} to="/admin/activity-log"><AdminText text={"Activity Log"} /></Link>
        <button className={primary} type="button" disabled={!data || Boolean(working)} onClick={openUpload}>
          <Plus size={17} aria-hidden="true" /> <AdminText text={"Upload PDF"} />
        </button></>} />

      <fieldset className="admin-surface admin-proof-filters" aria-label={t("Document filters")} disabled={Boolean(working)}>
        <label className="admin-field admin-proof-search">
          <AdminText text={"Search by title"} />
          <input className={control} type="search" value={query} onChange={event => changeFilters(category, status, event.target.value)} />
        </label>
        <label className="admin-field admin-proof-section">
          <AdminText text={"Website section"} />
          <select className={control} value={category} onChange={event => changeFilters(event.target.value as SectionFilter, status, query)}>
            <option value=""><AdminText text={"All"} /></option>
            {categories.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </label>
        <button className={secondary + " admin-proof-filter-toggle"} type="button" aria-expanded={filtersExpanded}
          aria-controls="admin-proof-more-filters" onClick={() => setFiltersExpanded(value => !value)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> <AdminText text={"Filters"} />{status && " (1)"}
        </button>
        <div className="admin-proof-more-filters" id="admin-proof-more-filters" data-expanded={filtersExpanded}>
          <label className="admin-field">
            <AdminText text={"Proof status"} />
            <select className={control} value={status} onChange={event => changeFilters(category, event.target.value, query)}>
              <option value=""><AdminText text={"All"} /></option>
              {Object.entries(proofStatuses).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
            </select>
          </label>
        </div>
      </fieldset>
      <AdminFilterChips filters={[
        { label: "Search by title", value: query, remove: () => changeFilters(category, status, "", showUpload, version) },
        { label: "Website section", value: category ? t(documentCategories[category]) : "", remove: () => changeFilters("", status, query, showUpload, version, "") },
        { label: "Proof status", value: status ? t(proofStatuses[status as keyof typeof proofStatuses]) : "", remove: () => changeFilters(category, "", query, showUpload, version) },
        { label: "Loan product", value: subject ? subjectLabel || t("Selected loan") : "", remove: () => changeFilters(category, status, query, showUpload, version, "") },
        { label: "Version", value: version ? t("Linked version") : "", remove: () => changeFilters(category, status, query) },
      ]} clear={() => changeFilters("", "", "", showUpload, "", "")} />

      {failure && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">{t(failure)}</p>}
      {!data && (failure
        ? <button className={secondary} type="button" onClick={() => { setFailure(""); setRefresh(value => value + 1); }}><AdminText text={"Retry loading"} /></button>
        : <AdminLoading label="Loading documents" />)}

      {data && <>
        {!data.network && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950"><AdminText text={"Blockchain settings are incomplete. You can upload drafts while the network and publishing account are set up."} /></p>}
        <section className="admin-surface" aria-labelledby="admin-proof-versions">
          <header className="admin-panel-heading flex flex-wrap items-center justify-between gap-2">
            <h2 id="admin-proof-versions"><AdminText text={"Document versions"} /></h2>
            {subjectDocuments.length > 0 && <p className="text-sm font-normal text-[var(--admin-muted)]" role="status">
              {displayed.length === subjectDocuments.length ? `${displayed.length} ${displayed.length === 1 ? "version" : "versions"}` : `${displayed.length} of ${subjectDocuments.length} versions`}
            </p>}
          </header>
          {displayed.length === 0 ? <AdminEmptyState>
            {subjectDocuments.length === 0 ? (subject ? "No PDFs have been uploaded for this loan." : "No PDFs have been uploaded for this section.") : "No document versions match these filters."}
            <span className="mt-3 block">
              {subjectDocuments.length === 0
                ? <button className={primary} type="button" disabled={Boolean(working)} onClick={openUpload}><AdminText text={"Upload a PDF"} /></button>
                : <button className={secondary} type="button" onClick={() => changeFilters(category, "", "")}><AdminText text={"Clear filters"} /></button>}
            </span>
          </AdminEmptyState> : <>
            <AdminTableScroll label="Document versions" className="admin-proof-table-scroll">
              <table className="admin-data-table admin-proof-table" data-all-sections={!category}>
                <thead><tr>
                  {documentList.header("Document title")}
                  {!category && documentList.header("Website section", "admin-proof-section-col")}
                  {documentList.header("Version", "admin-proof-version-col admin-table-center")}
                  {documentList.header("Issue date", "admin-proof-date-col")}
                  {documentList.header("Proof status", "admin-proof-status-col")}
                  <th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
                </tr></thead>
                <tbody>{documentList.rows.map((document, index) => {
                  const expanded = expandedDocument === document._id;
                  const detailsId = `proof-details-${document._id}`;
                  const transactionHash = document.transactionHash;
                  return <Fragment key={document._id}>
                    <tr className="admin-proof-record" data-expanded={expanded}>
                      <td><AdminRowLabel number={documentList.start + index + 1}>
                        <a href={document.fileUrl} target="_blank" rel="noreferrer" title={document.title} className="admin-proof-title-link">
                          {document.title}<span className="sr-only"> <AdminText text={"(PDF, opens in a new tab)"} /></span>
                        </a>
                      </AdminRowLabel></td>
                      {!category && <td className="admin-proof-list-meta">{t(documentCategories[document.category])}</td>}
                      <td className="admin-table-center"><span className="admin-proof-version"><span className="sr-only"><AdminText text={"Version"} /> </span>{document.version}</span></td>
                      <td><time className="admin-proof-list-meta" dateTime={document.issueDate}>
                        {Number.isFinite(Date.parse(document.issueDate)) ? issueDateFormat.format(new Date(document.issueDate)) : t("Date unavailable")}
                      </time></td>
                      <td><ProofProgress key={document.transactionHash ?? ""} version={document} networkAvailable={Boolean(data.network)}
                        phase={working === document._id ? transactionPhase : undefined} onStage={onProofStage} /></td>
                      <td className="admin-table-actions"><AdminRowActions name={document.title}>
                        {document.status === "pending" && <Dropdown.Item disabled={!data.network || Boolean(working)}
                          onSelect={() => void updateDocument(document, "refresh")}>
                          {readyProofs[document._id + ":" + (document.transactionHash ?? "")] ? t("Confirm and publish") : t("Check confirmation")}
                        </Dropdown.Item>}
                        {(document.status === "draft" || document.status === "failed") && <Dropdown.Item disabled={!data.network || Boolean(working)}
                          onSelect={() => window.requestAnimationFrame(() => setReviewDocument(document))}><AdminText text={"Register proof with wallet"} /></Dropdown.Item>}
                        <Dropdown.Item onSelect={() => setExpandedDocument(expanded ? "" : document._id)}>
                          {t(expanded ? "Hide details" : "View details")}
                        </Dropdown.Item>
                      </AdminRowActions></td>
                    </tr>
                    {expanded && <tr className="admin-proof-details-row"><td colSpan={category ? 5 : 6}>
                      <div id={detailsId} className="admin-proof-details-content">
                        <dl className="admin-proof-data">
                          <div><dt><AdminText text={"PDF fingerprint"} /></dt><dd><code className="admin-mono">{document.fingerprint}</code></dd></div>
                          {transactionHash && <div><dt><AdminText text={"Transaction hash"} /></dt><dd><code className="admin-mono">{transactionHash}</code></dd></div>}
                        </dl>
                        <div className="admin-header-actions">
                          {transactionHash && <button className={secondary} type="button" onClick={() => void copyTransactionHash(transactionHash)}><Copy size={16} aria-hidden="true" /> <AdminText text={"Copy hash"} /></button>}
                          {document.explorerUrl && <a href={document.explorerUrl} target="_blank" rel="noreferrer" className={secondary}>
                            <AdminText text={"View transaction"} /> <ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
                          </a>}
                          {document.status !== "confirmed" && <button className={secondary} disabled={!data.network || Boolean(working)} type="button"
                            aria-expanded={showRecovery === document._id} onClick={() => {
                              setShowRecovery(showRecovery === document._id ? "" : document._id);
                              setRecoveryHash(savedTransaction(document._id));
                            }}><AdminText text={"Link existing transaction"} /></button>}
                        </div>
                        {showRecovery === document._id && <form className="flex flex-wrap items-end gap-2"
                          onSubmit={event => { event.preventDefault(); void updateDocument(document, "recover"); }}>
                          <label className="admin-field flex-1 basis-48"><AdminFieldLabel><AdminText text={"Transaction hash"} /></AdminFieldLabel>
                            <input className={control} value={recoveryHash} onChange={event => setRecoveryHash(event.target.value)} required pattern="0[xX][0-9a-fA-F]{64}" />
                          </label>
                          <button className={secondary} disabled={Boolean(working)} type="submit"><AdminText text={"Check and link"} /></button>
                        </form>}
                        {document.status === "confirmed" && !transactionHash && !document.explorerUrl &&
                          <p className="text-sm text-[var(--admin-muted)]"><AdminText text={"Transaction details are unavailable for this version."} /></p>}
                      </div>
                    </td></tr>}
                  </Fragment>;
                })}</tbody>
              </table>
            </AdminTableScroll>
            {documentList.pagination}
          </>}
        </section>

        {reviewDocument && <AdminDialog title={t("Review document proof")} className="admin-review-dialog" onClose={() => setReviewDocument(undefined)}>
          <header className="admin-upload-dialog-heading"><h2 className="admin-page-title"><AdminText text={"Review document proof"} /></h2></header>
          <div className="admin-review-body">
            <dl className="admin-publish-summary">
              <div><dt><AdminText text={"Document"} /></dt><dd>{reviewDocument.title}</dd></div>
              <div><dt><AdminText text={"Website section"} /></dt><dd>{documentCategories[reviewDocument.category]}</dd></div>
              <div><dt><AdminText text={"Version"} /></dt><dd>{reviewDocument.version}</dd></div>
            </dl>
            <p className="text-sm text-[var(--admin-muted)]"><AdminText text={"Your wallet will ask you to approve the transaction. You can publish this version after the network finalizes it."} /></p>
          </div>
          <footer className="admin-upload-dialog-footer"><div className="admin-header-actions">
            <button className={secondary} type="button" onClick={() => setReviewDocument(undefined)}><AdminText text={"Cancel"} /></button>
            <button className={primary} type="button" disabled={!data.network || Boolean(working)} onClick={() => {
              setReviewDocument(undefined);
              void updateDocument(reviewDocument, "publish");
            }}><AdminText text={"Continue to wallet"} /></button>
          </div></footer>
        </AdminDialog>}
        {showUpload && <AdminDialog title={t("Upload an approved PDF")} className="admin-upload-dialog" busy={working === "draft"}
          dirty={uploadDirty} onClose={() => { resetUpload(); changeFilters(category, status, query, false, version); }}>
          {closeEditor => <>
          <header className="admin-upload-dialog-heading">
            <h2 className="admin-page-title"><AdminText text={"Upload an approved PDF"} /></h2>
          </header>
          <form className="admin-upload-dialog-form" onSubmit={saveDraft} onChange={event => {
            const form = new FormData(event.currentTarget);
            setUploadFieldsDirty(["title", "issueDate", "publicFile"].some(field => Boolean(form.get(field))));
          }}>
            <div className="admin-upload-dialog-fields">
              <fieldset className="grid min-w-0 gap-4" disabled={Boolean(working)}>
                <label className="admin-field">
                  <AdminFieldLabel><AdminText text={"Website section"} /></AdminFieldLabel>
                  <select className={control} name="category" required value={uploadCategory} onChange={event => {
                    const next = event.target.value as SectionFilter;
                    setUploadCategory(next);
                    setUploadOptions(undefined);
                    setSubjectId(next === category ? subject : "");
                    setPreviousId("");
                    setUploadFailure("");
                  }}>
                    <option value=""><AdminText text={"Choose a section"} /></option>
                    {categories.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
                  </select>
                </label>
                {uploadCategory && !uploadData && (optionsForSection?.error ? <div className="space-y-2">
                  <p role="alert" className="text-sm text-red-900">{optionsForSection.error}</p>
                  <button className={secondary} type="button" onClick={() => { setUploadOptions(undefined); setUploadRetry(value => value + 1); }}><AdminText text={"Retry loading section"} /></button>
                </div> : <p role="status" className="text-sm text-[var(--admin-muted)]"><AdminText text={"Loading section options…"} /></p>)}
                {hasListing && <label className="admin-field">
                  <AdminFieldLabel><AdminText text={uploadCategory === "auction-notices" ? "Auction listing" : "Loan product"} /></AdminFieldLabel>
                  <select className={control} name="subjectId" required disabled={!uploadData} value={subjectId} onChange={event => { setSubjectId(event.target.value); setPreviousId(""); }}>
                    <option value="">{uploadData && !uploadData.listings.length ? "No listings available" : "Select a listing"}</option>
                    {uploadData?.listings.map(listing => <option key={listing.id} value={listing.id}>{listing.label}</option>)}
                  </select>
                </label>}
                <label className="admin-field">
                  <AdminText text={"Document history"} />
                  <select className={control} value={previousId} disabled={!uploadCategory || !uploadData} onChange={event => setPreviousId(event.target.value)}>
                    <option value=""><AdminText text={"New document"} /></option>
                    {previousVersions.map(document => <option key={document._id} value={document._id}><AdminText text={"New version of"} /> {document.title} (v{document.version})</option>)}
                  </select>
                </label>
                <label className="admin-field"><AdminFieldLabel><AdminText text={"Document title"} /></AdminFieldLabel><input className={control} name="title" required maxLength={160} /></label>
                <label className="admin-field"><AdminFieldLabel><AdminText text={"Issue date"} /></AdminFieldLabel><input className={control} name="issueDate" type="date" required /></label>
                <AdminFileDrop label="Approved PDF file" required value={file} onChange={setFile} disabled={Boolean(working)} />
                <label className="flex items-start gap-2 text-sm text-slate-700">
                  <input className="mt-0.5 size-4 shrink-0" type="checkbox" name="publicFile" value="true" required />
                  <AdminFieldLabel><AdminText text={"This PDF is approved for public distribution and contains no private customer information."} /></AdminFieldLabel>
                </label>
              </fieldset>
            </div>
            <footer className={"admin-upload-dialog-footer" + (uploadDirty ? " admin-mobile-save" : "")}>
              {uploadFailure && <p role="alert" className="text-sm text-red-900">{t(uploadFailure)}</p>}
              <div className="admin-header-actions">
                {uploadDirty && <button className={secondary} disabled={Boolean(working)} type="button" onClick={closeEditor}><AdminText text={"Cancel"} /></button>}
                <button className={primary} disabled={Boolean(working) || Boolean(uploadCategory && !uploadData)} type="submit"><AdminText text={working === "draft" ? "Uploading…" : "Save draft"} /></button>
              </div>
            </footer>
          </form>
          </>}
        </AdminDialog>}
      </>}
    </div>
  );
}
