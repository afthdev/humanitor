import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ANATOMY_SYSTEMS, FILTER_PRESETS } from '../data/systems';
import { UI_STRINGS } from '../i18n/ui';
import type {
  CameraViewId,
  FilterPresetId,
  Language,
  SystemId,
  SystemVisibilityMap,
} from '../types/anatomy';

interface FilterDockProps {
  language: Language;
  activePreset: FilterPresetId;
  onSelectPreset: (presetId: Exclude<FilterPresetId, 'custom'>) => void;
  visibility: SystemVisibilityMap;
  onToggleSystem: (systemId: SystemId) => void;
  skinOpacity: number;
  onSkinOpacityChange: (value: number) => void;
  muscleOpacity: number;
  onMuscleOpacityChange: (value: number) => void;
  livingMotion: boolean;
  onToggleLivingMotion: () => void;
  onCameraView: (view: CameraViewId) => void;
}

export function FilterDock({
  language,
  activePreset,
  onSelectPreset,
  visibility,
  onToggleSystem,
  skinOpacity,
  onSkinOpacityChange,
  muscleOpacity,
  onMuscleOpacityChange,
  livingMotion,
  onToggleLivingMotion,
  onCameraView,
}: FilterDockProps) {
  const t = UI_STRINGS[language];
  const [layersOpen, setLayersOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const activeLayerCount = Object.values(visibility).filter(Boolean).length;

  const updateScrollArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll > 2 && el.scrollLeft < maxScroll - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollArrows();

    const onScroll = () => updateScrollArrows();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScrollArrows);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateScrollArrows());
      ro.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollArrows);
      ro?.disconnect();
    };
  }, [updateScrollArrows, language]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const scrollByAmount = (delta: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <>
      {/* Minimal Camera Orientation Rail (Top-Left of Stage) */}
      <div className="camera-rail" role="toolbar" aria-label={t.cameraAria}>
        <button type="button" className="cam-btn" onClick={() => onCameraView('front')}>
          {t.front}
        </button>
        <button type="button" className="cam-btn" onClick={() => onCameraView('back')}>
          {t.back}
        </button>
        <button type="button" className="cam-btn" onClick={() => onCameraView('left')}>
          {t.side}
        </button>
        <button
          type="button"
          className="cam-btn cam-icon-btn"
          onClick={() => onCameraView('reset')}
          title={t.resetCamera}
          aria-label={t.resetCamera}
        >
          <RotateCcw size={13} />
        </button>
        <button
          type="button"
          className={`cam-btn cam-icon-btn ${livingMotion ? 'is-active' : ''}`}
          onClick={onToggleLivingMotion}
          title={livingMotion ? t.pauseVitalMotion : t.playVitalMotion}
          aria-label={t.toggleVitalMotionAria}
          aria-pressed={livingMotion}
        >
          <Activity size={13} />
        </button>
      </div>

      {/* Bottom Floating Filter Preset Bar + Layers Popover */}
      <div className="filter-dock-wrap">
        {layersOpen && (
          <div className="layers-popover" role="dialog" aria-label={t.layersDialogAria}>
            <div className="layers-popover-head">
              <span className="layers-popover-title">
                <SlidersHorizontal size={13} />
                {t.anatomicalLayers}
              </span>
              <button
                type="button"
                className="ghost-close"
                onClick={() => setLayersOpen(false)}
                aria-label={t.closeLayers}
              >
                <X size={14} />
              </button>
            </div>

            <div className="layers-grid">
              {ANATOMY_SYSTEMS.map((sys) => {
                const enabled = visibility[sys.id];
                const label = t.systems[sys.id].shortLabel;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    className={`layer-chip ${enabled ? 'is-enabled' : ''}`}
                    onClick={() => onToggleSystem(sys.id)}
                    aria-pressed={enabled}
                  >
                    <span
                      className="color-dot"
                      style={{ backgroundColor: sys.color }}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="opacity-controls">
              <label className="slider-row">
                <span>{t.skinShell}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(skinOpacity * 100)}
                  onChange={(e) => onSkinOpacityChange(Number(e.target.value) / 100)}
                />
                <span className="slider-val">{Math.round(skinOpacity * 100)}%</span>
              </label>

              <label className="slider-row">
                <span>{t.muscles}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(muscleOpacity * 100)}
                  onChange={(e) => onMuscleOpacityChange(Number(e.target.value) / 100)}
                />
                <span className="slider-val">{Math.round(muscleOpacity * 100)}%</span>
              </label>
            </div>
          </div>
        )}

        <nav className="filter-dock" aria-label={t.presetsAria}>
          {canScrollLeft && (
            <button
              type="button"
              className="dock-scroll-btn"
              onClick={() => scrollByAmount(-130)}
              aria-label={t.scrollLeft}
            >
              <ChevronLeft size={14} />
            </button>
          )}

          <div
            ref={scrollRef}
            className="preset-scroll"
            onWheel={handleWheel}
          >
            {FILTER_PRESETS.map((preset) => {
              const pText = t.presets[preset.id];
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-btn ${activePreset === preset.id ? 'is-active' : ''}`}
                  onClick={() => onSelectPreset(preset.id)}
                  title={pText.description}
                >
                  {pText.label}
                </button>
              );
            })}
          </div>

          {canScrollRight && (
            <button
              type="button"
              className="dock-scroll-btn"
              onClick={() => scrollByAmount(130)}
              aria-label={t.scrollRight}
            >
              <ChevronRight size={14} />
            </button>
          )}

          <span className="dock-divider" aria-hidden="true" />

          <button
            type="button"
            className={`preset-btn layers-trigger ${layersOpen || activePreset === 'custom' ? 'is-active' : ''}`}
            onClick={() => setLayersOpen((o) => !o)}
            aria-expanded={layersOpen}
          >
            <Layers size={14} />
            <span>{t.layers}</span>
            <span className="layer-badge">{activeLayerCount}</span>
          </button>
        </nav>
      </div>
    </>
  );
}
