export function AltaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg viewBox="0 0 36 28" className={compact ? 'w-6 h-5 shrink-0' : 'w-7 h-5 shrink-0'} fill="none" aria-hidden="true">
        <path d="M18 2L4 26H11.5L18 14L24.5 26H32L18 2Z" fill="#F2B705" />
        <path d="M18 11.5L12.5 22H16.5L18 18.8L19.5 22H23.5L18 11.5Z" fill="#FDE68A" />
      </svg>
      <div className="flex items-baseline gap-1.5 leading-none whitespace-nowrap">
        <span className="text-sm font-bold tracking-tight text-white">ALTA Computec</span>
        <span className="text-[#F5D06B]/70">|</span>
        <span className="text-xs font-semibold text-[#F5D06B]">ALTA AI</span>
      </div>
    </div>
  );
}

export function CbeAgenticBankMark({ light = true }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none min-w-0">
      <img
        src="/assets/aistudio/image_51096244.png"
        alt="Commercial Bank of Ethiopia logo"
        className="w-10 h-10 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(242,183,5,0.35)]"
      />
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
              ? 'text-[10.5px] text-[#F5D06B]/90 tracking-wide whitespace-nowrap'
              : 'text-[10.5px] text-slate-500 tracking-wide whitespace-nowrap'
          }
        >
          Trust. Act. Grow.
        </div>
      </div>
    </div>
  );
}

export function AgenticBankMark({ light = true }: { light?: boolean }) {
  return <CbeAgenticBankMark light={light} />;
}
