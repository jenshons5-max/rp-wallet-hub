import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS } from '../../lib/wallet-data';
import { formatInCurrency } from '../../lib/format';
import { useLivePrices } from '../../lib/use-live-prices';
import TokenLogo from '../token-logo';
import { IconChevronDown } from '../ui/icons';

const PRESETS = [50, 100, 250, 500];

export default function BuyModal({ onClose }: { onClose: () => void }) {
  const { cashBalance, updateCashBalance, tokenBalances, updateBalance, addTransaction, baseCurrency, profile, customTokens } = useWalletStore();
  const { prices } = useLivePrices();
  const [mode, setMode] = useState<'cash' | 'crypto'>('cash');
  const [amount, setAmount] = useState('100');
  const [symbol, setSymbol] = useState('SOL');
  const [picker, setPicker] = useState(false);

  const numeric = Number(amount.replace(',', '.')) || 0;
  const price = prices[symbol]?.usd ?? TOKENS.find((t) => t.symbol === symbol)?.price ?? 0;
  const receive = price > 0 ? numeric / price : 0;

  const submit = () => {
    if (numeric <= 0) { toast.error('Betrag eingeben'); return; }
    if (mode === 'cash') {
      updateCashBalance(cashBalance + numeric);
      addTransaction({ type: 'buy', token: baseCurrency, amount: numeric, status: 'confirmed', from: 'Einzahlung', to: profile.walletAddress });
      toast.success('Cash eingezahlt', { description: formatInCurrency(numeric, baseCurrency) });
    } else {
      const current = tokenBalances.find((b) => b.symbol === symbol)?.balance ?? 0;
      updateBalance(symbol, current + receive);
      addTransaction({ type: 'buy', token: symbol, amount: Number(receive.toFixed(6)), status: 'confirmed', from: 'Kauf', to: profile.walletAddress });
      toast.success('Kauf ausgefuehrt', { description: `${receive.toFixed(4)} ${symbol} wurden gutgeschrieben.` });
    }
    onClose();
  };

  const options = [...TOKENS, ...customTokens];

  return (
    <>
      <ModalShell title="Kaufen / Cash" onClose={onClose}>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex rounded-full bg-[#1c1c1e] p-1">
            {([['cash', 'Cash einzahlen'], ['crypto', 'Krypto kaufen']] as const).map(([value, label]) => (
              <button key={value} onClick={() => setMode(value)}
                className={`h-[40px] flex-1 rounded-full text-[14px] font-semibold ${mode === value ? 'bg-[#ab9ff2] text-black' : 'text-[#9a9a9a]'}`}>
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-[20px] bg-[#1c1c1e] p-4">
            <div className="text-[12px] text-[#8a8a8a]">Betrag in {baseCurrency}</div>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0"
              className="mt-2 w-full bg-transparent text-[30px] font-medium text-white outline-none" />
            <div className="mt-3 flex gap-2">
              {PRESETS.map((preset) => (
                <button key={preset} onClick={() => setAmount(String(preset))}
                  className="flex-1 rounded-full bg-[#232323] py-2 text-[13px] font-semibold text-white">
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {mode === 'crypto' && (
            <div className="rounded-[20px] bg-[#1c1c1e] p-4">
              <div className="text-[12px] text-[#8a8a8a]">Du erhaeltst</div>
              <div className="mt-2 flex items-center gap-3">
                <div className="min-w-0 flex-1 truncate text-[26px] font-medium text-white">{receive ? receive.toFixed(6) : '0'}</div>
                <button onClick={() => setPicker(true)} className="flex items-center gap-2 rounded-full bg-[#232323] px-3 py-2">
                  <TokenLogo token={options.find((t) => t.symbol === symbol) ?? TOKENS[0]} size={22} />
                  <span className="text-[14px] font-semibold text-white">{symbol}</span>
                  <IconChevronDown size={14} className="text-[#8a8a8a]" />
                </button>
              </div>
              <div className="mt-1 text-[12px] text-[#7c7c7c]">Kurs: {formatInCurrency(price, baseCurrency)} pro {symbol}</div>
            </div>
          )}

          <div className="rounded-[18px] bg-[#1c1c1e] px-4 py-3 text-[12px] text-[#8a8a8a]">
            <div className="flex justify-between"><span>Cash-Guthaben</span><span>{formatInCurrency(cashBalance, baseCurrency)}</span></div>
            <div className="mt-1.5 flex justify-between"><span>Gebuehren</span><span>keine</span></div>
          </div>

          <button onClick={submit} className="h-[52px] w-full rounded-2xl bg-[#ab9ff2] text-[16px] font-bold text-black active:scale-[0.98]">
            {mode === 'cash' ? 'Einzahlen' : 'Kaufen'}
          </button>
          <p className="text-center text-[11px] text-[#6b6b6b]">Der Betrag wird deinem Guthaben gutgeschrieben.</p>
        </div>
      </ModalShell>

      {picker && (
        <ModalShell title="Token waehlen" onClose={() => setPicker(false)}>
          <div className="flex flex-col p-3">
            {options.map((token) => (
              <button key={token.symbol} onClick={() => { setSymbol(token.symbol); setPicker(false); }}
                className="flex items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-white/5">
                <TokenLogo token={token} size={34} />
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-white">{token.name}</div>
                  <div className="text-[12px] text-[#7c7c7c]">{token.symbol}</div>
                </div>
                <span className="text-[13px] text-[#8a8a8a]">{formatInCurrency(prices[token.symbol]?.usd ?? token.price, baseCurrency)}</span>
              </button>
            ))}
          </div>
        </ModalShell>
      )}
    </>
  );
}
