import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react';
import { CAMPUS_ROUTES, CampusRoute, CampusSector } from '../data/routes';

interface SearchDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRoute: (route: CampusRoute) => void;
  selectedRouteId: string | null;
}

type SectorFilter = 'Todos' | CampusSector;

const SECTOR_FILTERS: { value: SectorFilter; label: string }[] = [
  { value: 'Todos', label: 'Todas (13)' },
  { value: 'Campus Central', label: 'Central' },
  { value: 'Campus Norte', label: 'Norte' },
  { value: 'Campus Poniente', label: 'Poniente' },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function SearchDirectoryModal({
  isOpen,
  onClose,
  onSelectRoute,
  selectedRouteId,
}: SearchDirectoryModalProps) {
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<SectorFilter>('Todos');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const filteredRoutes = useMemo(() => {
    const normalizedQuery = normalizeText(query);

    return CAMPUS_ROUTES.filter((route) => {
      const matchesSector =
        sectorFilter === 'Todos' || route.sector === sectorFilter;
      if (!matchesSector) return false;
      if (!normalizedQuery) return true;

      const searchable = normalizeText(
        [
          route.destination,
          route.building,
          route.sector,
          route.mapNumber,
          ...route.keywords,
        ].join(' ')
      );
      return searchable.includes(normalizedQuery);
    });
  }, [query, sectorFilter]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscador de salas y edificios UAH"
      className="fixed inset-0 z-50 bg-white flex flex-col"
    >
      {/* Panel 2 Header */}
      <div className="border-b border-neutral-200 bg-white shrink-0">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Volver al mapa"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-neutral-800 hover:bg-neutral-100 active:scale-[0.97] transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h2 className="font-uah-sans text-base font-bold tracking-tight text-neutral-950 truncate">
            Orienta UAH
          </h2>

          <div className="w-11" aria-hidden="true" />
        </div>
      </div>

      {/* Search Input & Sector Filter */}
      <div className="border-b border-neutral-200 bg-neutral-50/70 shrink-0">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-neutral-500 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="w-px h-5 bg-neutral-300 absolute left-10 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar sala, edificio o N° de mapa (ej. Salas E, 11)"
              aria-label="Buscador de salas o edificios"
              className="w-full h-12 pl-13 pr-11 rounded-xl bg-white border border-neutral-300 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Limpiar búsqueda"
                className="min-h-[44px] min-w-[44px] absolute right-0.5 flex items-center justify-center text-neutral-500 hover:text-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Interactive Sector Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtrar por campus"
            className="flex items-center gap-1 p-1 bg-neutral-200/70 rounded-xl overflow-x-auto"
          >
            {SECTOR_FILTERS.map((tab) => {
              const active = sectorFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSectorFilter(tab.value)}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-neutral-950 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 13 Registered Rooms Directory List */}
      <div className="flex-1 overflow-y-auto uah-scroll bg-white">
        <div className="max-w-2xl mx-auto px-4 py-3">
          {filteredRoutes.length === 0 ? (
            <div className="py-12 px-4 text-center border border-neutral-200 rounded-2xl bg-neutral-50 mt-2">
              <p className="text-sm font-semibold text-neutral-950 mb-1">
                No se encontraron resultados
              </p>
              <p className="text-xs text-neutral-600 mb-5 max-w-xs mx-auto leading-relaxed">
                No hay una sala o edificio registrado con «{query}». Revisa la
                lista de los 13 destinos disponibles del piloto.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSectorFilter('Todos');
                  inputRef.current?.focus();
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F05032] text-white text-xs font-semibold hover:bg-[#d94226] active:scale-[0.98] transition-all"
              >
                Realizar nueva búsqueda
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100 border border-neutral-200 rounded-2xl overflow-hidden bg-white">
              {filteredRoutes.map((route) => {
                const isSelected = route.id === selectedRouteId;
                return (
                  <li key={route.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRoute(route);
                        onClose();
                      }}
                      className={`w-full min-h-[64px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors hover:bg-neutral-50 active:bg-neutral-100 ${
                        isSelected ? 'bg-[#F05032]/[0.04]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0 border ${
                            isSelected
                              ? 'bg-[#F05032] text-white border-[#F05032]'
                              : 'bg-neutral-100 text-neutral-900 border-neutral-200'
                          }`}
                        >
                          {route.mapNumber}
                        </span>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-neutral-950 truncate">
                            {route.destination}
                          </p>
                          <p className="text-xs text-neutral-500 truncate mt-0.5 tabular-nums">
                            <span>{route.building}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{route.sector}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{route.estimatedMinutes} min</span>
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#F05032]' : 'text-neutral-400'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
