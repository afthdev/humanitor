import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  AnatomyViewport,
  type AnatomyViewportHandle,
} from './components/AnatomyViewport';
import { FilterDock } from './components/FilterDock';
import { InspectorPanel, type InspectorTab } from './components/InspectorPanel';
import { TopBar } from './components/TopBar';
import { VitalsHud } from './components/VitalsHud';
import { ANATOMY_PART_MAP, getPartsForGender } from './data/anatomyParts';
import { FILTER_PRESETS } from './data/systems';
import { getSymptomsForGender } from './data/symptoms';
import { usePwaInstall } from './hooks/usePwaInstall';
import { getPartDisplayName, localizeSymptom } from './i18n/localize';
import { UI_STRINGS } from './i18n/ui';
import type { SceneVisualState } from './scene/HumanSceneController';
import type {
  AnatomyPart,
  CameraViewId,
  FilterPresetId,
  Gender,
  Language,
  PhysiologyMode,
  SystemId,
  SystemVisibilityMap,
} from './types/anatomy';

const DEFAULT_PRESET = FILTER_PRESETS[0];

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem('humanitor-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'light';
}

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('humanitor-lang');
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'en';
}

export function App() {
  const viewportRef = useRef<AnatomyViewportHandle | null>(null);
  const { canInstall, promptInstall } = usePwaInstall();

  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [gender, setGender] = useState<Gender>('male');
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<InspectorTab>('anatomy');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  // Layer & filter state
  const [activePreset, setActivePreset] = useState<FilterPresetId>('full');
  const [visibility, setVisibility] = useState<SystemVisibilityMap>({
    ...DEFAULT_PRESET.visibility,
  });
  const [skinOpacity, setSkinOpacity] = useState<number>(DEFAULT_PRESET.skinOpacity);
  const [muscleOpacity, setMuscleOpacity] = useState<number>(DEFAULT_PRESET.muscleOpacity);
  const [livingMotion, setLivingMotion] = useState<boolean>(true);
  const [physiologyMode, setPhysiologyMode] = useState<PhysiologyMode>('resting');

  // Interactive selection state
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [selectedSymptomId, setSelectedSymptomId] = useState<string | null>(null);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);

  const t = UI_STRINGS[language];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('humanitor-theme', theme);
    } catch {
      // Ignore storage restriction
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem('humanitor-lang', language);
    } catch {
      // Ignore storage restriction
    }
  }, [language]);

  const genderParts = useMemo(() => getPartsForGender(gender), [gender]);
  const genderSymptoms = useMemo(() => getSymptomsForGender(gender), [gender]);

  const selectedPart = useMemo(
    () => (selectedPartId ? genderParts.find((p) => p.id === selectedPartId) ?? null : null),
    [selectedPartId, genderParts],
  );

  const selectedSymptom = useMemo(
    () =>
      selectedSymptomId
        ? genderSymptoms.find((s) => s.id === selectedSymptomId) ?? null
        : null,
    [selectedSymptomId, genderSymptoms],
  );

  const localizedActiveSymptom = useMemo(
    () => (selectedSymptom ? localizeSymptom(selectedSymptom, language) : null),
    [selectedSymptom, language],
  );

  const highlightedPartIds = useMemo(
    () => (selectedSymptom ? selectedSymptom.affectedPartIds : []),
    [selectedSymptom],
  );

  const handleGenderChange = useCallback((nextGender: Gender) => {
    setGender(nextGender);
    setSelectedPartId((prev) => {
      if (!prev) return null;
      const p = ANATOMY_PART_MAP[prev];
      return p && (!p.gender || p.gender === nextGender) ? prev : null;
    });
    setIsolatedPartId((prev) => {
      if (!prev) return null;
      const p = ANATOMY_PART_MAP[prev];
      return p && (!p.gender || p.gender === nextGender) ? prev : null;
    });
    setSelectedSymptomId((prev) => {
      if (!prev) return null;
      const valid = getSymptomsForGender(nextGender).some((s) => s.id === prev);
      return valid ? prev : null;
    });
  }, []);

  const handleSelectPreset = useCallback((presetId: Exclude<FilterPresetId, 'custom'>) => {
    const preset = FILTER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setVisibility({ ...preset.visibility });
    setSkinOpacity(preset.skinOpacity);
    setMuscleOpacity(preset.muscleOpacity);
    setIsolatedPartId(null);
  }, []);

  const handleToggleSystem = useCallback((systemId: SystemId) => {
    setActivePreset('custom');
    setVisibility((prev) => {
      const next = !prev[systemId];
      if (systemId === 'integumentary' && next) {
        setSkinOpacity((o) => (o < 0.05 ? 0.28 : o));
      }
      if (systemId === 'muscular' && next) {
        setMuscleOpacity((o) => (o < 0.05 ? 0.65 : o));
      }
      return { ...prev, [systemId]: next };
    });
  }, []);

  const handleSkinOpacityChange = useCallback((value: number) => {
    setActivePreset('custom');
    setSkinOpacity(value);
    setVisibility((prev) => ({ ...prev, integumentary: value > 0.01 }));
  }, []);

  const handleMuscleOpacityChange = useCallback((value: number) => {
    setActivePreset('custom');
    setMuscleOpacity(value);
    setVisibility((prev) => ({ ...prev, muscular: value > 0.01 }));
  }, []);

  const focusPartIn3D = useCallback((part: AnatomyPart) => {
    if (viewportRef.current?.focusOnPart) {
      viewportRef.current.focusOnPart(part.id, part.cameraTarget, part.cameraOffset);
    } else {
      viewportRef.current?.focusOnPoint(part.cameraTarget, part.cameraOffset);
    }
  }, []);

  const handleSelectPart = useCallback(
    (partId: string | null) => {
      if (!partId) {
        setSelectedPartId(null);
        setIsolatedPartId(null);
        return;
      }
      const part = ANATOMY_PART_MAP[partId];
      if (!part) return;

      setSelectedPartId(partId);
      setSelectedSymptomId(null);
      setIsolatedPartId((prev) => (prev && prev !== partId ? null : prev));
      setActiveTab('anatomy');
      setSearchQuery('');

      // Ensure the selected structure's system is visible and unobstructed
      setVisibility((prev) => (prev[part.system] ? prev : { ...prev, [part.system]: true }));
      if (part.system === 'integumentary') {
        setSkinOpacity((o) => Math.max(o, 0.55));
      } else if (part.system === 'muscular') {
        setMuscleOpacity((o) => Math.max(o, 0.78));
      } else {
        setSkinOpacity((o) => Math.min(o, 0.22));
        setMuscleOpacity((o) => Math.min(o, 0.25));
      }

      focusPartIn3D(part);
    },
    [focusPartIn3D],
  );

  const handleSelectSymptom = useCallback(
    (symptomId: string) => {
      const sym = genderSymptoms.find((s) => s.id === symptomId);
      if (!sym) return;

      setSelectedSymptomId(symptomId);
      setSelectedPartId(null);
      setIsolatedPartId(null);
      setActiveTab('symptoms');
      setSearchQuery('');

      // Reveal all systems touched by this symptom with translucent body context
      setVisibility((prev) => {
        const next = { ...prev, integumentary: true };
        for (const pid of sym.affectedPartIds) {
          const p = ANATOMY_PART_MAP[pid];
          if (p) next[p.system] = true;
        }
        return next;
      });
      setSkinOpacity(0.14);
      setMuscleOpacity((o) => Math.min(o, 0.26));
      setActivePreset('custom');

      viewportRef.current?.focusOnPoint(sym.cameraTarget, sym.cameraOffset);
    },
    [genderSymptoms],
  );

  const handleClearSymptom = useCallback(() => {
    setSelectedSymptomId(null);
  }, []);

  const handleToggleIsolate = useCallback((partId: string) => {
    setIsolatedPartId((prev) => (prev === partId ? null : partId));
  }, []);

  const handleCameraView = useCallback((view: CameraViewId) => {
    viewportRef.current?.setCameraView(view);
  }, []);

  // Keyboard Escape clears mobile drawer / selection / isolation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobilePanelOpen) {
          setMobilePanelOpen(false);
        } else if (isolatedPartId) {
          setIsolatedPartId(null);
        } else if (selectedPartId) {
          setSelectedPartId(null);
        } else if (selectedSymptomId) {
          setSelectedSymptomId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobilePanelOpen, isolatedPartId, selectedPartId, selectedSymptomId]);

  const visualState: SceneVisualState = useMemo(
    () => ({
      gender,
      visibility,
      skinOpacity,
      muscleOpacity,
      selectedPartId: selectedPart?.id ?? null,
      highlightedPartIds,
      isolatedPartId,
      livingMotion,
      physiologyMode,
      theme,
    }),
    [
      gender,
      visibility,
      skinOpacity,
      muscleOpacity,
      selectedPart,
      highlightedPartIds,
      isolatedPartId,
      livingMotion,
      physiologyMode,
      theme,
    ],
  );

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link">
        {t.skipToContent}
      </a>
      <TopBar
        language={language}
        onLanguageChange={setLanguage}
        gender={gender}
        onGenderChange={handleGenderChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        canInstall={canInstall}
        onInstall={promptInstall}
        mobilePanelOpen={mobilePanelOpen}
        onToggleMobilePanel={() => setMobilePanelOpen((o) => !o)}
      />

      <main id="main-workspace" className="workspace" tabIndex={-1}>
        <section className="stage-area">
          <AnatomyViewport
            ref={viewportRef}
            language={language}
            visualState={visualState}
            onSelectPart={handleSelectPart}
          />

          <VitalsHud
            language={language}
            livingMotion={livingMotion}
            physiologyMode={physiologyMode}
            onToggleLivingMotion={() => setLivingMotion((m) => !m)}
            onChangePhysiologyMode={(mode) => {
              setPhysiologyMode(mode);
              setLivingMotion(true);
            }}
          />

          {/* Subtle Active Symptom Highlight Banner */}
          {localizedActiveSymptom && (
            <div className="stage-banner" role="status">
              <span
                className={`sev-dot sev-${localizedActiveSymptom.severity}`}
                aria-hidden="true"
              />
              <span className="stage-banner-text">
                <strong>{localizedActiveSymptom.name}</strong>
                <span>
                  {' '}
                  · {t.structuresHighlighted(localizedActiveSymptom.affectedPartIds.length)}
                </span>
              </span>
              <button
                type="button"
                className="ghost-close"
                onClick={handleClearSymptom}
                aria-label={t.clearSymptomHighlight}
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Subtle Isolated Part Banner */}
          {isolatedPartId && selectedPart && (
            <div className="stage-banner" role="status">
              <span
                className="color-dot"
                style={{ backgroundColor: selectedPart.color }}
                aria-hidden="true"
              />
              <span className="stage-banner-text">
                {t.isolatedPrefix}{' '}
                <strong>{getPartDisplayName(selectedPart, language)}</strong>
              </span>
              <button
                type="button"
                className="ghost-close"
                onClick={() => setIsolatedPartId(null)}
                aria-label={t.exitIsolate}
              >
                <X size={13} />
              </button>
            </div>
          )}

          <FilterDock
            language={language}
            activePreset={activePreset}
            onSelectPreset={handleSelectPreset}
            visibility={visibility}
            onToggleSystem={handleToggleSystem}
            skinOpacity={skinOpacity}
            onSkinOpacityChange={handleSkinOpacityChange}
            muscleOpacity={muscleOpacity}
            onMuscleOpacityChange={handleMuscleOpacityChange}
            livingMotion={livingMotion}
            onToggleLivingMotion={() => setLivingMotion((m) => !m)}
            onCameraView={handleCameraView}
          />
        </section>

        {mobilePanelOpen && (
          <div
            className="mobile-drawer-backdrop"
            aria-hidden="true"
            onClick={() => setMobilePanelOpen(false)}
          />
        )}

        <InspectorPanel
          language={language}
          tab={activeTab}
          onTabChange={setActiveTab}
          gender={gender}
          parts={genderParts}
          symptoms={genderSymptoms}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedPart={selectedPart}
          selectedSymptom={selectedSymptom}
          isolatedPartId={isolatedPartId}
          onSelectPart={handleSelectPart}
          onClearPart={() => {
            setSelectedPartId(null);
            setIsolatedPartId(null);
          }}
          onFocusPart={focusPartIn3D}
          onToggleIsolate={handleToggleIsolate}
          onSelectSymptom={handleSelectSymptom}
          onClearSymptom={handleClearSymptom}
          isOpenMobile={mobilePanelOpen}
        />
      </main>
    </div>
  );
}

export default App;
