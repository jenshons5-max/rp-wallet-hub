import { AVATAR_ICONS } from '../lib/wallet-data';

export default function Avatar({ iconIndex, size = 38 }: { iconIndex: number; avatarType?: 'emoji' | 'image'; size?: number }) {
  const icon = AVATAR_ICONS[iconIndex % AVATAR_ICONS.length] ?? 'A';
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-[#2A2A2B] font-semibold text-[#ab9ff2]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
    >
      {icon}
    </span>
  );
}
