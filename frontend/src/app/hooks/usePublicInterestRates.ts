import { useEffect, useState } from 'react';
import { getInterestRates, type InterestRatesData } from '../../services/interestRateService';

export function usePublicInterestRates(refresh = false) {
  const [rates, setRates] = useState<InterestRatesData | null>();

  useEffect(() => {
    let request: AbortController | undefined;

    async function loadRates() {
      request?.abort();
      const current = new AbortController();
      request = current;
      try {
        const { data } = await getInterestRates(current.signal);
        if (!current.signal.aborted) setRates(data?.success && !data.isSample ? data.data ?? null : null);
      } catch {
        if (!current.signal.aborted) setRates(null);
      }
    }

    function refreshVisibleRates() {
      if (!document.hidden) void loadRates();
    }

    void loadRates();
    if (!refresh) return () => request?.abort();

    window.addEventListener('focus', refreshVisibleRates);
    const timer = window.setInterval(refreshVisibleRates, 60_000);
    return () => {
      request?.abort();
      window.removeEventListener('focus', refreshVisibleRates);
      window.clearInterval(timer);
    };
  }, [refresh]);

  return rates;
}
