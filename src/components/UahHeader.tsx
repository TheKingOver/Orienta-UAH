import { Search } from 'lucide-react';

interface UahHeaderProps {
  onOpenSearch: () => void;
  selectedDestination?: string | null;
}

export function UahHeader({ onOpenSearch, selectedDestination }: UahHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="font-uah-serif text-[26px] leading-none font-bold tracking-tight text-black select-none shrink-0">
            uah
          </span>
          <span className="font-uah-sans text-xl leading-none font-light text-black/80 select-none shrink-0">
            /
          </span>
          <div className="flex flex-col leading-tight min-w-0 pl-0.5">
            <span className="font-uah-sans text-[13px] font-semibold tracking-tight text-neutral-950 whitespace-nowrap truncate">
              Orienta UAH
            </span>
            <span className="font-uah-sans text-[10px] text-neutral-500 whitespace-nowrap truncate">
              Universidad Alberto Hurtado
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Buscar sala o edificio"
          className="lg:hidden min-h-[44px] min-w-[44px] px-3 flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 active:scale-[0.98] transition-all text-neutral-900 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F05032]"
        >
          <Search className="w-4 h-4 text-neutral-700 shrink-0" />
          <span>{selectedDestination ? 'Cambiar' : 'Buscar'}</span>
        </button>
      </div>
    </header>
  );
}
