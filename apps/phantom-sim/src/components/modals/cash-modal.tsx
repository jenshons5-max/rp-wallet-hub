import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { formatInCurrency } from '../../lib/format';

export default function CashModal({ onClose }: { onClose: () => void }) {
  const { cashBalance, updateCashBalance, baseCurrency, transactions, addTransaction, profile } = useWalletStore();
  const [amount, setAmount] = useState('50');
  const cashTx = transactions.filter((t) => t.token === baseCurrency).slice(0, 6);

  const move = (sign: 1 | -1) => {
    const numeric = Number(amount.replace(',', '.')) || 0;
    if (numeric <= 0) { toast.error('Betrag eingeben'); return; }
    if (sign === -1 && numeric > cashBalance) { toast.error('Nicht genug Cash'); return; }
    updateCashBalance(cashBalance + sign * numeric);
    addTransaction({
      type: sign === 1 ? 'buy' : 'send', token: baseCurrency, amount: numeric, status: 'confirmed',
      from: sign === 1 ? 'Einzahlung' : profile.walletAddress,
      to: sign === 1 ? profile.walletAddress : 'Auszahlung',
    });
    toast.success(sign === 1 ? 'Cash eingezahlt' : 'Cash ausgezahlt', { description: formatInCurrency(numeric, baseCurrency) });
  };

  return (
    <ModalShell title="Cash" onClose={onClose}>
      <div className="flex flex-col gap-4 p-5">
        <div className="rounded-[22px] bg-[#1c1c1e] p-5 text-center">
          <div className="text-[12px] uppercase tracking-widest text-[#5C5D7A]">Verfuegbar</div>
          <div className="mt-1 text-[36px] font-medium text-white">{formatInCurrency(cashBalance, baseCurrency)}</div>
        </div>

        <div className="rounded-[20px] bg-[#1c1c1e] p-4">
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0"
            className="w-full bg-transparent text-[26px] font-medium text-white outline-none" />
          <div className="mt-3 flex gap-2">
            {[25, 50, 100, 250].map((preset) => (
              <button key={preset} onClick={() => setAmount(String(preset))}
                className="flex-1 rounded-full bg-[#232323] py-2 text-[13px] font-semibold text-white">{preset}</button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => move(1)} className="h-[50px] flex-1 rounded-2xl bg-[#ab9ff2] text-[15px] font-bold text-black active:scale-[0.98]">Einzahlen</button>
          <button onClick={() => move(-1)} className="h-[50px] flex-1 rounded-2xl border border-white/10 text-[15px] font-semibold text-white active:scale-[0.98]">Auszahlen</button>
        </div>

        {cashTx.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Verlauf</div>
            {cashTx.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-xl bg-[#1c1c1e] px-4 py-3">
                <span className="text-[13px] text-white">{tx.type === 'buy' ? 'Einzahlung' : 'Auszahlung'}</span>
                <span className="text-[13px] font-semibold text-white">{formatInCurrency(tx.amount, baseCurrency)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
