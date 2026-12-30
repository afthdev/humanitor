import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import { getPartDisplayName } from '../i18n/localize';
import { UI_STRINGS } from '../i18n/ui';
import {
  HumanSceneController,
  type SceneVisualState,
} from '../scene/HumanSceneController';
import type { CameraViewId, Language, ProjectedCallout, Vec3Tuple } from '../types/anatomy';

export interface AnatomyViewportHandle {
  focusOnPoint: (target: Vec3Tuple, offset: Vec3Tuple) => void;
  focusOnPart?: (partId: string, fallbackTarget: Vec3Tuple, offset: Vec3Tuple) => void;
  setCameraView: (view: CameraViewId) => void;
}

interface AnatomyViewportProps {
  language: Language;
  visualState: SceneVisualState;
  onSelectPart: (partId: string | null) => void;
}

export const AnatomyViewport = forwardRef<AnatomyViewportHandle, AnatomyViewportProps>(
  function AnatomyViewport({ language, visualState, onSelectPart }, ref) {
    const t = UI_STRINGS[language];
    const containerRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<HumanSceneController | null>(null);
    const onSelectRef = useRef(onSelectPart);
    onSelectRef.current = onSelectPart;

    const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
    const [callout, setCallout] = useState<ProjectedCallout | null>(null);
    const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    useImperativeHandle(ref, () => ({
      focusOnPoint: (target, offset) => {
        controllerRef.current?.focusOnPoint(target, offset);
      },
      focusOnPart: (partId, fallbackTarget, offset) => {
        controllerRef.current?.focusOnPart(partId, fallbackTarget, offset);
      },
      setCameraView: (view) => {
        controllerRef.current?.setCameraView(view);
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      try {
        const controller = new HumanSceneController(container, visualState, {
          onSelectPart: (partId) => onSelectRef.current(partId),
          onHoverPart: (partId) => setHoveredPartId(partId),
          onLoadingProgress: (pct) => setLoadingProgress(pct),
          onCalloutUpdate: (nextCallout) => {
            setCallout((prev) => {
              if (!nextCallout && !prev) return prev;
              if (
                nextCallout &&
                prev &&
                nextCallout.partId === prev.partId &&
                nextCallout.visible === prev.visible &&
                Math.abs(nextCallout.x - prev.x) < 0.7 &&
                Math.abs(nextCallout.y - prev.y) < 0.7
              ) {
                return prev;
              }
              return nextCallout;
            });
          },
        });
        controllerRef.current = controller;
        return () => {
          controller.dispose();
          controllerRef.current = null;
        };
      } catch {
        setWebglUnavailable(true);
        return undefined;
      }
      // Mount once; visual updates flow through applyState below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      controllerRef.current?.applyState(visualState);
    }, [visualState]);

    const hoveredPart = hoveredPartId ? ANATOMY_PART_MAP[hoveredPartId] : null;
    const calloutPart = callout ? ANATOMY_PART_MAP[callout.partId] : null;

    return (
      <div className="viewport-root" aria-label={t.viewportAria}>
        <div ref={containerRef} className="viewport-canvas-host" />

        {loadingProgress !== null && !webglUnavailable && (
          <div className="model-loading-pill" role="status" aria-live="polite">
            <span className="model-loading-dot" aria-hidden="true" />
            <span>
              {language === 'id'
                ? `Memuat model anatomi HD… ${loadingProgress}%`
                : `Loading HD 3D anatomy… ${loadingProgress}%`}
            </span>
          </div>
        )}

        {webglUnavailable && (
          <div className="viewport-fallback" role="status">
            <p className="viewport-fallback-title">{t.webglUnavailableTitle}</p>
            <p className="viewport-fallback-sub">{t.webglUnavailableSub}</p>
          </div>
        )}

        {/* Minimal Hover Identification Pill */}
        {hoveredPart && (
          <div className="hover-pill" aria-live="polite">
            <span
              className="color-dot"
              style={{ backgroundColor: hoveredPart.color }}
              aria-hidden="true"
            />
            <span className="hover-pill-name">
              {getPartDisplayName(hoveredPart, language)}
            </span>
            <span className="hover-pill-sys">{t.systems[hoveredPart.system].shortLabel}</span>
          </div>
        )}

        {/* Anchored 3D Callout Tag for Selected or Symptom-Focused Structure */}
        {callout && callout.visible && (
          <div
            className="callout-anchor"
            style={{
              transform: `translate3d(${callout.x.toFixed(1)}px, ${callout.y.toFixed(1)}px, 0)`,
            }}
            aria-hidden="true"
          >
            <span
              className="callout-pin"
              style={{ backgroundColor: callout.color }}
            />
            <span className="callout-stem" />
            <div className="callout-card">
              <span className="callout-title">
                {calloutPart ? getPartDisplayName(calloutPart, language) : callout.name}
              </span>
              <span className="callout-latin">{callout.latinName}</span>
            </div>
          </div>
        )}
      </div>
    );
  },
);
