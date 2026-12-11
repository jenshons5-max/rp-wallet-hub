import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS } from '../../lib/wallet-data';
import TokenLogo from '../token-logo';
import { IconCopy, IconRefresh } from '../ui/icons';

export default function ReceiveModal({ onClose }: { onClose: () => void }) {
  const { profile, tokenBalances } = useWalletStore();
  const [symbol, setSymbol] = useState('SOL');
  const address = profile.walletAddress;

  const copy = async () => {
    try { await navigator.clipboard.writeText(address); toast.success('Adresse kopiert'); }
    catch { toast.error('Kopieren nicht moeglich'); }
  };

  return (
    <ModalShell title="Empfangen" onClose={onClose}>
      <div className="flex flex-col items-center gap-4 p-5">
        <div className="flex gap-2">
          {TOKENS.slice(0, 5).map((token) => (
            <button key={token.symbol} onClick={() => setSymbol(token.symbol)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${symbol === token.symbol ? 'bg-[#ab9ff2] text-black' : 'bg-[#232323] text-[#9a9a9a]'}`}>
              <TokenLogo token={token} size={18} />
              <span className="text-[12px] font-semibold">{token.symbol}</span>
            </button>
          ))}
        </div>

        <div className="flex size-[210px] items-center justify-center rounded-[24px] bg-white p-4">
          <QrCode value={address} />
        </div>

        <div className="w-full rounded-[18px] bg-[#1c1c1e] px-4 py-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Deine {symbol}-Adresse</div>
          <div className="mt-1 break-all text-[13px] text-white">{address}</div>
        </div>

        <div className="flex w-full gap-2">
          <button onClick={copy} className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#ab9ff2] text-[15px] font-bold text-black active:scale-[0.98]">
            <IconCopy size={17} /> Kopieren
          </button>
          <button onClick={() => toast.success('Adresse aktualisiert')} className="flex h-[48px] w-[110px] items-center justify-center gap-2 rounded-xl bg-[#232323] text-[15px] font-semibold text-white active:scale-[0.98]">
            <IconRefresh size={17} /> Neu
          </button>
        </div>

        <p className="text-center text-[11px] leading-relaxed text-[#6b6b6b]">
          Guthaben {symbol}: {(tokenBalances.find((b) => b.symbol === symbol)?.balance ?? 0).toFixed(4)}.
        </p>
      </div>
    </ModalShell>
  );
}

function QrCode({ value }: { value: string }) {
  const size = 25;
  const cells: boolean[] = [];
  for (let i = 0; i < size * size; i += 1) {
    const char = value.charCodeAt(i % value.length) || 1;
    const row = Math.floor(i / size);
    const col = i % size;
    const finder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    const inFinder = finder(row, col);
    const ring = (row % 7 === 0 || row % 7 === 6 || col % 7 === 0 || col % 7 === 6);
    cells.push(inFinder
      ? (row % 6 === 0 || col % 6 === 0 || (row > 1 && row < 5 && col > 1 && col < 5 && row % 2 === 0 && col % 2 === 0))
      : ((char * (i + 3)) % 5 < 2 && !ring));
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((on, i) => on ? (
        <rect key={i} x={i % size} y={Math.floor(i / size)} width="1" height="1" fill="#000000" />
      ) : null)}
    </svg>
  );
}
