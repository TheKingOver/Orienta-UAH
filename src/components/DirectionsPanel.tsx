import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Info,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import { CAMPUS_ROUTES, CampusRoute, FIXED_ORIGIN } from '../data/routes';
import { MapMode } from './ZoomableCampusMap';

interface DirectionsPanelProps {
  selectedRoute: CampusRoute | null;
  mode: MapMode;
  onOpenSearch: () => void;
  onSelectQuickRoute: (route: CampusRoute) => void;
  onShowRoute: () => void;
  onShowSector: () => void;
}

const QUICK_DESTINATIONS = ['RUT-01', 'RUT-09', 'RUT-10', 'RUT-11'];

export function DirectionsPanel({
  selectedRoute,
  mode,
  onOpenSearch,
  onSelectQuickRoute,
  onShowRoute,
  onShowSector,
}: DirectionsPanelProps) {
  const [showOriginNote, setShowOriginNote] = useState(false);

  // State 1: Initial / No room selected yet (CU-01 Paso 1)
  if (!selectedRoute || mode === 'idle') {
    const quickRoutes = CAMPUS_ROUTES.filter((r) =>
      QUICK_DESTINATIONS.includes(r.id)
    );

    return (
      <section
        aria-label="Indicaciones iniciales de orientación"
        className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#F05032]">
            Punto de partida fijo
          </p>
          <h1 className="font-uah-serif text-xl font-bold tracking-tight text-neutral-950">
            ¿Hacia dónde te diriges hoy?
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Todas las rutas comienzan desde la{' '}
            <strong className="font-semibold text-neutral-900">
              {FIXED_ORIGIN.name}
            </strong>{' '}
            ({FIXED_ORIGIN.address}).
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F05032] hover:bg-[#d94226] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>Buscar sala o edificio (13 rutas)</span>
        </button>

        <div className="pt-1 border-t border-neutral-100">
          <p className="text-xs font-medium text-neutral-500 mb-2">
            Accesos frecuentes
          </p>
          <div className="grid grid-cols-2 gap-2">
            {quickRoutes.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectQuickRoute(route)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 active:scale-[0.98] text-left transition-all flex items-center justify-between gap-2"
              >
                <span className="text-xs font-medium text-neutral-900 truncate">
                  {route.shortName}
                </span>
                <span className="text-[11px] font-semibold text-neutral-500 tabular-nums shrink-0">
                  N° {route.mapNumber}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // State 2: Sector Preview before route trace (CU-01 Paso 3-4 & CU-02)
  if (mode === 'sector') {
    return (
      <section
        aria-label="Resumen de ubicación de sala seleccionada"
        className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-neutral-500 tabular-nums">
              <span>{selectedRoute.sector}</span>
              <span aria-hidden="true"> · </span>
              <span>Mapa N° {selectedRoute.mapNumber}</span>
              <span aria-hidden="true"> · </span>
              <span>{selectedRoute.estimatedMinutes} min aprox.</span>
            </p>
            <h2 className="font-uah-serif text-xl font-bold tracking-tight text-neutral-950 leading-snug">
              {selectedRoute.destination}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700">
              {selectedRoute.building}
            </p>
          </div>
        </div>

        {/* Origin & Destination Summary */}
        <div className="bg-[#F7F6F3] border border-neutral-200/80 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex items-center gap-2.5 text-neutral-800">
            <MapPin className="w-4 h-4 text-[#1F3347] shrink-0" />
            <span>
              <strong className="font-semibold">Origen fijo:</strong>{' '}
              {FIXED_ORIGIN.name} (Metro Los Héroes)
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-800">
            <Compass className="w-4 h-4 text-[#F05032] shrink-0" />
            <span>
              <strong className="font-semibold">Cruce de calle:</strong>{' '}
              {selectedRoute.crossesStreet && selectedRoute.streetCrossed
                ? `Sí (${selectedRoute.streetCrossed})`
                : 'No, recorrido interior'}
            </span>
          </div>
        </div>

        {/* Primary CTA: CU-02 -> CU-03 */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onShowRoute}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F05032] hover:bg-[#d94226] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
          >
            <Navigation className="w-4 h-4 shrink-0" />
            <span>Ver recorrido</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 active:scale-[0.99] text-neutral-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Cambiar sala</span>
          </button>
        </div>
      </section>
    );
  }

  // State 3: Route Active with Written Step-by-Step Instructions (CU-03)
  return (
    <section
      aria-label="Indicaciones paso a paso del recorrido"
      className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-100">
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-neutral-500 tabular-nums">
            <span>{selectedRoute.sector}</span>
            <span aria-hidden="true"> · </span>
            <span>N° {selectedRoute.mapNumber}</span>
            <span aria-hidden="true"> · </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 inline" aria-hidden="true" />
              {selectedRoute.estimatedMinutes} min
            </span>
          </p>
          <h2 className="font-uah-serif text-lg sm:text-xl font-bold tracking-tight text-neutral-950 leading-snug">
            {selectedRoute.destination}
          </h2>
          <p className="text-xs text-neutral-600">{selectedRoute.building}</p>
        </div>

        <button
          type="button"
          onClick={onShowSector}
          className="min-h-[40px] px-3 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-800 whitespace-nowrap shrink-0 transition-colors"
        >
          Vista sector
        </button>
      </div>

      {/* Written Step-by-Step Directions */}
      {selectedRoute.steps.length > 0 ? (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-neutral-900">
            Indicaciones desde Entrada Alameda
          </h3>
          <ol className="space-y-2.5">
            {selectedRoute.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg bg-neutral-950 text-white text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600">
          Las indicaciones textuales no se encuentran disponibles para esta sala.
        </div>
      )}

      {/* Visual Reference Note */}
      {selectedRoute.visualReference && (
        <div className="bg-[#F7F6F3] border border-neutral-200/90 rounded-xl p-3 space-y-1">
          <p className="text-xs font-semibold text-neutral-900">
            Referencias visuales en el camino
          </p>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {selectedRoute.visualReference}
          </p>
        </div>
      )}

      {/* Origin Exception Note & Action Bar */}
      <div className="pt-2 border-t border-neutral-100 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => setShowOriginNote((v) => !v)}
          className="min-h-[36px] text-left text-xs text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1.5 transition-colors"
        >
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>¿Estás en otro punto del campus?</span>
        </button>

        {showOriginNote && (
          <p className="text-xs text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 leading-relaxed">
            Esta versión piloto contempla únicamente recorridos estandarizados
            desde la <strong>Entrada Principal (Alameda)</strong> sin
            seguimiento GPS de tu ubicación actual.
          </p>
        )}

        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 active:scale-[0.99] text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span>Consultar otra sala</span>
        </button>
      </div>
    </section>
  );
}
