export interface TokenInfo {
  symbol: string;
  name: string;
  price: number;
  decimals: number;
  defaultBalance: number;
  color: string;
  icon: string;
  logoUrl?: string;
  coingeckoId?: string;
  chainId?: string;
}

export interface TokenBalance { symbol: string; balance: number; }
export interface PriceData { usd: number; usd_24h_change: number; image?: string; }
export type LivePrices = Record<string, PriceData>;

export const TOKENS: TokenInfo[] = [
  { symbol: 'SOL', name: 'Solana', price: 130, decimals: 9, defaultBalance: 12.4, color: '#9945FF', icon: 'S', coingeckoId: 'solana' },
  { symbol: 'USDT', name: 'USDT', price: 1.0, decimals: 6, defaultBalance: 2450, color: '#26A17B', icon: '$', coingeckoId: 'tether', chainId: 'solana' },
  { symbol: 'USDC', name: 'USDC', price: 1, decimals: 6, defaultBalance: 830, color: '#2775CA', icon: '$', coingeckoId: 'usd-coin', chainId: 'solana' },
  { symbol: 'ETH', name: 'Ethereum', price: 3050, decimals: 18, defaultBalance: 0.62, color: '#627EEA', icon: 'E', coingeckoId: 'ethereum' },
  { symbol: 'BTC', name: 'Bitcoin', price: 83000, decimals: 8, defaultBalance: 0.021, color: '#F7931A', icon: 'B', coingeckoId: 'bitcoin' },
  { symbol: 'SUI', name: 'Sui', price: 2.5, decimals: 9, defaultBalance: 120, color: '#4DA2FF', icon: 'S', coingeckoId: 'sui' },
  { symbol: 'HYPE', name: 'Hyperliquid', price: 14, decimals: 8, defaultBalance: 34, color: '#00E5B4', icon: 'H', coingeckoId: 'hyperliquid' },
  { symbol: 'BNB', name: 'BNB', price: 590, decimals: 18, defaultBalance: 0, color: '#F3BA2F', icon: 'B', coingeckoId: 'binancecoin' },
  { symbol: 'AVAX', name: 'Avalanche', price: 22, decimals: 18, defaultBalance: 0, color: '#F80633', icon: 'A', coingeckoId: 'avalanche-2' },
  { symbol: 'LINK', name: 'Chainlink', price: 12, decimals: 18, defaultBalance: 0, color: '#2A5ADA', icon: 'L', coingeckoId: 'chainlink' },
  { symbol: 'UNI', name: 'Uniswap', price: 7, decimals: 18, defaultBalance: 0, color: '#FF007A', icon: 'U', coingeckoId: 'uniswap' },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.16, decimals: 8, defaultBalance: 0, color: '#C2A633', icon: 'D', coingeckoId: 'dogecoin' },
  { symbol: 'MATIC', name: 'Polygon', price: 0.35, decimals: 18, defaultBalance: 0, color: '#8247E5', icon: 'M', coingeckoId: 'matic-network' },
  { symbol: 'MON', name: 'Monad', price: 1.5, decimals: 18, defaultBalance: 0, color: '#836EF9', icon: 'M' },
];

export const TOKEN_MAP = TOKENS.reduce((acc, token) => { acc[token.symbol] = token; return acc; }, {} as Record<string, TokenInfo>);

export const DEFAULT_BALANCES: TokenBalance[] = TOKENS.map((t) => ({ symbol: t.symbol, balance: t.defaultBalance }));

export const STATIC_24H_CHANGES: Record<string, number> = {
  SOL: 1.25, USDT: 0.01, ETH: 0.64, BTC: 0.38, SUI: -0.72, MATIC: 1.14,
  HYPE: 2.08, BNB: 0.51, AVAX: -0.45, LINK: 0.89, UNI: 1.32, USDC: 0.01, DOGE: 1.76, MON: 2.4,
};

export const AVATAR_ICONS: string[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
];

export const CURRENCY_SYMBOLS: Record<string, string> = { USD: '$', EUR: 'E', GBP: 'P', JPY: 'Y', AUD: 'A$', CAD: 'C$', CNY: 'Y', INR: 'R' };
export const CURRENCY_RATES: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 154, AUD: 1.55, CAD: 1.37, CNY: 7.24, INR: 83.5 };

export function formatCurrency(value: number, currency: string = 'USD', decimals: number = 2): string {
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  let minDecimals = decimals;
  let maxDecimals = decimals;
  if (value > 0 && value < 0.01) { minDecimals = 2; maxDecimals = 8; }
  const formatted = value.toLocaleString('en-US', { minimumFractionDigits: minDecimals, maximumFractionDigits: maxDecimals });
  return `${symbol}${formatted}`;
}

export function formatBalance(value: number): string {
  if (value === 0) return '0';
  if (value >= 1) return value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
}

export function shortAddress(address: string, lead = 4, tail = 4): string {
  if (!address || address.length <= lead + tail + 3) return address;
  return `${address.slice(0, lead)}...${address.slice(-tail)}`;
}

export function generateRandomAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i += 1) result += chars.charAt(Math.floor(Math.random() * chars.length));
  return result;
}

export function getStaticPrices(): LivePrices {
  const prices: LivePrices = {};
  for (const token of TOKENS) {
    prices[token.symbol] = { usd: token.price, usd_24h_change: STATIC_24H_CHANGES[token.symbol] ?? 0 };
  }
  return prices;
}
