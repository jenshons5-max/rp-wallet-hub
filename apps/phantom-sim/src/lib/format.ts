export function convertFromUsd(valueUsd: number, currency: string): number {
  const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 154, AUD: 1.55, CAD: 1.37, CNY: 7.24, INR: 83.5 };
  return valueUsd * (rates[currency] ?? 1);
}

export function currencySymbol(currency: string): string {
  const symbols: Record<string, string> = { USD: '$', EUR: 'E', GBP: 'P', JPY: 'Y', AUD: 'A$', CAD: 'C$', CNY: 'Y', INR: 'R' };
  return symbols[currency] ?? '$';
}

export function formatInCurrency(valueUsd: number, currency = 'USD', decimals = 2): string {
  const converted = convertFromUsd(valueUsd, currency);
  const symbol = currencySymbol(currency);
  let min = decimals;
  let max = decimals;
  if (converted > 0 && converted < 0.01) { min = 2; max = 8; }
  return `${symbol}${converted.toLocaleString('en-US', { minimumFractionDigits: min, maximumFractionDigits: max })}`;
}

export function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'gerade eben';
  if (minutes < 60) return `vor ${minutes} Min.`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `vor ${hours} Std.`;
  const days = Math.round(hours / 24);
  if (days < 30) return `vor ${days} Tg.`;
  return new Date(timestamp).toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function shortAddr(address: string): string {
  if (!address) return '';
  if (address.length <= 13) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
