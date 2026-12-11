import { TOKENS, type TokenInfo } from '../lib/wallet-data';

export default function TokenLogo({ token, size = 40, liveImage }: { token: TokenInfo; size?: number; liveImage?: string; priority?: boolean }) {
  const known = TOKENS.some((t) => t.symbol === token.symbol);
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white"
      style={{ width: size, height: size, background: token.color, fontSize: Math.round(size * 0.42) }}
    >
      {known ? (liveImage
        ? <img src={liveImage} alt={token.symbol} className="h-full w-full object-cover" />
        : token.icon)
        : token.symbol.slice(0, 2).toUpperCase()}
    </span>
  );
}
