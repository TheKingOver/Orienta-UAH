import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Layers, Maximize2, Minus, Plus, RefreshCw, X } from 'lucide-react';
import {
  CampusRoute,
  FIXED_ORIGIN,
  MAP_DIMENSIONS,
  ROUTE_LEGEND,
} from '../data/routes';

export type MapMode = 'idle' | 'sector' | 'route';

interface ZoomableCampusMapProps {
  baseMapUrl: string;
  selectedRoute: CampusRoute | null;
  mode: MapMode;
  onShowRoute?: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;

export function ZoomableCampusMap({
  baseMapUrl,
  selectedRoute,
  mode,
}: ZoomableCampusMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retrySeed, setRetrySeed] = useState(0);

  // Gesture refs
  const dragStartRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const pinchRef = useRef<{
    distance: number;
    scale: number;
    midX: number;
    midY: number;
    tx: number;
    ty: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  const activeImageSrc =
    mode === 'route' && selectedRoute ? selectedRoute.routeImage : baseMapUrl;

  // Reset image error and zoom smoothly when route or mode changes
  useEffect(() => {
    setImageError(false);
  }, [activeImageSrc, retrySeed]);

  const clampTranslate = useCallback(
    (nx: number, ny: number, targetScale: number) => {
      const container = containerRef.current;
      if (!container || targetScale <= 1) {
        return { x: 0, y: 0 };
      }
      const rect = container.getBoundingClientRect();
      const maxOffsetX = ((targetScale - 1) * rect.width) / 2;
      const maxOffsetY = ((targetScale - 1) * rect.height) / 2;
      return {
        x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nx)),
        y: Math.max(-maxOffsetY, Math.min(maxOffsetY, ny)),
      };
    },
    []
  );

  const resetView = useCallback(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  }, []);

  // Reset zoom when switching to a different route so the full path is visible first
  useEffect(() => {
    resetView();
  }, [selectedRoute?.id, mode, resetView]);

  const applyZoom = useCallback(
    (nextScale: number, focalClientX?: number, focalClientY?: number) => {
      const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale));
      if (clampedScale === 1) {
        setScale(1);
        setTranslate({ x: 0, y: 0 });
        return;
      }

      const container = containerRef.current;
      if (container && focalClientX !== undefined && focalClientY !== undefined) {
        const rect = container.getBoundingClientRect();
        const cx = focalClientX - (rect.left + rect.width / 2);
        const cy = focalClientY - (rect.top + rect.height / 2);
        const factor = clampedScale / scale;
        const nextTx = cx - (cx - translate.x) * factor;
        const nextTy = cy - (cy - translate.y) * factor;
        setScale(clampedScale);
        setTranslate(clampTranslate(nextTx, nextTy, clampedScale));
      } else {
        setScale(clampedScale);
        setTranslate((prev) => clampTranslate(prev.x, prev.y, clampedScale));
      }
    },
    [clampTranslate, scale, translate.x, translate.y]
  );

  // Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(scale + delta, e.clientX, e.clientY);
  };

  // Mouse Pan
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: translate.x,
      ty: translate.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setTranslate(
      clampTranslate(
        dragStartRef.current.tx + dx,
        dragStartRef.current.ty + dy,
        scale
      )
    );
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Touch Pinch + Pan + Double-Tap
  const getTouchDistance = (t1: React.Touch, t2: React.Touch) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      pinchRef.current = {
        distance: dist,
        scale,
        midX,
        midY,
        tx: translate.x,
        ty: translate.y,
      };
      dragStartRef.current = null;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        // Double tap toggles zoom
        if (scale > 1.2) {
          resetView();
        } else {
          applyZoom(2.1, e.touches[0].clientX, e.touches[0].clientY);
        }
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1) {
        setIsDragging(true);
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          tx: translate.x,
          ty: translate.y,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, pinchRef.current.scale * (dist / pinchRef.current.distance))
      );
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        const cx = pinchRef.current.midX - (rect.left + rect.width / 2);
        const cy = pinchRef.current.midY - (rect.top + rect.height / 2);
        const factor = nextScale / pinchRef.current.scale;
        const nextTx = cx - (cx - pinchRef.current.tx) * factor;
        const nextTy = cy - (cy - pinchRef.current.ty) * factor;
        setScale(nextScale);
        setTranslate(clampTranslate(nextTx, nextTy, nextScale));
      }
    } else if (e.touches.length === 1 && dragStartRef.current && scale > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      setTranslate(
        clampTranslate(
          dragStartRef.current.tx + dx,
          dragStartRef.current.ty + dy,
          scale
        )
      );
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
    if (e.touches.length === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const zoomPercent = Math.round(scale * 100);

  return (
    <div className="relative w-full h-full bg-[#ECEAE4] rounded-2xl border border-neutral-200 overflow-hidden select-none flex flex-col">
      {/* Top Status Strip inside Map */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto bg-white/95 backdrop-blur-sm border border-neutral-200/90 rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-2 max-w-[72%]">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor:
                mode === 'route' ? '#F05032' : '#1F3347',
            }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-neutral-900 truncate">
            {mode === 'idle' && 'Inicio fijo: Entrada Alameda'}
            {mode === 'sector' &&
              selectedRoute &&
              `Vista del sector · Bloque ${selectedRoute.mapNumber}`}
            {mode === 'route' &&
              selectedRoute &&
              `Recorrido a ${selectedRoute.shortName}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLegend((v) => !v)}
          aria-label={showLegend ? 'Cerrar simbología del mapa' : 'Ver simbología del mapa'}
          aria-expanded={showLegend}
          className="pointer-events-auto min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-white/95 backdrop-blur-sm border border-neutral-200/90 shadow-sm flex items-center justify-center gap-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F05032]"
        >
          {showLegend ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Cerrar</span>
            </>
          ) : (
            <>
              <Layers className="w-3.5 h-3.5 text-[#F05032]" />
              <span>Leyenda</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible Legend Overlay */}
      {showLegend && (
        <div
          role="region"
          aria-label="Simbología del mapa"
          className="absolute top-14 right-2.5 z-30 w-64 bg-white/98 backdrop-blur-md border border-neutral-200 rounded-xl p-3 shadow-lg text-left"
        >
          <p className="text-xs font-semibold text-neutral-900 mb-2">
            Simbología del recorrido
          </p>
          <ul className="space-y-2">
            {ROUTE_LEGEND.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-1 shrink-0 flex items-center justify-center w-5">
                  {item.lineStyle === 'solid' && (
                    <span
                      className="block w-5 h-1 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  )}
                  {item.lineStyle === 'dashed' && (
                    <span
                      className="block w-5 border-t-2 border-dashed"
                      style={{ borderColor: item.color }}
                    />
                  )}
                  {(item.lineStyle === 'pin' || item.lineStyle === 'destination') && (
                    <span
                      className="block w-3 h-3 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: item.color }}
                    />
                  )}
                </span>
                <div className="leading-tight">
                  <span className="font-medium text-neutral-900 block">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    {item.description}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Interactive Zoomable Viewport */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={(e) => {
          if (scale > 1.2) {
            resetView();
          } else {
            applyZoom(2.1, e.clientX, e.clientY);
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex-1 w-full h-full flex items-center justify-center overflow-hidden ${
          scale > 1 ? 'touch-none' : 'touch-pan-y'
        } ${isDragging ? 'cursor-grabbing' : scale > 1 ? 'cursor-grab' : 'cursor-zoom-in'}`}
      >
        {imageError ? (
          <div className="p-6 text-center max-w-xs">
            <p className="text-sm font-semibold text-neutral-900 mb-1">
              El mapa no pudo cargarse
            </p>
            <p className="text-xs text-neutral-600 mb-4">
              Verifica tu conexión o vuelve a intentar cargar el plano del sector.
            </p>
            <button
              type="button"
              onClick={() => {
                setImageError(false);
                setRetrySeed((s) => s + 1);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F05032] text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#d94226] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar carga</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              transform: `translate3d(${translate.x}px, ${translate.y}px, 0) scale(${scale})`,
              transition: isDragging
                ? 'none'
                : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative w-full h-full flex items-center justify-center"
          >
            <div className="relative h-full max-h-full aspect-[846/1026] max-w-full flex items-center justify-center">
              <img
                key={`${activeImageSrc}-${retrySeed}`}
                src={activeImageSrc}
                alt={
                  selectedRoute
                    ? `Mapa del campus UAH mostrando ${
                        mode === 'route' ? 'recorrido hacia' : 'ubicación de'
                      } ${selectedRoute.destination}`
                    : 'Mapa esquemático del campus principal Universidad Alberto Hurtado'
                }
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImageError(true)}
                className="w-full h-full object-contain pointer-events-none"
              />

              {/* Vector Marker Overlay aligned 1:1 with 846x1026 map */}
              <svg
                viewBox={`0 0 ${MAP_DIMENSIONS.width} ${MAP_DIMENSIONS.height}`}
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                {/* Origin Marker on idle & sector view */}
                {mode !== 'route' && (
                  <g>
                    <circle
                      cx={FIXED_ORIGIN.mapPoint.x}
                      cy={FIXED_ORIGIN.mapPoint.y}
                      r={14}
                      fill="#1F3347"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                    <rect
                      x={FIXED_ORIGIN.mapPoint.x - 86}
                      y={FIXED_ORIGIN.mapPoint.y - 52}
                      width={172}
                      height={28}
                      rx={8}
                      fill="#1F3347"
                    />
                    <text
                      x={FIXED_ORIGIN.mapPoint.x}
                      y={FIXED_ORIGIN.mapPoint.y - 34}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="15"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
                    >
                      Entrada Alameda
                    </text>
                  </g>
                )}

                {/* Destination highlight marker in CU-02 Sector Preview */}
                {mode === 'sector' && selectedRoute && (
                  <g>
                    <circle
                      cx={selectedRoute.mapPoint.x}
                      cy={selectedRoute.mapPoint.y}
                      r={24}
                      fill="#F05032"
                      fillOpacity={0.22}
                    />
                    <circle
                      cx={selectedRoute.mapPoint.x}
                      cy={selectedRoute.mapPoint.y}
                      r={13}
                      fill="#F05032"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                    <rect
                      x={Math.max(
                        12,
                        Math.min(
                          MAP_DIMENSIONS.width - 212,
                          selectedRoute.mapPoint.x - 100
                        )
                      )}
                      y={
                        selectedRoute.mapPoint.y > 120
                          ? selectedRoute.mapPoint.y - 56
                          : selectedRoute.mapPoint.y + 22
                      }
                      width={200}
                      height={30}
                      rx={8}
                      fill="#111111"
                    />
                    <text
                      x={Math.max(
                        112,
                        Math.min(
                          MAP_DIMENSIONS.width - 112,
                          selectedRoute.mapPoint.x
                        )
                      )}
                      y={
                        selectedRoute.mapPoint.y > 120
                          ? selectedRoute.mapPoint.y - 36
                          : selectedRoute.mapPoint.y + 42
                      }
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="15"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
                    >
                      {selectedRoute.shortName.slice(0, 22)}
                    </text>
                  </g>
                )}

                {/* Clarify Salas L (Building 25) extension on Salas_L route image */}
                {mode === 'route' && selectedRoute?.id === 'RUT-06' && (
                  <g>
                    <line
                      x1={160}
                      y1={512}
                      x2={160}
                      y2={432}
                      stroke="#2A9D8F"
                      strokeWidth={6}
                      strokeDasharray="10 6"
                      strokeLinecap="round"
                    />
                    <line
                      x1={160}
                      y1={432}
                      x2={141}
                      y2={432}
                      stroke="#2A9D8F"
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={141}
                      cy={432}
                      r={12}
                      fill="#F05032"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                  </g>
                )}
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Zoom Controls (Thumb-accessible 44x44px hitboxes) */}
      <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5">
        {scale > 1 && (
          <button
            type="button"
            onClick={resetView}
            aria-label="Restablecer vista del mapa"
            className="min-h-[44px] px-3 rounded-xl bg-white/95 backdrop-blur-sm border border-neutral-200 shadow-sm flex items-center gap-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 active:scale-[0.97] transition-all tabular-nums"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{zoomPercent}%</span>
          </button>
        )}

        <div className="flex items-center bg-white/95 backdrop-blur-sm border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => applyZoom(scale - 0.5)}
            disabled={scale <= MIN_SCALE}
            aria-label="Alejar mapa"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-neutral-800 hover:bg-neutral-100 disabled:opacity-35 disabled:pointer-events-none active:bg-neutral-200 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-px h-6 bg-neutral-200" aria-hidden="true" />
          <button
            type="button"
            onClick={() => applyZoom(scale + 0.5)}
            disabled={scale >= MAX_SCALE}
            aria-label="Acercar mapa"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-neutral-800 hover:bg-neutral-100 disabled:opacity-35 disabled:pointer-events-none active:bg-neutral-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subtle Gesture Hint on Initial View */}
      {scale === 1 && !imageError && (
        <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none bg-white/85 backdrop-blur-sm border border-neutral-200/80 rounded-lg px-2.5 py-1 text-[11px] text-neutral-600 hidden sm:block">
          Pellizca o usa + / − para acercar
        </div>
      )}
    </div>
  );
}
