import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import { ANATOMY_SYSTEMS, SYMPTOM_CATEGORIES } from '../data/systems';
import { getSymptomsForPart } from '../data/symptoms';
import {
  getPartDisplayName,
  localizePart,
  localizeSymptom,
  matchesPartQuery,
  matchesSymptomQuery,
} from '../i18n/localize';
import { UI_STRINGS } from '../i18n/ui';
import {
  OPEN_ANATOMY_ATTRIBUTION_EN,
  OPEN_ANATOMY_ATTRIBUTION_ID,
} from '../scene/glbAnatomyMapper';
import type { AnatomyPart, Gender, Language, Symptom, SystemId } from '../types/anatomy';

export type InspectorTab = 'anatomy' | 'symptoms';

interface InspectorPanelProps {
  language: Language;
  tab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  gender: Gender;
  parts: AnatomyPart[];
  symptoms: Symptom[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedPart: AnatomyPart | null;
  selectedSymptom: Symptom | null;
  isolatedPartId: string | null;
  onSelectPart: (partId: string) => void;
  onClearPart: () => void;
  onFocusPart: (part: AnatomyPart) => void;
  onToggleIsolate: (partId: string) => void;
  onSelectSymptom: (symptomId: string) => void;
  onClearSymptom: () => void;
  isOpenMobile: boolean;
}

export function InspectorPanel({
  language,
  tab,
  onTabChange,
  gender,
  parts,
  symptoms,
  searchQuery,
  onSearchChange,
  selectedPart,
  selectedSymptom,
  isolatedPartId,
  onSelectPart,
  onClearPart,
  onFocusPart,
  onToggleIsolate,
  onSelectSymptom,
  onClearSymptom,
  isOpenMobile,
}: InspectorPanelProps) {
  const t = UI_STRINGS[language];
  const [expandedSystems, setExpandedSystems] = useState<Record<string, boolean>>({
    skeletal: true,
    cardiovascular: true,
    respiratory: true,
    digestive: true,
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredParts = useMemo(() => {
    const matched = !normalizedQuery
      ? parts
      : parts.filter(
          (p) =>
            matchesPartQuery(p, normalizedQuery) ||
            UI_STRINGS.en.systems[p.system].name.toLowerCase().includes(normalizedQuery) ||
            UI_STRINGS.id.systems[p.system].name.toLowerCase().includes(normalizedQuery),
        );
    return matched.map((p) => localizePart(p, language));
  }, [parts, normalizedQuery, language]);

  const filteredSymptoms = useMemo(() => {
    const matched = !normalizedQuery
      ? symptoms
      : symptoms.filter((s) => matchesSymptomQuery(s, normalizedQuery, ANATOMY_PART_MAP));
    return matched.map((s) => localizeSymptom(s, language));
  }, [symptoms, normalizedQuery, language]);

  const groupedParts = useMemo(() => {
    const map = new Map<SystemId, AnatomyPart[]>();
    for (const part of filteredParts) {
      const list = map.get(part.system) ?? [];
      list.push(part);
      map.set(part.system, list);
    }
    return ANATOMY_SYSTEMS.filter((sys) => (map.get(sys.id)?.length ?? 0) > 0).map((sys) => ({
      system: sys,
      items: map.get(sys.id) ?? [],
    }));
  }, [filteredParts]);

  const groupedSymptoms = useMemo(() => {
    return SYMPTOM_CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredSymptoms.filter((s) => s.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredSymptoms]);

  const toggleSystemGroup = (sysId: string) => {
    setExpandedSystems((prev) => ({ ...prev, [sysId]: !prev[sysId] }));
  };

  const localizedSelectedPart = useMemo(
    () => (selectedPart ? localizePart(selectedPart, language) : null),
    [selectedPart, language],
  );

  const localizedSelectedSymptom = useMemo(
    () => (selectedSymptom ? localizeSymptom(selectedSymptom, language) : null),
    [selectedSymptom, language],
  );

  const relatedSymptomsForPart = useMemo(() => {
    if (!selectedPart) return [];
    return getSymptomsForPart(selectedPart.id, gender).map((s) => localizeSymptom(s, language));
  }, [selectedPart, gender, language]);

  return (
    <aside
      className={`inspector ${isOpenMobile ? 'is-open-mobile' : ''}`}
      aria-label={t.inspectorAria}
    >
      {/* Clean Tab Header */}
      <div className="inspector-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'anatomy'}
          className={`inspector-tab ${tab === 'anatomy' ? 'is-active' : ''}`}
          onClick={() => onTabChange('anatomy')}
        >
          <span>{t.tabAnatomy}</span>
          <span className="tab-count">{filteredParts.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'symptoms'}
          className={`inspector-tab ${tab === 'symptoms' ? 'is-active' : ''}`}
          onClick={() => onTabChange('symptoms')}
        >
          <span>{t.tabSymptoms}</span>
          <span className="tab-count">{filteredSymptoms.length}</span>
        </button>
      </div>

      {/* Full-width search inside drawer on narrow mobile screens */}
      <div className="drawer-search-wrap">
        <Search className="search-icon" size={14} aria-hidden="true" />
        <input
          type="search"
          className="search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label={t.clearSearch}
          >
            <X size={13} />
          </button>
        )}
      </div>

      <div className="inspector-body">
        {/* =============================================================== */}
        {/* ANATOMY TAB                                                     */}
        {/* =============================================================== */}
        {tab === 'anatomy' && localizedSelectedPart && !normalizedQuery ? (
          <div className="detail-view">
            <button type="button" className="back-link" onClick={onClearPart}>
              <ArrowLeft size={14} />
              <span>{t.allAnatomySystems}</span>
            </button>

            <div className="detail-header">
              <div className="detail-system-pill">
                <span
                  className="color-dot"
                  style={{ backgroundColor: localizedSelectedPart.color }}
                  aria-hidden="true"
                />
                <span>{t.systems[localizedSelectedPart.system].name}</span>
              </div>
              <h2 className="detail-title">{localizedSelectedPart.name}</h2>
              <p className="detail-latin">{localizedSelectedPart.latinName}</p>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="action-btn"
                onClick={() => onFocusPart(localizedSelectedPart)}
              >
                <Crosshair size={14} />
                <span>{t.focus3D}</span>
              </button>
              <button
                type="button"
                className={`action-btn ${isolatedPartId === localizedSelectedPart.id ? 'is-active' : ''}`}
                onClick={() => onToggleIsolate(localizedSelectedPart.id)}
              >
                {isolatedPartId === localizedSelectedPart.id ? (
                  <Eye size={14} />
                ) : (
                  <EyeOff size={14} />
                )}
                <span>
                  {isolatedPartId === localizedSelectedPart.id ? t.showAll : t.isolate}
                </span>
              </button>
            </div>

            <p className="detail-summary">{localizedSelectedPart.summary}</p>

            <section className="detail-section">
              <h3 className="detail-section-title">{t.keyFunctions}</h3>
              <ul className="detail-list">
                {localizedSelectedPart.functions.map((fn) => (
                  <li key={fn}>{fn}</li>
                ))}
              </ul>
            </section>

            <section className="detail-section">
              <h3 className="detail-section-title">{t.anatomicalFacts}</h3>
              <dl className="facts-grid">
                {localizedSelectedPart.facts.map((f) => (
                  <div key={f.label} className="fact-item">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {relatedSymptomsForPart.length > 0 && (
              <section className="detail-section">
                <h3 className="detail-section-title">{t.relatedSymptoms}</h3>
                <div className="chip-list">
                  {relatedSymptomsForPart.map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      className="link-chip"
                      onClick={() => onSelectSymptom(sym.id)}
                    >
                      <span className={`sev-dot sev-${sym.severity}`} aria-hidden="true" />
                      <span>{sym.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : tab === 'anatomy' ? (
          <div className="directory-list">
            {groupedParts.length === 0 ? (
              <div className="empty-state">{t.noAnatomyMatch(searchQuery)}</div>
            ) : (
              groupedParts.map(({ system, items }) => {
                const isOpen = normalizedQuery.length > 0 || Boolean(expandedSystems[system.id]);
                return (
                  <div key={system.id} className="accordion-group">
                    <button
                      type="button"
                      className="accordion-trigger"
                      onClick={() => toggleSystemGroup(system.id)}
                      aria-expanded={isOpen}
                    >
                      <span className="accordion-left">
                        <span
                          className="color-dot"
                          style={{ backgroundColor: system.color }}
                          aria-hidden="true"
                        />
                        <span className="accordion-title">{t.systems[system.id].name}</span>
                      </span>
                      <span className="accordion-right">
                        <span className="accordion-count">{items.length}</span>
                        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </span>
                    </button>

                    {isOpen && (
                      <ul className="part-list">
                        {items.map((part) => {
                          const isSelected = selectedPart?.id === part.id;
                          return (
                            <li key={part.id}>
                              <button
                                type="button"
                                className={`part-row ${isSelected ? 'is-selected' : ''}`}
                                onClick={() => onSelectPart(part.id)}
                              >
                                <span
                                  className="part-swatch"
                                  style={{ backgroundColor: part.color }}
                                  aria-hidden="true"
                                />
                                <span className="part-row-text">
                                  <span className="part-row-name">{part.name}</span>
                                  <span className="part-row-latin">{part.latinName}</span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })
            )}
            <p className="disclaimer-note directory-disclaimer">
              {language === 'id' ? OPEN_ANATOMY_ATTRIBUTION_ID : OPEN_ANATOMY_ATTRIBUTION_EN}
            </p>
          </div>
        ) : null}

        {/* =============================================================== */}
        {/* SYMPTOMS TAB                                                    */}
        {/* =============================================================== */}
        {tab === 'symptoms' && localizedSelectedSymptom && !normalizedQuery ? (
          <div className="detail-view">
            <button type="button" className="back-link" onClick={onClearSymptom}>
              <ArrowLeft size={14} />
              <span>{t.allSymptoms}</span>
            </button>

            <div className="detail-header">
              <div className={`severity-pill sev-pill-${localizedSelectedSymptom.severity}`}>
                <Stethoscope size={12} />
                <span>{t.severityLabel[localizedSelectedSymptom.severity]}</span>
              </div>
              <h2 className="detail-title">{localizedSelectedSymptom.name}</h2>
            </div>

            <p className="detail-summary">{localizedSelectedSymptom.summary}</p>

            <section className="detail-section">
              <h3 className="detail-section-title">{t.highlightedOnModel}</h3>
              <div className="chip-list">
                {localizedSelectedSymptom.affectedPartIds.map((pid) => {
                  const p = ANATOMY_PART_MAP[pid];
                  if (!p) return null;
                  return (
                    <button
                      key={pid}
                      type="button"
                      className="link-chip"
                      onClick={() => onSelectPart(pid)}
                    >
                      <span
                        className="color-dot"
                        style={{ backgroundColor: p.color }}
                        aria-hidden="true"
                      />
                      <span>{getPartDisplayName(p, language)}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="detail-section">
              <h3 className="detail-section-title">{t.commonCauses}</h3>
              <ul className="detail-list">
                {localizedSelectedSymptom.possibleCauses.map((cause) => (
                  <li key={cause}>{cause}</li>
                ))}
              </ul>
            </section>

            <div className="care-callout" role="note">
              <AlertCircle size={15} className="care-icon" />
              <div>
                <p className="care-heading">{t.whenToSeekCare}</p>
                <p className="care-body">{localizedSelectedSymptom.whenToSeekCare}</p>
              </div>
            </div>

            <p className="disclaimer-note">{t.disclaimerDetail}</p>
          </div>
        ) : tab === 'symptoms' ? (
          <div className="directory-list">
            {groupedSymptoms.length === 0 ? (
              <div className="empty-state">{t.noSymptomMatch(searchQuery)}</div>
            ) : (
              groupedSymptoms.map(({ category, items }) => (
                <div key={category.id} className="symptom-group">
                  <div className="symptom-group-head">
                    <span
                      className="color-dot"
                      style={{ backgroundColor: category.color }}
                      aria-hidden="true"
                    />
                    <span>{t.symptomCategories[category.id]}</span>
                  </div>
                  <ul className="part-list">
                    {items.map((sym) => {
                      const isSelected = selectedSymptom?.id === sym.id;
                      return (
                        <li key={sym.id}>
                          <button
                            type="button"
                            className={`part-row ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => onSelectSymptom(sym.id)}
                          >
                            <span
                              className={`sev-dot sev-${sym.severity}`}
                              aria-hidden="true"
                            />
                            <span className="part-row-text">
                              <span className="part-row-name">{sym.name}</span>
                              <span className="part-row-latin">
                                {t.linkedStructures(sym.affectedPartIds.length)}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
            <p className="disclaimer-note directory-disclaimer">{t.disclaimerDirectory}</p>
          </div>
        ) : null}
      </div>

      <footer className="inspector-footer">
        <span>Crafted by afthdev.ai</span>
      </footer>
    </aside>
  );
}
