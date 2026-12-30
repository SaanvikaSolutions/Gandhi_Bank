import { useEffect, useState } from 'react';
import { getInterestRates, type InterestRatesData } from '../../services/interestRateService';

export function usePublicRateChart(refresh = false) {
  const [rates, setRates] = useState<InterestRatesData | null>();
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);

  function retry() {
    setRates(undefined);
    setFailed(false);
    setReload(value => value + 1);
  }

  useEffect(() => {
    let request: AbortController | undefined;

    async function loadRates() {
      request?.abort();
      const current = new AbortController();
      request = current;
      try {
        const { data } = await getInterestRates(current.signal);
        if (!current.signal.aborted) {
          setFailed(!data?.success);
          setRates(data?.success && !data.isSample ? data.data ?? null : null);
        }
      } catch {
        if (!current.signal.aborted) {
          setFailed(true);
          setRates(null);
        }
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
  }, [refresh, reload]);

  return { rates, failed, retry };
}

export function usePublicInterestRates(refresh = false) {
  return usePublicRateChart(refresh).rates;
}

// "Gold Loan", "gold loan " and "Gold Loans" are the same product
const loanName = (value: string) => value.trim().toLowerCase().replace(/s$/, '');

/** The rate set for this loan under Interest Rates > Loan Slabs in the admin panel, if any */
export function loanSlabRate(rates: InterestRatesData | null | undefined, title: string) {
  return rates?.loanRates?.find(row => loanName(row.type) === loanName(title))?.rate?.trim() || undefined;
}
