import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconSearch, IconPlus } from './ui/icons';
import { useWalletStore } from '../lib/wallet-store';
import { FALLBACK_TRENDING, fetchTrendingSolanaTokens, type TrendingToken } from '../lib/coingecko-service';

const ACTION_ITEMS = [
  { label: 'Senden', kind: 'send', initialY: 220 },
  { label: 'Empfangen', kind: 'receive', initialY: 160 },
  { label: 'Cash einzahlen', kind: 'buy', initialY: 110 },
  { label: 'Tauschen', kind: 'trade', initialY: 70 },
];

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 20, mass: 1 };

export default function WalletFooterNavigation({ onOpenModal }: {
  activeRoute?: string;
  onNavigate?: (path: string) => void;
  onOpenModal?: (kind: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [trending, setTrending] = useState<TrendingToken[]>(FALLBACK_TRENDING);
  const { addCustomToken, customTokens } = useWalletStore();

  React.useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    void fetchTrendingSolanaTokens()
      .then((list) => { if (active && list.length > 0) setTrending(list); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [searchOpen]);

  const open = () => { setMenuOpen((v) => !v); if (searchOpen) setSearchOpen(false); };
  const closeAll = () => { setMenuOpen(false); setSearchOpen(false); };

  return (
    <>
      <AnimatePresence>
        {searchOpen && (
          <motion.div className="fixed bottom-0 left-0 right-0 z-[110] h-[100dvh] overflow-y-auto bg-black"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="mx-auto w-full max-w-[430px] pb-[110px] pt-8">
              <div className="flex items-center justify-between px-4">
                <span className="text-[19px] font-semibold text-white">Trending Token</span>
                <button onClick={closeAll} className="text-[14px] font-medium text-[#ab9ff2]">Abbrechen</button>
              </div>
              <div className="mt-4 flex flex-col gap-4 px-4">
                {trending.map((token) => (
                  <div key={token.symbol} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-[42px] items-center justify-center rounded-full bg-[#1c1c1e] text-[15px] font-bold text-white">
                        {token.symbol.slice(0, 3)}
                      </span>
                      <div className="flex flex-col">
                        <span className="max-w-[150px] truncate text-[16px] font-medium text-white">{token.name}</span>
                        <span className="text-[13px] text-[#888]">{token.symbol}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[14px] font-semibold ${token.change >= 0 ? 'text-[#4FE862]' : 'text-[#ff3b30]'}`}>
                        {token.change >= 0 ? '+' : ''}{token.change.toFixed(2)}%
                      </span>
                      <button
                        onClick={() => addCustomToken({
                          symbol: token.symbol, name: token.name, price: 0, decimals: 6,
                          defaultBalance: 0, color: '#2A2A2B', icon: token.symbol.slice(0, 1),
                        })}
                        disabled={customTokens.some((t) => t.symbol === token.symbol)}
                        className="flex h-[32px] items-center rounded-full border border-[#2b2b2b] bg-[#1c1c1e] px-3 text-[13px] font-semibold text-white disabled:opacity-40"
                      >
                        {customTokens.some((t) => t.symbol === token.symbol) ? 'Hinzugefuegt' : 'Hinzufuegen'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.div key="plus-menu" className="fixed inset-0 z-[999]">
            <motion.div className="absolute inset-0" onClick={closeAll}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ backgroundColor: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(18px)' }} />
            <div className="absolute right-5 flex flex-col items-end gap-6" style={{ bottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' }}>
              {ACTION_ITEMS.map((item) => (
                <motion.button key={item.kind}
                  onClick={() => { setMenuOpen(false); window.setTimeout(() => onOpenModal?.(item.kind), 180); }}
                  className="flex items-center gap-5 active:scale-95"
                  initial={{ y: item.initialY, opacity: 0, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: item.initialY * 0.5, opacity: 0, scale: 0.85 }}
                  transition={{ y: SPRING, scale: SPRING, opacity: { duration: 0.15 } }}>
                  <span className="text-[21px] font-semibold tracking-tight text-[#dedede]">{item.label}</span>
                  <span className="flex size-[48px] items-center justify-center rounded-full bg-[#AB9FF2] text-black">
                    <IconPlus size={24} strokeWidth={2.4} />
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-40 shrink-0 border-t border-white/5 bg-[#111111]/95 backdrop-blur-md">
        <nav className="mx-auto flex max-w-[430px] items-center gap-3 px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2">
          <button
            onClick={() => { setSearchOpen(true); setMenuOpen(false); }}
            className="flex h-[50px] flex-1 items-center gap-2.5 rounded-full border border-[#3a3a3a]/80 bg-[#343434]/80 px-4 active:scale-[0.98]"
          >
            <IconSearch size={20} className="text-white" />
            <span className="text-[16px] text-[#929292]">Phantom durchsuchen</span>
          </button>
          <button
            onClick={open}
            aria-label="Menue"
            className="flex size-[50px] shrink-0 items-center justify-center rounded-full transition-colors active:scale-95"
            style={{ backgroundColor: menuOpen || searchOpen ? '#222222' : '#AB9FF2', color: menuOpen || searchOpen ? '#999999' : '#000000' }}
          >
            <motion.span animate={{ rotate: menuOpen || searchOpen ? 45 : 0 }} transition={SPRING}>
              <IconPlus size={30} strokeWidth={1.6} />
            </motion.span>
          </button>
        </nav>
      </div>
    </>
  );
}
