import { useCallback, useEffect, useRef, useState } from 'react';
import { getStaticPrices, type LivePrices } from './wallet-data';
import { fetchLivePrices } from './coingecko-service';

const STORAGE_KEY = 'phantom_sim_live_prices';
const JITTER_MIN_PCT = 0.0002;
const JITTER_MAX_PCT = 0.0012;

function applyPriceJitter(anchor: LivePrices): LivePrices {
  const jittered: LivePrices = {};
  for (const symbol in anchor) {
    const entry = anchor[symbol];
    const magnitude = JITTER_MIN_PCT + Math.random() * (JITTER_MAX_PCT - JITTER_MIN_PCT);
    const sign = Math.random() < 0.5 ? -1 : 1;
    jittered[symbol] = { ...entry, usd: entry.usd * (1 + sign * magnitude) };
  }
  return jittered;
}

function readCache(): LivePrices | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LivePrices) : null;
  } catch {
    return null;
  }
}

function writeCache(prices: LivePrices) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
  } catch {
    /* localStorage kann voll oder gesperrt sein */
  }
}

export function useLivePrices(intervalMs = 30000, jitterMs = 10000) {
  const [prices, setPrices] = useState<LivePrices>(() => readCache() ?? getStaticPrices());
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [isLive, setIsLive] = useState(false);
  const anchorRef = useRef<LivePrices>(prices);

  const refetch = useCallback(async () => {
    try {
      const fresh = await fetchLivePrices();
      const merged = { ...getStaticPrices(), ...fresh };
      anchorRef.current = merged;
      setPrices(merged);
      setLastUpdated(Date.now());
      setIsLive(true);
      writeCache(merged);
    } catch {
      setIsLive(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
    const handle = window.setInterval(() => void refetch(), intervalMs);
    return () => window.clearInterval(handle);
  }, [refetch, intervalMs]);

  useEffect(() => {
    const handle = window.setInterval(() => {
      const anchor = anchorRef.current;
      if (anchor && Object.keys(anchor).length > 0) setPrices(applyPriceJitter(anchor));
    }, jitterMs);
    return () => window.clearInterval(handle);
  }, [jitterMs]);

  return { prices, lastUpdated, isLive, refetch };
}
