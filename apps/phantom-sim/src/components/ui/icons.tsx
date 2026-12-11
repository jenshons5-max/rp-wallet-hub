type IconProps = { size?: number; strokeWidth?: number; className?: string; color?: string };

function base(path: React.ReactNode) {
  return function Icon({ size = 20, strokeWidth = 2, className, color }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? 'currentColor'}
        strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
        {path}
      </svg>
    );
  };
}

export const IconSend = base(<><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>);
export const IconReceive = base(<><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>);
export const IconSwap = base(<><path d="M3 8h14l-4-4" /><path d="M21 16H7l4 4" /></>);
export const IconBuy = base(<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>);
export const IconCash = base(<><circle cx="12" cy="12" r="9" /><path d="M12 7v10" /><path d="M9.5 9.5h5M9.5 14.5h5" /></>);
export const IconSearch = base(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>);
export const IconPlus = base(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
export const IconChevronRight = base(<path d="m9 6 6 6-6 6" />);
export const IconChevronLeft = base(<path d="m15 6-6 6 6 6" />);
export const IconChevronDown = base(<path d="m6 9 6 6 6-6" />);
export const IconClose = base(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>);
export const IconBell = base(<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>);
export const IconShield = base(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></>);
export const IconLayers = base(<><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>);
export const IconSliders = base(<><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" /><path d="M1 14h6M9 8h6M17 16h6" /></>);
export const IconLock = base(<><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>);
export const IconGlobe = base(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" /></>);
export const IconUsers = base(<><circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0" /><path d="M16 5.5a3.5 3.5 0 0 1 0 7" /><path d="M18 20a6 6 0 0 0-2-4.5" /></>);
export const IconTerminal = base(<><path d="m5 7 4 5-4 5" /><path d="M13 17h6" /></>);
export const IconHelp = base(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3" /><path d="M12 17h.01" /></>);
export const IconRefresh = base(<><path d="M21 12a9 9 0 1 1-2.6-6.4" /><path d="M21 3v6h-6" /></>);
export const IconEye = base(<><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>);
export const IconEyeOff = base(<><path d="M4 4l16 16" /><path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.3 4.1" /><path d="M6.2 7.4A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 3.6-.7" /></>);
export const IconCheck = base(<path d="m5 13 4.5 4.5L19 7" />);
export const IconTrending = base(<><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>);
export const IconQr = base(<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v3M14 20h6" /></>);
export const IconCopy = base(<><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></>);
export const IconTrash = base(<><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" /><path d="M9 7V4h6v3" /></>);
