import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  attachTransaction, createDocument, documentCategories, documentError, getAdminDocuments,
  getPublishingTransaction, refreshTransaction, type DocumentCategory, type DocumentVersion,
} from "../../../services/documentProofService";

const categories = Object.entries(documentCategories) as [DocumentCategory, string][];
const control = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900";
const primary = "rounded-md bg-[#0A2342] px-4 py-2 text-sm font-semibold text-white hover:bg-[#153B68] disabled:opacity-50";
const secondary = "rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0A2342] hover:bg-slate-50 disabled:opacity-50";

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
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("section");
  const category = categories.find(([value]) => value === requestedCategory)?.[0] ?? "annual-reports";
  return <DocumentProofAdminSection key={category} category={category} selectCategory={section => setSearchParams({ section })} />;
}

function DocumentProofAdminSection({ category, selectCategory }: {
  category: DocumentCategory;
  selectCategory: (category: DocumentCategory) => void;
}) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminDocuments>>>();
  const [subjectId, setSubjectId] = useState("");
  const [previousId, setPreviousId] = useState("");
  const [working, setWorking] = useState("");
  const [notice, setNotice] = useState("");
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
  const latest = new Map<string, DocumentVersion>();
  for (const document of documents) {
    if (document.version > (latest.get(document.documentId)?.version ?? 0)) latest.set(document.documentId, document);
  }
  const previousVersions = Array.from(latest.values()).filter(document =>
    document.status === "confirmed" && (document.subjectId || "") === subjectId);

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("category", category);
    formData.set("previousId", previousId);
    setWorking("draft");
    setFailure("");
    setNotice("");
    try {
      const document = await createDocument(formData);
      setData(current => current && { ...current, data: [document, ...current.data] });
      form.reset();
      setSubjectId("");
      setPreviousId("");
      setNotice("Draft uploaded. Register its proof to publish this version.");
    } catch (error) {
      setFailure(documentError(error, "The draft could not be saved. Try again."));
    } finally {
      setWorking("");
    }
  }

  async function updateDocument(document: DocumentVersion, action: "publish" | "refresh" | "recover") {
    let attemptedHash = "";
    setWorking(document._id);
    setFailure("");
    setNotice("");
    try {
      let updated: DocumentVersion;
      if (action === "refresh") {
        updated = await refreshTransaction(document._id);
      } else {
        attemptedHash = action === "recover" ? recoveryHash.trim() :
          savedTransaction(document._id) || await publishWithWallet(document._id);
        if (action === "publish") rememberTransaction(document._id, attemptedHash);
        updated = await attachTransaction(document._id, attemptedHash);
        setShowRecovery("");
      }
      rememberTransaction(document._id);
      setData(current => current && { ...current, data: current.data.map(item => item._id === updated._id ? updated : item) });
      setNotice(updated.status === "confirmed" ? "Proof confirmed. This version is now public." :
        updated.status === "failed" ? "The transaction failed. You can register the proof again." :
          "Transaction linked. Check confirmation after the network finalizes it.");
    } catch (error) {
      const fallback = error instanceof Error ? error.message : "The proof could not be updated.";
      setFailure(documentError(error, fallback));
      const saved = attemptedHash || savedTransaction(document._id);
      if (saved) {
        setShowRecovery(document._id);
        setRecoveryHash(saved);
      }
    } finally {
      setWorking("");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-[#0A2342]">Document Verification</h1>
        <p className="mt-1 text-sm text-slate-600">Publish approved public PDFs and manage their blockchain proofs.</p>
      </header>

      <div className="max-w-sm">
        <label htmlFor="proof-category" className="mb-1 block font-medium text-slate-800">Website section</label>
        <select id="proof-category" className={control} value={category} disabled={Boolean(working)} onChange={event => selectCategory(event.target.value as DocumentCategory)}>
          {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      <div aria-live="polite" className="space-y-1 text-sm">
        {failure && <p className="rounded-md bg-red-50 p-3 text-red-900">{failure}</p>}
        {notice && <p className="rounded-md bg-emerald-50 p-3 text-emerald-900">{notice}</p>}
      </div>
      {!data && (failure ? <button className={secondary} type="button" onClick={() => { setFailure(""); setRefresh(value => value + 1); }}>Retry loading</button> : <p role="status">Loading documents…</p>)}

      {data && <>
        {!data.network && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">Blockchain settings are incomplete. You can upload drafts while the network and publishing account are set up.</p>}
        <section className="rounded-md border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-[#0A2342]">Upload an approved PDF</h2>
          <form className="mt-4 grid gap-4" onSubmit={saveDraft}>
            <fieldset className="grid gap-4" disabled={Boolean(working)}>
              {hasListing && <label className="grid gap-1 font-medium">
                {category === "auction-notices" ? "Auction listing" : "Loan product"}
                <select className={control} name="subjectId" required value={subjectId} onChange={event => { setSubjectId(event.target.value); setPreviousId(""); }}>
                  <option value="">Select a listing</option>
                  {data.listings.map(listing => <option key={listing.id} value={listing.id}>{listing.label}</option>)}
                </select>
              </label>}
              <label className="grid gap-1 font-medium">
                Document history
                <select className={control} value={previousId} onChange={event => setPreviousId(event.target.value)}>
                  <option value="">New document</option>
                  {previousVersions.map(document => <option key={document._id} value={document._id}>New version of {document.title} (v{document.version})</option>)}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <label className="grid gap-1 font-medium">Document title<input className={control} name="title" required maxLength={160} /></label>
                <label className="grid gap-1 font-medium">Issue date<input className={control} name="issueDate" type="date" required /></label>
              </div>
              <label className="grid gap-1 font-medium">PDF file (up to 10 MB)<input className={control} name="file" type="file" accept="application/pdf,.pdf" required /></label>
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input className="mt-0.5 size-4 shrink-0" type="checkbox" name="publicFile" value="true" required />
                This PDF is approved for public distribution and contains no private customer information.
              </label>
              <button className={`${primary} justify-self-start`} type="submit">{working === "draft" ? "Uploading…" : "Save draft"}</button>
            </fieldset>
          </form>
        </section>

        <section className="rounded-md border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-[#0A2342]">Document versions</h2>
          {documents.length === 0 && <p className="mt-3 text-sm text-slate-600">No PDFs have been uploaded for this section.</p>}
          <ul className="mt-2 divide-y divide-slate-200">
            {documents.map(document => (
              <li className="py-4" key={document._id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <a href={document.fileUrl} target="_blank" rel="noreferrer" className="break-words font-semibold text-[#0A2342] underline underline-offset-4">{document.title}</a>
                    <p className="mt-1 text-sm text-slate-700">{document.issueDate} · Version {document.version} · <span className="capitalize">{document.status}</span></p>
                    {document.explorerUrl && <a href={document.explorerUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm text-[#0A2342] underline">View transaction</a>}
                  </div>
                  {document.status !== "confirmed" && <div className="flex flex-wrap gap-2">
                    {document.status === "pending"
                      ? <button className={primary} disabled={!data.network || Boolean(working)} type="button" onClick={() => void updateDocument(document, "refresh")}>{working === document._id ? "Working…" : "Check confirmation"}</button>
                      : <button className={primary} disabled={!data.network || Boolean(working)} type="button" onClick={() => void updateDocument(document, "publish")}>{working === document._id ? "Working…" : "Register proof with wallet"}</button>}
                    <button className={secondary} disabled={!data.network || Boolean(working)} type="button" aria-expanded={showRecovery === document._id} onClick={() => {
                      setShowRecovery(showRecovery === document._id ? "" : document._id);
                      setRecoveryHash(savedTransaction(document._id));
                    }}>Link existing transaction</button>
                  </div>}
                </div>
                {showRecovery === document._id && <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void updateDocument(document, "recover"); }}>
                  <label className="grid min-w-0 flex-1 gap-1 font-medium">Transaction hash<input className={control} value={recoveryHash} onChange={event => setRecoveryHash(event.target.value)} required pattern="0[xX][0-9a-fA-F]{64}" /></label>
                  <button className={secondary} disabled={Boolean(working)} type="submit">Check and link</button>
                </form>}
              </li>
            ))}
          </ul>
        </section>
      </>}
    </div>
  );
}
