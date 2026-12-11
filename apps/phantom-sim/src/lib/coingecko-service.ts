import { TOKENS, getStaticPrices, type LivePrices } from './wallet-data';

export { getStaticPrices };

function buildIdMap(customMappings?: Record<string, string>): Record<string, string> {
  const map: Record<string, string> = {};
  for (const token of TOKENS) if (token.coingeckoId) map[token.symbol] = token.coingeckoId;
  if (customMappings) for (const [symbol, id] of Object.entries(customMappings)) map[symbol] = id;
  return map;
}

export async function fetchLivePrices(
  symbols?: string[],
  apiKey?: string,
  currency = 'usd',
  customMappings?: Record<string, string>,
  timeoutMs = 6000,
): Promise<LivePrices> {
  const idMap = buildIdMap(customMappings);
  const wanted = (symbols && symbols.length > 0 ? symbols : Object.keys(idMap)).filter((s) => idMap[s]);
  if (wanted.length === 0) return getStaticPrices();

  const ids = wanted.map((s) => idMap[s]).join(',');
  const base = apiKey ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3';
  const url = `${base}/coins/markets?vs_currency=${currency.toLowerCase()}&ids=${ids}&price_change_percentage=24h`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: apiKey ? { 'x-cg-pro-api-key': apiKey } : undefined,
    });
    if (!response.ok) throw new Error(`CoinGecko ${response.status}`);
    const rows = (await response.json()) as Array<{ id: string; current_price: number; price_change_percentage_24h: number | null; image?: string }>;

    const prices: LivePrices = {};
    for (const [symbol, id] of Object.entries(idMap)) {
      const row = rows.find((r) => r.id === id);
      if (!row) continue;
      prices[symbol] = { usd: row.current_price, usd_24h_change: row.price_change_percentage_24h ?? 0, image: row.image };
    }
    return Object.keys(prices).length > 0 ? prices : getStaticPrices();
  } finally {
    window.clearTimeout(timer);
  }
}

export interface TrendingToken { symbol: string; name: string; change: number; }

export async function fetchTrendingSolanaTokens(timeoutMs = 6000): Promise<TrendingToken[]> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('https://api.coingecko.com/api/v3/search/trending', { signal: controller.signal });
    if (!response.ok) throw new Error(`CoinGecko ${response.status}`);
    const data = (await response.json()) as { coins?: Array<{ item: { symbol: string; name: string; data?: { price_change_percentage_24h?: { usd?: number } } } }> };
    return (data.coins ?? []).slice(0, 8).map((c) => ({
      symbol: c.item.symbol.toUpperCase(),
      name: c.item.name,
      change: c.item.data?.price_change_percentage_24h?.usd ?? 0,
    }));
  } finally {
    window.clearTimeout(timer);
  }
}

export const FALLBACK_TRENDING: TrendingToken[] = [
  { symbol: 'SOL', name: 'Solana', change: 1.25 },
  { symbol: 'HYPE', name: 'Hyperliquid', change: 2.08 },
  { symbol: 'SUI', name: 'Sui', change: -0.72 },
  { symbol: 'DOGE', name: 'Dogecoin', change: 1.76 },
  { symbol: 'MON', name: 'Monad', change: 2.4 },
];
