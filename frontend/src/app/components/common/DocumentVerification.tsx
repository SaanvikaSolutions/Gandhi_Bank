import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import {
  documentError,
  getConfirmedProof,
  getPublicDocuments,
  type DocumentCategory,
  type DocumentVersion,
} from "../../../services/documentProofService";
import { serif } from "./PageHero";

export function usePublishedDocuments(category: DocumentCategory, subjectId?: string) {
  const [result, setResult] = useState<{ key: string; documents: DocumentVersion[]; failed: boolean }>();
  const key = `${category}:${subjectId || ""}`;

  useEffect(() => {
    const controller = new AbortController();
    getPublicDocuments(category, subjectId, controller.signal)
      .then(documents => setResult({ key, documents, failed: false }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, documents: [], failed: true });
      });
    return () => controller.abort();
  }, [category, subjectId, key]);

  return result?.key === key ? result : undefined;
}

function VerificationRow({ document, current }: { document: DocumentVersion; current: boolean }) {
  const [message, setMessage] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const versionStatus = current ? (document.category === "interest-rates" ? "Latest registered" : "Current") : "Superseded";

  async function verify(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      setMessage("Choose a PDF no larger than 10 MB.");
      return;
    }
    if (!globalThis.crypto?.subtle) {
      setMessage("Open this page over HTTPS to verify the PDF.");
      return;
    }
    setIsChecking(true);
    setMessage("Checking the file and blockchain proof…");
    try {
      const bytes = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      const proof = await getConfirmedProof(document._id);
      setMessage(fingerprint === proof.fingerprint
        ? `This PDF matches registered version ${document.version}.${current ? "" : " A newer version is available."}`
        : `This PDF does not match registered version ${document.version}.`);
    } catch (error) {
      setMessage(documentError(error, "The document could not be verified. Try again."));
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="min-w-0 break-words font-semibold text-[#0A2342]">{document.title}</h3>
        <p className="text-sm text-slate-600">
          Issued {document.issueDate} · Version {document.version} · {versionStatus}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a className="font-semibold text-[#0A2342] underline underline-offset-4" href={document.fileUrl} target="_blank" rel="noreferrer">Open PDF</a>
        {document.explorerUrl && <a className="text-[#0A2342] underline underline-offset-4" href={document.explorerUrl} target="_blank" rel="noreferrer">View blockchain transaction</a>}
      </div>
      <details className="mt-3 text-sm text-slate-700">
        <summary className="w-fit cursor-pointer font-semibold text-[#0A2342]">Verify document</summary>
        <label className="mt-2 block font-medium" htmlFor={`verify-${document._id}`}>Choose your copy of this PDF</label>
        <input
          id={`verify-${document._id}`}
          className="mt-1 block max-w-full text-base file:mr-3 file:rounded-sm file:border-0 file:bg-[#0A2342] file:px-3 file:py-2 file:text-white"
          type="file"
          accept="application/pdf,.pdf"
          disabled={isChecking}
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void verify(file);
          }}
        />
        <p className="mt-2" role="status">{message}</p>
      </details>
      <details className="mt-2 text-sm text-slate-700">
        <summary className="w-fit cursor-pointer">Proof details</summary>
        <dl className="mt-2 break-all">
          <dt className="font-semibold">Document ID</dt><dd>{document.documentId}</dd>
          {document.registeredAt && <><dt className="mt-1 font-semibold">Blockchain registration (UTC)</dt><dd>{document.registeredAt.slice(0, 10)}</dd></>}
          <dt className="font-semibold">SHA-256 fingerprint</dt><dd>{document.fingerprint}</dd>
          <dt className="mt-1 font-semibold">Network ID</dt><dd>{document.chainId}</dd>
          <dt className="mt-1 font-semibold">Publisher</dt><dd>{document.publisher}</dd>
          <dt className="mt-1 font-semibold">Transaction</dt><dd>{document.transactionHash}</dd>
        </dl>
      </details>
    </li>
  );
}

export function VerifiedDocumentList({ documents }: { documents: DocumentVersion[] }) {
  const latest = new Map<string, number>();
  documents.forEach(document => latest.set(document.documentId, Math.max(document.version, latest.get(document.documentId) ?? 0)));

  return (
    <ul className="divide-y divide-[#0A2342]/10">
      {documents.map(document => (
        <VerificationRow key={document._id} document={document} current={latest.get(document.documentId) === document.version} />
      ))}
    </ul>
  );
}

export function DocumentVerification({ category, subjectId, title = "Verify published documents", description }: {
  category: DocumentCategory;
  subjectId?: string;
  title?: string;
  description?: string;
}) {
  const result = usePublishedDocuments(category, subjectId);
  return (
    <section className="mx-auto max-w-7xl px-6 py-10 md:px-10">
      <div className="border-y border-[#0A2342]/15">
        <h2 className={`${serif} flex items-center gap-3 pt-4 text-2xl font-medium text-[#0A2342]`}>
          <ShieldCheck aria-hidden="true" size={22} className="shrink-0 text-[#81601D]" />{title}
        </h2>
        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
        {!result && <p className="py-4 text-sm text-slate-600" role="status">Loading registered documents…</p>}
        {result?.failed && <p className="py-4 text-sm text-slate-600" role="status">Registered documents are temporarily unavailable.</p>}
        {result && !result.failed && !result.documents.length && <p className="py-4 text-sm text-slate-600">No registered documents are available in this section yet.</p>}
        {result && <VerifiedDocumentList documents={result.documents} />}
      </div>
    </section>
  );
}
