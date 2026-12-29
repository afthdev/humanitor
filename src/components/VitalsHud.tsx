import { Activity, Pause, Play, Wind } from 'lucide-react';
import { UI_STRINGS } from '../i18n/ui';
import type { Language, PhysiologyMode } from '../types/anatomy';

interface VitalsHudProps {
  language: Language;
  livingMotion: boolean;
  physiologyMode: PhysiologyMode;
  onToggleLivingMotion: () => void;
  onChangePhysiologyMode: (mode: PhysiologyMode) => void;
}

export function VitalsHud({
  language,
  livingMotion,
  physiologyMode,
  onToggleLivingMotion,
  onChangePhysiologyMode,
}: VitalsHudProps) {
  const t = UI_STRINGS[language];
  const isActive = physiologyMode === 'active';
  const bpm = isActive ? 118 : 72;
  const resp = isActive ? 24 : 14;

  return (
    <section
      className={`vitals-hud ${livingMotion ? 'is-live' : 'is-paused'} ${isActive ? 'is-active-mode' : ''}`}
      aria-label={t.vitalsAria}
    >
      <div className="vitals-wave-wrap" aria-hidden="true">
        <svg viewBox="0 0 88 26" width="76" height="24" className="vitals-ecg-svg">
          <path
            className="vitals-ecg-grid"
            d="M0 13 H88"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />
          <path
            d="M0 13 H12 L15 10.5 L18 13 H23 L26 16 L29.5 3 L33 22 L36.5 13 H43 Q47.5 8.5 52 13 H62 L65 10.5 L68 13 H73 L76 16 L79.5 3 L83 22 L86.5 13 H88"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.28"
          />
          <path
            className="vitals-ecg-trace"
            d="M0 13 H12 L15 10.5 L18 13 H23 L26 16 L29.5 3 L33 22 L36.5 13 H43 Q47.5 8.5 52 13 H62 L65 10.5 L68 13 H73 L76 16 L79.5 3 L83 22 L86.5 13 H88"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="vitals-metrics">
        <div className="vital-metric vital-metric-hr">
          <Activity size={13} className="vital-heart-icon" aria-hidden="true" />
          <span className="vital-num">{livingMotion ? bpm : '--'}</span>
          <span className="vital-unit">{t.bpmLabel}</span>
        </div>

        <span className="vitals-sep" aria-hidden="true" />

        <div className="vital-metric vital-metric-resp">
          <Wind size={13} aria-hidden="true" />
          <span className="vital-num">{livingMotion ? resp : '--'}</span>
          <span className="vital-unit">{t.respLabel}</span>
        </div>
      </div>

      <div className="vitals-controls">
        <div className="phys-switch" role="radiogroup" aria-label={t.physiologyModeAria}>
          <button
            type="button"
            role="radio"
            aria-checked={physiologyMode === 'resting'}
            className={`phys-btn ${physiologyMode === 'resting' ? 'is-active' : ''}`}
            onClick={() => onChangePhysiologyMode('resting')}
          >
            {t.resting}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={physiologyMode === 'active'}
            className={`phys-btn ${physiologyMode === 'active' ? 'is-active' : ''}`}
            onClick={() => onChangePhysiologyMode('active')}
          >
            {t.active}
          </button>
        </div>

        <button
          type="button"
          className="vitals-play-btn"
          onClick={onToggleLivingMotion}
          aria-label={livingMotion ? t.pauseVitalMotion : t.playVitalMotion}
          title={livingMotion ? t.pauseVitalMotion : t.playVitalMotion}
          aria-pressed={!livingMotion}
        >
          {livingMotion ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
    </section>
  );
}
