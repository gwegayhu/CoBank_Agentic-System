export function AltaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg viewBox="0 0 36 28" className={compact ? 'w-6 h-5 shrink-0' : 'w-7 h-5 shrink-0'} fill="none" aria-hidden="true">
        <path d="M18 2L4 26H11.5L18 14L24.5 26H32L18 2Z" fill="#F2B705" />
        <path d="M18 11.5L12.5 22H16.5L18 18.8L19.5 22H23.5L18 11.5Z" fill="#FDE68A" />
      </svg>
      <div className="flex items-baseline gap-1 leading-none whitespace-nowrap">
        <span className="text-base font-bold tracking-tight text-white">ALTA</span>
        <span className="text-[11px] font-medium text-[#F5D06B]/85">Computec PLC</span>
      </div>
    </div>
  );
}

export function CbeAgenticBankMark({ light = true }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none min-w-0">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F2B705]/30 via-[#D4AF37]/20 to-[#6D3FD1]/35 border border-[#F2B705]/50 flex items-center justify-center shrink-0 shadow-xs">
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="cbeGlobe" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="52%" stopColor="#F2B705" />
              <stop offset="100%" stopColor="#C28800" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="11" stroke="url(#cbeGlobe)" strokeWidth="1.6" />
          <ellipse cx="16" cy="16" rx="5.5" ry="11" stroke="url(#cbeGlobe)" strokeWidth="1.3" />
          <path d="M6 12.5H26M6 19.5H26" stroke="url(#cbeGlobe)" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="16" cy="16" r="2.2" fill="#FDE68A" />
        </svg>
      </div>
      <div className="min-w-0 leading-tight">
        <div
          className={
            light
              ? 'text-[14.5px] font-bold tracking-tight text-white whitespace-nowrap truncate'
              : 'text-[14.5px] font-bold tracking-tight text-[#1E153B] whitespace-nowrap truncate'
          }
        >
          CBE Agentic Bank
        </div>
        <div
          className={
            light
              ? 'text-[10.5px] text-[#CFC7E6] tracking-wide whitespace-nowrap'
              : 'text-[10.5px] text-slate-500 tracking-wide whitespace-nowrap'
          }
        >
          Think · Act · Grow
        </div>
      </div>
    </div>
  );
}

export function AgenticBankMark({ light = true }: { light?: boolean }) {
  return <CbeAgenticBankMark light={light} />;
}
