import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import Avatar from '../avatar';
import { IconPlus, IconTrash, IconCopy, IconCheck } from '../ui/icons';

export default function AccountModal({ onClose }: { onClose: () => void }) {
  const { accounts, currentAccountIndex, switchAccount, addAccount, removeAccount, profile, cashBalance, getTotalBalance, baseCurrency } = useWalletStore();
  const [name, setName] = useState('');
  const [showNew, setShowNew] = useState(false);

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.walletAddress); toast.success('Adresse kopiert'); }
    catch { toast.error('Kopieren nicht moeglich'); }
  };

  return (
    <ModalShell title="Konten" onClose={onClose}>
      <div className="flex flex-col gap-3 p-5">
        <div className="rounded-[20px] bg-[#1c1c1e] p-4">
          <div className="flex items-center gap-3">
            <Avatar iconIndex={profile.iconIndex} avatarType={profile.avatarType} size={44} />
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-white">{profile.username || 'Account 1'}</div>
              <div className="truncate text-[12px] text-[#7c7c7c]">{profile.walletAddress}</div>
            </div>
          </div>
          <button onClick={copy} className="mt-3 flex h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-[#232323] text-[13px] font-semibold text-white">
            <IconCopy size={16} /> Adresse kopieren
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="text-[11px] text-[#7c7c7c]">Gesamtwert</div>
              <div className="text-[15px] font-semibold text-white">{baseCurrency} {getTotalBalance().toFixed(2)}</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="text-[11px] text-[#7c7c7c]">Cash</div>
              <div className="text-[15px] font-semibold text-white">{baseCurrency} {cashBalance.toFixed(2)}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {accounts.map((account, index) => {
            const active = index === currentAccountIndex;
            return (
              <div key={account.id} className={`flex items-center gap-3 rounded-[18px] px-4 py-3 ${active ? 'bg-[#ab9ff2]/15 ring-1 ring-[#ab9ff2]' : 'bg-[#1c1c1e]'}`}>
                <Avatar iconIndex={account.avatarIconIndex} size={34} />
                <button onClick={() => { switchAccount(index); toast.success(`${account.name} aktiv`); onClose(); }} className="min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-1.5 text-[14px] font-semibold text-white">
                    {account.name}{active && <IconCheck size={14} className="text-[#ab9ff2]" />}
                  </div>
                  <div className="truncate text-[11px] text-[#7c7c7c]">{account.profile.walletAddress}</div>
                </button>
                {accounts.length > 1 && (
                  <button onClick={() => removeAccount(account.id)} aria-label="Entfernen" className="text-[#5f5f5f] active:text-[#F80633]">
                    <IconTrash size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {showNew ? (
          <div className="rounded-[18px] bg-[#1c1c1e] p-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Kontoname"
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[14px] text-white outline-none" />
            <div className="mt-2 flex gap-2">
              <button onClick={() => setShowNew(false)} className="h-[40px] flex-1 rounded-xl border border-white/10 text-[13px] font-semibold text-white">Abbrechen</button>
              <button onClick={() => { addAccount(name.trim() || undefined); setName(''); setShowNew(false); toast.success('Konto angelegt'); }}
                className="h-[40px] flex-1 rounded-xl bg-[#ab9ff2] text-[13px] font-bold text-black">Anlegen</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowNew(true)} className="flex h-[50px] items-center justify-center gap-2 rounded-2xl border border-dashed border-[#3a3a3a] text-[14px] font-semibold text-[#c9c0ff]">
            <IconPlus size={17} /> Konto hinzufuegen
          </button>
        )}
      </div>
    </ModalShell>
  );
}
