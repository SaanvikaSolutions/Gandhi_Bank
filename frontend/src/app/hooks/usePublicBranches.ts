import { useEffect, useState } from 'react';
import { getBranches, type Branch } from '../../services/branchService';

export function usePublicBranches() {
  const [branches, setBranches] = useState<Branch[] | null>();

  useEffect(() => {
    const request = new AbortController();
    getBranches(request.signal).then(({ data }) => {
      const records = Array.isArray(data) ? data : data?.data;
      if (!request.signal.aborted) setBranches(Array.isArray(records) ? records : null);
    }).catch(() => {
      if (!request.signal.aborted) setBranches(null);
    });
    return () => request.abort();
  }, []);

  return branches;
}
