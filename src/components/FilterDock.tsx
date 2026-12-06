import { useState } from 'react';
import { Activity, Layers, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { ANATOMY_SYSTEMS, FILTER_PRESETS } from '../data/systems';
import type {
  CameraViewId,
  FilterPresetId,
  SystemId,
  SystemVisibilityMap,
} from '../types/anatomy';

interface FilterDockProps {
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
  const [layersOpen, setLayersOpen] = useState(false);

  const activeLayerCount = Object.values(visibility).filter(Boolean).length;

  return (
    <>
      {/* Minimal Camera Orientation Rail (Top-Left of Stage) */}
      <div className="camera-rail" role="toolbar" aria-label="Camera orientation">
        <button type="button" className="cam-btn" onClick={() => onCameraView('front')}>
          Front
        </button>
        <button type="button" className="cam-btn" onClick={() => onCameraView('back')}>
          Back
        </button>
        <button type="button" className="cam-btn" onClick={() => onCameraView('left')}>
          Side
        </button>
        <button
          type="button"
          className="cam-btn cam-icon-btn"
          onClick={() => onCameraView('reset')}
          title="Reset camera view"
          aria-label="Reset camera view"
        >
          <RotateCcw size={13} />
        </button>
        <button
          type="button"
          className={`cam-btn cam-icon-btn ${livingMotion ? 'is-active' : ''}`}
          onClick={onToggleLivingMotion}
          title={livingMotion ? 'Pause heartbeat & breathing' : 'Play heartbeat & breathing'}
          aria-label="Toggle vital sign animation"
          aria-pressed={livingMotion}
        >
          <Activity size={13} />
        </button>
      </div>

      {/* Bottom Floating Filter Preset Bar + Layers Popover */}
      <div className="filter-dock-wrap">
        {layersOpen && (
          <div className="layers-popover" role="dialog" aria-label="Customize anatomical layers">
            <div className="layers-popover-head">
              <span className="layers-popover-title">
                <SlidersHorizontal size={13} />
                Anatomical Layers
              </span>
              <button
                type="button"
                className="ghost-close"
                onClick={() => setLayersOpen(false)}
                aria-label="Close layers"
              >
                <X size={14} />
              </button>
            </div>

            <div className="layers-grid">
              {ANATOMY_SYSTEMS.map((sys) => {
                const enabled = visibility[sys.id];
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
                    <span>{sys.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="opacity-controls">
              <label className="slider-row">
                <span>Skin Shell</span>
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
                <span>Muscles</span>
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

        <nav className="filter-dock" aria-label="Model filter presets">
          <div className="preset-scroll">
            {FILTER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`preset-btn ${activePreset === preset.id ? 'is-active' : ''}`}
                onClick={() => onSelectPreset(preset.id)}
                title={preset.description}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <span className="dock-divider" aria-hidden="true" />

          <button
            type="button"
            className={`preset-btn layers-trigger ${layersOpen || activePreset === 'custom' ? 'is-active' : ''}`}
            onClick={() => setLayersOpen((o) => !o)}
            aria-expanded={layersOpen}
          >
            <Layers size={14} />
            <span>Layers</span>
            <span className="layer-badge">{activeLayerCount}</span>
          </button>
        </nav>
      </div>
    </>
  );
}
