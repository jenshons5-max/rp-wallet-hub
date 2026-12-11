import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS } from '../../lib/wallet-data';
import { formatInCurrency } from '../../lib/format';
import { useLivePrices } from '../../lib/use-live-prices';
import TokenLogo from '../token-logo';
import { IconTrending } from '../ui/icons';

export default function TradeModal({ onClose }: { onClose: () => void }) {
  const { tokenBalances, baseCurrency, addTransaction, profile, cashBalance, updateCashBalance, updateBalance } = useWalletStore();
  const { prices } = useLivePrices();

  const rows = TOKENS.slice(0, 6).map((token) => {
    const price = prices[token.symbol]?.usd ?? token.price;
    const balance = tokenBalances.find((b) => b.symbol === token.symbol)?.balance ?? 0;
    const change = prices[token.symbol]?.usd_24h_change ?? 0;
    return { token, price, balance, change, value: balance * price };
  }).sort((a, b) => b.value - a.value);

  const buyOne = (symbol: string, price: number) => {
    if (price <= 0) return;
    if (cashBalance < price) { toast.error('Nicht genug Cash'); return; }
    const current = tokenBalances.find((b) => b.symbol === symbol)?.balance ?? 0;
    updateCashBalance(cashBalance - price);
    updateBalance(symbol, current + 1);
    addTransaction({ type: 'buy', token: symbol, amount: 1, status: 'confirmed', from: 'Cash', to: profile.walletAddress });
    toast.success(`1 ${symbol} gekauft`, { description: formatInCurrency(price, baseCurrency) });
  };

  return (
    <ModalShell title="Handeln" onClose={onClose}>
      <div className="flex flex-col gap-3 p-5">
        <div className="rounded-[18px] bg-[#1c1c1e] px-4 py-3">
          <div className="text-[11px] uppercase tracking-widest text-[#5C5D7A]">Cash zum Kaufen</div>
          <div className="mt-0.5 text-[20px] font-semibold text-white">{formatInCurrency(cashBalance, baseCurrency)}</div>
        </div>

        {rows.map(({ token, price, balance, change, value }) => (
          <div key={token.symbol} className="flex items-center gap-3 rounded-[18px] bg-[#1c1c1e] px-4 py-3.5">
            <TokenLogo token={token} size={38} liveImage={prices[token.symbol]?.image} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold text-white">{token.name}</div>
              <div className="text-[12px] text-[#7c7c7c]">{balance.toFixed(4)} {token.symbol}</div>
            </div>
            <div className="text-right">
              <div className="text-[13px] font-semibold text-white">{formatInCurrency(price, baseCurrency)}</div>
              <div className={`text-[12px] font-semibold ${change >= 0 ? 'text-[#4FE862]' : 'text-[#ff3b30]'}`}>
                {change >= 0 ? '+' : ''}{change.toFixed(2)}%
              </div>
            </div>
            <button onClick={() => buyOne(token.symbol, price)}
              className="ml-1 flex size-9 items-center justify-center rounded-full bg-[#ab9ff2] text-black active:scale-95">
              <IconTrending size={16} />
            </button>
          </div>
        ))}
        <p className="text-center text-[11px] text-[#6b6b6b]">Jeder Tipp kauft 1 Token aus dem Cash-Guthaben.</p>
      </div>
    </ModalShell>
  );
}
