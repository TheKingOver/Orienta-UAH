import { useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { DirectionsPanel } from './components/DirectionsPanel';
import { SearchDirectoryModal } from './components/SearchDirectoryModal';
import { UahHeader } from './components/UahHeader';
import { MapMode, ZoomableCampusMap } from './components/ZoomableCampusMap';
import { CampusRoute } from './data/routes';
import { useCleanCampusMap } from './hooks/useCleanCampusMap';

export default function App() {
  const baseMapUrl = useCleanCampusMap();

  const [selectedRoute, setSelectedRoute] = useState<CampusRoute | null>(null);
  const [mapMode, setMapMode] = useState<MapMode>('idle');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSelectRoute = (route: CampusRoute) => {
    setSelectedRoute(route);
    setMapMode('sector');
  };

  const handleShowRoute = () => {
    if (!selectedRoute) return;
    setMapMode('route');
  };

  const handleShowSector = () => {
    if (!selectedRoute) return;
    setMapMode('sector');
  };

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-neutral-950 flex flex-col">
      <UahHeader
        onOpenSearch={() => setIsSearchOpen(true)}
        selectedDestination={selectedRoute?.destination ?? null}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 py-3.5 sm:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* Left / Top Column: Buscador + Interactive Map */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Panel 1 Buscador Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Abrir buscador de salas y edificios"
              className="w-full min-h-[48px] px-4 py-2.5 bg-white border border-neutral-300 hover:border-neutral-400 rounded-2xl shadow-xs flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F05032]"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Search
                  className="w-4 h-4 text-[#F05032] shrink-0"
                  aria-hidden="true"
                />
                <span
                  className={`text-sm truncate ${
                    selectedRoute
                      ? 'font-medium text-neutral-950'
                      : 'text-neutral-500'
                  }`}
                >
                  {selectedRoute
                    ? `${selectedRoute.destination} (N° ${selectedRoute.mapNumber})`
                    : 'Buscar sala, edificio o sector...'}
                </span>
              </span>

              <span className="text-xs font-medium text-neutral-500 flex items-center gap-1 shrink-0 whitespace-nowrap">
                <span>13 rutas</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            {/* Mapa principal del campus y las rutas */}
            <div className="h-[46vh] min-h-[320px] max-h-[480px] lg:h-[calc(100vh-160px)] lg:min-h-[540px] lg:max-h-[760px]">
              <ZoomableCampusMap
                baseMapUrl={baseMapUrl}
                selectedRoute={selectedRoute}
                mode={mapMode}
                onShowRoute={handleShowRoute}
              />
            </div>
          </div>

          {/* Right / Bottom Column: Indicaciones de la sala y la ruta por escrito */}
          <div className="lg:col-span-5">
            <DirectionsPanel
              selectedRoute={selectedRoute}
              mode={mapMode}
              onOpenSearch={() => setIsSearchOpen(true)}
              onSelectQuickRoute={handleSelectRoute}
              onShowRoute={handleShowRoute}
              onShowSector={handleShowSector}
            />
          </div>
        </div>
      </main>

      {/* Panel 2: Full-screen Mobile Buscador & Listado */}
      <SearchDirectoryModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectRoute={handleSelectRoute}
        selectedRouteId={selectedRoute?.id ?? null}
      />
    </div>
  );
}
