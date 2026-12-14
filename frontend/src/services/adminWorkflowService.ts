import API from "../api/api";
import type { DocumentCategory } from "./documentProofService";

export type WorkItem = {
  kind: "enquiry" | "application" | "proof";
  title: string;
  detail?: string;
  category?: DocumentCategory;
  date?: string;
  path: string;
};

export type AdminChange = { _id: string; area: string; action: string; actor: string; path?: string; createdAt: string };

export async function getAdminWorkItems() {
  const { data } = await API.get<{ data: WorkItem[] }>("/admin/work-items");
  if (!Array.isArray(data?.data)) throw new Error("Invalid work items");
  return data.data;
}

export async function getRecentAdminChanges(signal: AbortSignal) {
  const { data } = await API.get<{ data: AdminChange[] }>("/admin/recent-changes", { signal });
  if (!Array.isArray(data?.data)) throw new Error("Invalid recent changes");
  return data.data;
}
