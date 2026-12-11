import React, { useMemo, useState } from 'react';
import { useWalletStore } from '../lib/wallet-store';
import { TOKENS, formatBalance } from '../lib/wallet-data';
import { formatInCurrency, formatTimeAgo, shortAddr } from '../lib/format';
import { useLivePrices } from '../lib/use-live-prices';
import TokenLogo from '../components/token-logo';
import { IconSend, IconSwap, IconReceive, IconCash, IconChevronRight, IconChevronDown, IconRefresh, IconEye, IconEyeOff } from '../components/ui/icons';

interface HomeProps {
  onOpenToken: (symbol: string) => void;
  onOpenModal: (kind: any) => void;
}

export default function HomePage({ onOpenToken, onOpenModal }: HomeProps) {
  const {
    walletName, tokenBalances, getTotalBalance, getTotalPnL, cashBalance, baseCurrency,
    customTokens, showBalances, toggleShowBalances, transactions, handleRefreshBoost, boostConfig,
  } = useWalletStore();
  const { prices, isLive, refetch } = useLivePrices();
  const [refreshing, setRefreshing] = useState(false);

  const allTokens = useMemo(() => [...TOKENS, ...customTokens], [customTokens]);
  const totalBalance = useMemo(() => getTotalBalance(prices), [prices, tokenBalances, cashBalance, customTokens]);
  const pnl = useMemo(() => getTotalPnL(prices), [prices, tokenBalances]);
  const positive = pnl.dollarChange >= 0;

  const sortedRows = useMemo(() => [...allTokens].sort((a, b) => {
    const aBal = tokenBalances.find((x) => x.symbol === a.symbol)?.balance ?? 0;
    const bBal = tokenBalances.find((x) => x.symbol === b.symbol)?.balance ?? 0;
    if (aBal > 0 && bBal === 0) return -1;
    if (aBal === 0 && bBal > 0) return 1;
    const aVal = aBal * (prices[a.symbol]?.usd ?? a.price);
    const bVal = bBal * (prices[b.symbol]?.usd ?? b.price);
    return bVal - aVal;
  }), [allTokens, tokenBalances, prices]);

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    handleRefreshBoost();
    await refetch();
    window.setTimeout(() => setRefreshing(false), 500);
  };

  const mask = (node: React.ReactNode) => (showBalances ? node : '••••••');

  return (
    <div className="flex flex-col pb-28">
      <div className="px-4">
        <div className="pb-4 pt-3">
          <button onClick={() => onOpenModal('account')} className="mb-1.5 flex items-center gap-1 text-[#A0A0A0] active:opacity-60">
            <span className="text-[17px] font-semibold">{walletName || 'Account 1'}</span>
            <IconChevronDown size={16} strokeWidth={2.5} />
          </button>

          <div className="flex items-end justify-between">
            <div className="text-white" style={{ fontSize: 44, lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: 500 }}>
              {mask(formatInCurrency(totalBalance, baseCurrency, 2))}
            </div>
            <div className="flex items-center gap-2 pb-1">
              <button onClick={toggleShowBalances} aria-label="Guthaben anzeigen" className="text-[#7a7a7a] active:opacity-60">
                {showBalances ? <IconEye size={19} /> : <IconEyeOff size={19} />}
              </button>
              <button onClick={refresh} aria-label="Aktualisieren" className={`text-[#7a7a7a] active:opacity-60 ${refreshing ? 'animate-spin' : ''}`}>
                <IconRefresh size={19} />
              </button>
            </div>
          </div>

          {totalBalance > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <span className="font-bold" style={{ color: positive ? '#4FE862' : '#F80633', fontSize: 16 }}>
                {mask(`${positive ? '+' : '-'}${formatInCurrency(Math.abs(pnl.dollarChange), baseCurrency)}`)}
              </span>
              <span className="rounded-sm font-bold" style={{ backgroundColor: positive ? '#4FE862' : '#F80633', color: '#000', fontSize: 14, padding: '1px 7px' }}>
                {positive ? '+' : ''}{pnl.percentChange.toFixed(2)}%
              </span>
              <span className="ml-1 text-[11px] text-[#5f5f5f]">{isLive ? 'Live-Kurse' : 'Offline-Kurse'}</span>
            </div>
          )}
        </div>

        <div className="mb-5 mt-1 grid grid-cols-4 gap-2.5">
          {[
            { label: 'Senden', icon: <IconSend size={22} />, action: () => onOpenModal('send') },
            { label: 'Tauschen', icon: <IconSwap size={22} />, action: () => onOpenModal('trade') },
            { label: 'Empfangen', icon: <IconReceive size={22} />, action: () => onOpenModal('receive') },
            { label: 'Kaufen', icon: <IconCash size={22} />, action: () => onOpenModal('buy') },
          ].map((item) => (
            <button key={item.label} onClick={item.action}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#232323] py-3.5 text-[#ac9cf2] active:scale-[0.93]">
              {item.icon}
              <span className="text-[11px] font-bold text-[#b4b4b4]">{item.label}</span>
            </button>
          ))}
        </div>

        <div onClick={() => onOpenModal('cash')}
          className="mb-5 flex cursor-pointer items-center justify-between rounded-[24px] bg-[#191919] px-6 py-4 active:scale-[0.98]">
          <div className="flex items-center gap-3">
            <span className="flex size-6 items-center justify-center rounded-full bg-[#4FE862]/15 text-[13px] text-[#4FE862]">$</span>
            <span className="text-[17px] font-medium text-white">Cash</span>
          </div>
          <span className="text-[17px] font-medium text-white">{mask(formatInCurrency(cashBalance, baseCurrency))}</span>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <button onClick={() => onOpenModal('manage-tokens')} className="flex items-center gap-0.5 active:opacity-60">
            <span className="text-xl font-semibold text-[#f3f3f3]">Token</span>
            <IconChevronRight size={20} strokeWidth={2.5} className="text-[#bcbcbc]" />
          </button>
        </div>

        <div className="flex flex-col gap-2 pb-4">
          {sortedRows.map((token) => {
            const balance = tokenBalances.find((b) => b.symbol === token.symbol)?.balance ?? 0;
            const price = prices[token.symbol]?.usd ?? token.price;
            const change = prices[token.symbol]?.usd_24h_change ?? 0;
            const usdValue = balance * price;
            const tokenPnl = usdValue - balance * (price / (1 + change / 100));
            const known = TOKENS.some((t) => t.symbol === token.symbol);

            return (
              <button key={token.symbol} onClick={() => onOpenToken(token.symbol)}
                className="flex w-full items-center gap-2 rounded-[20px] bg-[#191919] px-5 py-[10.5px] text-left active:scale-[0.97]">
                <TokenLogo token={token} size={40} liveImage={prices[token.symbol]?.image} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-1.5 text-[15px] font-semibold text-white">
                    {token.name}
                    {known && <span className="text-[11px] text-[#ab9ff2]">✓</span>}
                  </span>
                  <span className="-mt-0.5 text-[15px] text-[#A0A0A0]">
                    {formatBalance(balance)} {token.symbol.split('_')[0]}
                  </span>
                </div>
                <div className="flex shrink-0 flex-col text-right">
                  <span className="text-[16px] text-white">{mask(formatInCurrency(usdValue, baseCurrency))}</span>
                  <span className="-mt-0.5 text-[15px]" style={{ color: balance === 0 ? '#A0A0A0' : tokenPnl >= 0 ? '#4FE862' : '#FF453A' }}>
                    {balance === 0 ? formatInCurrency(0, baseCurrency) : mask(`${tokenPnl >= 0 ? '+' : '-'}${formatInCurrency(Math.abs(tokenPnl), baseCurrency)}`)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mb-3 mt-2 flex items-center justify-between">
          <span className="text-xl font-semibold text-[#f3f3f3]">Aktivitaet</span>
          <button onClick={() => onOpenModal('activity')} className="flex items-center text-[13px] font-semibold text-[#ab9ff2]">
            Alle <IconChevronRight size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-2 pb-6">
          {transactions.slice(0, 4).map((tx) => (
            <div key={tx.id} className="flex items-center gap-3 rounded-[18px] bg-[#191919] px-4 py-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#232323] text-[13px] font-bold text-[#ab9ff2]">
                {tx.type === 'receive' ? '↓' : tx.type === 'send' ? '↑' : tx.type === 'swap' ? '⇄' : '+'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-white">
                  {tx.type === 'receive' ? 'Empfangen' : tx.type === 'send' ? 'Gesendet' : tx.type === 'swap' ? 'Getauscht' : 'Gekauft'}
                  {tx.type === 'swap' && tx.toToken ? ` · ${tx.toToken}` : ` · ${tx.token}`}
                </div>
                <div className="text-[12px] text-[#7c7c7c]">{formatTimeAgo(tx.timestamp)} · {shortAddr(tx.type === 'send' ? tx.to : tx.from)}</div>
              </div>
              <span className="text-[14px] font-semibold text-white">
                {tx.type === 'send' ? '-' : '+'}{tx.amount} {tx.token}
              </span>
            </div>
          ))}
          {transactions.length === 0 && (
            <p className="rounded-[18px] bg-[#191919] px-4 py-6 text-center text-[13px] text-[#7c7c7c]">
              Noch keine Aktivitaet. Starte oben deinen ersten Empfang.
            </p>
          )}
        </div>

        {boostConfig.enabled && (
          <div className="mb-8 rounded-[18px] border border-[#ab9ff2]/30 bg-[#ab9ff2]/10 px-4 py-3 text-[12px] text-[#c9c0ff]">
            Guthaben-Boost aktiv fuer {boostConfig.tokenSymbol}
          </div>
        )}
      </div>
    </div>
  );
}
