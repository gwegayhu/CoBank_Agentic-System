export function AltaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg viewBox="0 0 36 28" className={compact ? 'w-6 h-5 shrink-0' : 'w-7 h-5 shrink-0'} fill="none" aria-hidden="true">
        <path d="M18 2L4 26H11.5L18 14L24.5 26H32L18 2Z" fill="#3998E8" />
        <path d="M18 11.5L12.5 22H16.5L18 18.8L19.5 22H23.5L18 11.5Z" fill="#93C5FD" />
      </svg>
      <div className="flex items-baseline gap-1 leading-none whitespace-nowrap">
        <span className="text-base font-bold tracking-tight text-white">ALTA</span>
        <span className="text-[11px] font-medium text-sky-200/80">Computec PLC</span>
      </div>
    </div>
  );
}

export function AgenticBankMark({ light = true }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400/25 via-blue-500/20 to-indigo-600/30 border border-sky-400/35 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="abStar" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60EFFF" />
              <stop offset="55%" stopColor="#3998E8" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <path
            d="M16 2C16.8 9.8 22.2 15.2 30 16C22.2 16.8 16.8 22.2 16 30C15.2 22.2 9.8 16.8 2 16C9.8 15.2 15.2 9.8 16 2Z"
            fill="url(#abStar)"
          />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" fillOpacity="0.92" />
        </svg>
      </div>
      <div className="min-w-0 leading-tight">
        <div className={light ? 'text-[17px] font-bold tracking-tight text-white whitespace-nowrap' : 'text-[17px] font-bold tracking-tight text-[#102F50] whitespace-nowrap'}>
          Agentic Bank
        </div>
        <div className={light ? 'text-[11px] text-sky-200/75 tracking-wide whitespace-nowrap' : 'text-[11px] text-slate-500 tracking-wide whitespace-nowrap'}>
          Think · Act · Grow
        </div>
      </div>
    </div>
  );
}
