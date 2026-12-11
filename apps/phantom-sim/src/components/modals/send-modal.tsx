import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS, formatBalance, shortAddress } from '../../lib/wallet-data';
import TokenLogo from '../token-logo';
import { IconChevronDown, IconQr } from '../ui/icons';

export default function SendModal({ onClose }: { onClose: () => void }) {
  const { tokenBalances, customTokens, updateBalance, addTransaction, profile, recentAddresses, addRecentAddress, addressBook } = useWalletStore();
  const all = [...TOKENS, ...customTokens];

  const [symbol, setSymbol] = useState('SOL');
  const [amount, setAmount] = useState('');
  const [to, setTo] = useState('');
  const [picker, setPicker] = useState(false);

  const balance = tokenBalances.find((b) => b.symbol === symbol)?.balance ?? 0;
  const numeric = Number(amount.replace(',', '.')) || 0;
  const invalid = numeric <= 0 || numeric > balance || to.trim().length < 8;
  const contacts = [...addressBook, ...recentAddresses].slice(0, 5);

  const submit = () => {
    if (invalid) return;
    updateBalance(symbol, balance - numeric);
    addTransaction({ type: 'send', token: symbol, amount: numeric, status: 'confirmed', from: profile.walletAddress, to: to.trim() });
    addRecentAddress(to.trim());
    toast.success(`${numeric} ${symbol} gesendet`, { description: 'Transaktion bestaetigt' });
    onClose();
  };

  return (
    <>
      <ModalShell title="Senden" onClose={onClose}>
        <div className="flex flex-col gap-4 p-5">
          <div className="rounded-[20px] bg-[#1c1c1e] p-4">
            <div className="flex items-center justify-between text-[12px] text-[#8a8a8a]">
              <span>Betrag</span>
              <button onClick={() => setAmount(String(balance))} className="font-semibold text-[#ab9ff2]">Max</button>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0"
                className="min-w-0 flex-1 bg-transparent text-[30px] font-medium text-white outline-none" />
              <button onClick={() => setPicker(true)} className="flex items-center gap-2 rounded-full bg-[#232323] px-3 py-2">
                <TokenLogo token={all.find((t) => t.symbol === symbol) ?? TOKENS[0]} size={22} />
                <span className="text-[14px] font-semibold text-white">{symbol}</span>
                <IconChevronDown size={14} className="text-[#8a8a8a]" />
              </button>
            </div>
            <div className="mt-1 text-[12px] text-[#7c7c7c]">Verfuegbar: {formatBalance(balance)} {symbol}</div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Empfaenger</span>
            <div className="flex items-center gap-2">
              <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Adresse oder Kontakt"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[14px] text-white outline-none focus:border-[#ab9ff2]/50" />
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#1c1c1e] text-[#ab9ff2]"><IconQr size={18} /></span>
            </div>
          </label>

          {contacts.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Zuletzt verwendet</span>
              {contacts.map((entry) => (
                <button key={entry.address} onClick={() => setTo(entry.address)}
                  className="flex items-center justify-between rounded-xl bg-[#1c1c1e] px-4 py-3 text-left active:opacity-80">
                  <span className="text-[14px] font-semibold text-white">{entry.name}</span>
                  <span className="text-[12px] text-[#7c7c7c]">{shortAddress(entry.address)}</span>
                </button>
              ))}
            </div>
          )}

          <button onClick={submit} disabled={invalid}
            className="h-[52px] w-full rounded-2xl bg-[#ab9ff2] text-[16px] font-bold text-black disabled:opacity-40 active:scale-[0.98]">
            {numeric > balance ? 'Nicht genug Guthaben' : 'Senden'}
          </button>
          <p className="text-center text-[11px] text-[#6b6b6b]">Pruefe Adresse und Betrag vor dem Senden.</p>
        </div>
      </ModalShell>

      {picker && (
        <ModalShell title="Token waehlen" onClose={() => setPicker(false)}>
          <div className="flex flex-col p-3">
            {all.map((token) => (
              <button key={token.symbol} onClick={() => { setSymbol(token.symbol); setPicker(false); }}
                className="flex items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-white/5">
                <TokenLogo token={token} size={34} />
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-white">{token.name}</div>
                  <div className="text-[12px] text-[#7c7c7c]">{formatBalance(tokenBalances.find((b) => b.symbol === token.symbol)?.balance ?? 0)} {token.symbol}</div>
                </div>
              </button>
            ))}
          </div>
        </ModalShell>
      )}
    </>
  );
}
