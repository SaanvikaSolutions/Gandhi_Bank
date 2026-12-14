import axios from "axios";
import API from "../api/api";

export const documentCategories = {
  "annual-reports": "Annual Reports",
  "auditors-reports": "Auditor’s Reports",
  "download-forms": "Download Forms",
  "auction-notices": "Auction Notices",
  "chairman-reports": "Chairman’s Reports",
  "loan-documents": "Loan Documents",
  "financial-statements": "Financial Statements",
  "interest-rates": "Interest Rates",
};

export type DocumentCategory = keyof typeof documentCategories;

export interface DocumentVersion {
  _id: string;
  documentId: string;
  category: DocumentCategory;
  version: number;
  subjectId?: string;
  title: string;
  issueDate: string;
  fileUrl: string;
  fingerprint: string;
  status: "draft" | "pending" | "confirmed" | "failed";
  transactionHash?: string;
  chainId?: number;
  publisher?: string;
  explorerUrl?: string;
  blockNumber?: number;
  registeredAt?: string;
}

interface LedgerNetwork {
  chainId: number;
  publisher: string;
}

interface DocumentAdminData {
  data: DocumentVersion[];
  listings: { id: string; label: string }[];
  network: LedgerNetwork | null;
}

const path = "/document-proofs";

export type ProofStage = DocumentVersion["status"] | "submitted" | "finalizing" | "ready" | "review";

export async function getProofProgress(id: string, signal: AbortSignal) {
  const response = await API.get<{ stage: ProofStage }>(`${path}/admin/${id}/progress`, { signal });
  return response.data.stage;
}

export async function getPendingProofSummary() {
  const response = await API.get<{ data: { category: DocumentCategory; count: number }[] }>(`${path}/admin/summary`);
  if (!Array.isArray(response.data?.data)) throw new Error("Invalid proof summary");
  return response.data.data;
}

export async function getPublicDocuments(category: DocumentCategory, subjectId: string | undefined, signal: AbortSignal) {
  const response = await API.get<{ data: DocumentVersion[] }>(path, { params: { category, subjectId }, signal });
  if (!Array.isArray(response.data?.data)) throw new Error("Invalid document response");
  return response.data.data;
}

export async function getConfirmedProof(id: string) {
  const response = await API.get<{ data: DocumentVersion }>(`${path}/${id}/verify`);
  if (!response.data?.data?.fingerprint) throw new Error("Invalid proof response");
  return response.data.data;
}

export async function getAdminDocuments(category: DocumentCategory | undefined, signal: AbortSignal): Promise<DocumentAdminData> {
  try {
    const response = await API.get<DocumentAdminData>(`${path}/admin`, { params: { category }, signal });
    if (!Array.isArray(response.data?.data) || !Array.isArray(response.data?.listings)) throw new Error("Invalid document response");
    return response.data;
  } catch (error) {
    if (category || !axios.isAxiosError(error) || error.response?.status !== 400 ||
      error.response.data?.message !== "Choose a valid document section.") throw error;

    // Older backends only accept a specific section on this endpoint.
    const categories = Object.keys(documentCategories) as DocumentCategory[];
    const sections = await Promise.all(categories.map(section => getAdminDocuments(section, signal)));
    const data = sections.flatMap(section => section.data)
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.version - a.version);
    return { data, listings: [], network: sections.find(section => section.network)?.network ?? null };
  }
}

export async function createDocument(form: FormData) {
  const response = await API.post<{ data: DocumentVersion }>(`${path}/admin`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}

export async function getPublishingTransaction(id: string) {
  const response = await API.get<LedgerNetwork & { input: string }>(`${path}/admin/${id}/transaction`);
  return response.data;
}

export async function attachTransaction(id: string, transactionHash: string) {
  const response = await API.put<{ data: DocumentVersion }>(`${path}/admin/${id}/transaction`, { transactionHash });
  return response.data.data;
}

export async function refreshTransaction(id: string) {
  const response = await API.post<{ data: DocumentVersion }>(`${path}/admin/${id}/refresh`);
  return response.data.data;
}

export function documentError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === "string") {
    return error.response.data.message;
  }
  return fallback;
}
