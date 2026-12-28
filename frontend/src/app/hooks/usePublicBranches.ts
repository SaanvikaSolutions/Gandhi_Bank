import { useEffect, useState } from 'react';
import { getBranches, type Branch } from '../../services/branchService';

export function usePublicBranchDirectory() {
  const [branches, setBranches] = useState<Branch[] | null>();
  const [reload, setReload] = useState(0);

  function retry() {
    setBranches(undefined);
    setReload(value => value + 1);
  }

  useEffect(() => {
    const request = new AbortController();
    getBranches(request.signal).then(({ data }) => {
      const records = Array.isArray(data) ? data : data?.data;
      if (!request.signal.aborted) setBranches(Array.isArray(records) ? records : null);
    }).catch(() => {
      if (!request.signal.aborted) setBranches(null);
    });
    return () => request.abort();
  }, [reload]);

  return { branches, retry };
}

export function usePublicBranches() {
  return usePublicBranchDirectory().branches;
}
