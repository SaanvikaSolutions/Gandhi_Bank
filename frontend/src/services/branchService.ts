import API from "../api/api";

// Fetch all active branches for the public page or admin list
export interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  mail: string;
  workingDays: string;
  timings: string;
  city: string;
  ifsc: string;
  micr: string;
}

export const getBranches = (signal?: AbortSignal) =>
  API.get<Branch[] | { data: Branch[] }>("/about/branches", { signal });

// Fetch a single branch detail by ID
export const getBranch = (id: string) => 
  API.get(`/about/branches/${id}`);

// Create a new branch (Requires Admin Auth)
export const createBranch = (data: any) => 
  API.post("/about/branches", data);

// Update an existing branch (Requires Admin Auth)
export const updateBranch = (id: string, data: any) => 
  API.put(`/about/branches/${id}`, data);

// Delete a branch (Requires Admin Auth)
export const deleteBranch = (id: string) => 
  API.delete(`/about/branches/${id}`);
