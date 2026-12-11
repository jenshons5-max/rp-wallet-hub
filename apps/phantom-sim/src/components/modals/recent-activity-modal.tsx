import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { formatDateTime, shortAddr } from '../../lib/format';

export default function RecentActivityModal({ onClose }: { onClose: () => void }) {
  const { transactions } = useWalletStore();
  return (
    <ModalShell title="Letzte Aktivitaet" onClose={onClose}>
      <div className="flex flex-col gap-2 p-5">
        {transactions.slice(0, 12).map((tx) => (
          <div key={tx.id} className="flex items-center gap-3 rounded-[16px] bg-[#1c1c1e] px-4 py-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#232323] text-[12px] font-bold text-[#ab9ff2]">
              {tx.type === 'receive' ? 'v' : tx.type === 'send' ? '^' : tx.type === 'swap' ? '<>' : '+'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-white">
                {tx.type === 'receive' ? 'Empfangen' : tx.type === 'send' ? 'Gesendet' : tx.type === 'swap' ? 'Getauscht' : 'Gekauft'}
                {tx.type === 'swap' && tx.toToken ? ` - ${tx.toToken}` : ` - ${tx.token}`}
              </div>
              <div className="text-[11px] text-[#7c7c7c]">{formatDateTime(tx.timestamp)} - {shortAddr(tx.type === 'send' ? tx.to : tx.from)}</div>
            </div>
            <span className="text-[13px] font-semibold text-white">
              {tx.type === 'send' ? '-' : '+'}{tx.amount} {tx.token}
            </span>
          </div>
        ))}
        {transactions.length === 0 && (
          <p className="rounded-[16px] bg-[#1c1c1e] px-4 py-8 text-center text-[13px] text-[#7c7c7c]">Keine Aktivitaet.</p>
        )}
      </div>
    </ModalShell>
  );
}
