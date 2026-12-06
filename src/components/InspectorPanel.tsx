import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Stethoscope,
} from 'lucide-react';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import { ANATOMY_SYSTEMS, SYMPTOM_CATEGORIES, SYSTEM_META_MAP } from '../data/systems';
import { getSymptomsForPart } from '../data/symptoms';
import type { AnatomyPart, Gender, Symptom, SystemId } from '../types/anatomy';

export type InspectorTab = 'anatomy' | 'symptoms';

interface InspectorPanelProps {
  tab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  gender: Gender;
  parts: AnatomyPart[];
  symptoms: Symptom[];
  searchQuery: string;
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
  tab,
  onTabChange,
  gender,
  parts,
  symptoms,
  searchQuery,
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
  const [expandedSystems, setExpandedSystems] = useState<Record<string, boolean>>({
    skeletal: true,
    cardiovascular: true,
    respiratory: true,
    digestive: true,
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredParts = useMemo(() => {
    if (!normalizedQuery) return parts;
    return parts.filter(
      (p) =>
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.latinName.toLowerCase().includes(normalizedQuery) ||
        SYSTEM_META_MAP[p.system].name.toLowerCase().includes(normalizedQuery) ||
        p.summary.toLowerCase().includes(normalizedQuery),
    );
  }, [parts, normalizedQuery]);

  const filteredSymptoms = useMemo(() => {
    if (!normalizedQuery) return symptoms;
    return symptoms.filter((s) => {
      if (
        s.name.toLowerCase().includes(normalizedQuery) ||
        s.summary.toLowerCase().includes(normalizedQuery)
      ) {
        return true;
      }
      return s.affectedPartIds.some((pid) =>
        ANATOMY_PART_MAP[pid]?.name.toLowerCase().includes(normalizedQuery),
      );
    });
  }, [symptoms, normalizedQuery]);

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

  const relatedSymptomsForPart = useMemo(() => {
    if (!selectedPart) return [];
    return getSymptomsForPart(selectedPart.id, gender);
  }, [selectedPart, gender]);

  return (
    <aside
      className={`inspector ${isOpenMobile ? 'is-open-mobile' : ''}`}
      aria-label="Anatomy and symptoms directory"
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
          <span>Anatomy</span>
          <span className="tab-count">{filteredParts.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'symptoms'}
          className={`inspector-tab ${tab === 'symptoms' ? 'is-active' : ''}`}
          onClick={() => onTabChange('symptoms')}
        >
          <span>Symptoms</span>
          <span className="tab-count">{filteredSymptoms.length}</span>
        </button>
      </div>

      <div className="inspector-body">
        {/* =============================================================== */}
        {/* ANATOMY TAB                                                     */}
        {/* =============================================================== */}
        {tab === 'anatomy' && selectedPart && !normalizedQuery ? (
          <div className="detail-view">
            <button type="button" className="back-link" onClick={onClearPart}>
              <ArrowLeft size={14} />
              <span>All anatomy systems</span>
            </button>

            <div className="detail-header">
              <div className="detail-system-pill">
                <span
                  className="color-dot"
                  style={{ backgroundColor: selectedPart.color }}
                  aria-hidden="true"
                />
                <span>{SYSTEM_META_MAP[selectedPart.system].name}</span>
              </div>
              <h2 className="detail-title">{selectedPart.name}</h2>
              <p className="detail-latin">{selectedPart.latinName}</p>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="action-btn"
                onClick={() => onFocusPart(selectedPart)}
              >
                <Crosshair size={14} />
                <span>Focus 3D</span>
              </button>
              <button
                type="button"
                className={`action-btn ${isolatedPartId === selectedPart.id ? 'is-active' : ''}`}
                onClick={() => onToggleIsolate(selectedPart.id)}
              >
                {isolatedPartId === selectedPart.id ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{isolatedPartId === selectedPart.id ? 'Show All' : 'Isolate'}</span>
              </button>
            </div>

            <p className="detail-summary">{selectedPart.summary}</p>

            <section className="detail-section">
              <h3 className="detail-section-title">Key Functions</h3>
              <ul className="detail-list">
                {selectedPart.functions.map((fn) => (
                  <li key={fn}>{fn}</li>
                ))}
              </ul>
            </section>

            <section className="detail-section">
              <h3 className="detail-section-title">Anatomical Facts</h3>
              <dl className="facts-grid">
                {selectedPart.facts.map((f) => (
                  <div key={f.label} className="fact-item">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {relatedSymptomsForPart.length > 0 && (
              <section className="detail-section">
                <h3 className="detail-section-title">Related Symptoms</h3>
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
              <div className="empty-state">
                No anatomical structures match “{searchQuery}”.
              </div>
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
                        <span className="accordion-title">{system.name}</span>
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
          </div>
        ) : null}

        {/* =============================================================== */}
        {/* SYMPTOMS TAB                                                    */}
        {/* =============================================================== */}
        {tab === 'symptoms' && selectedSymptom && !normalizedQuery ? (
          <div className="detail-view">
            <button type="button" className="back-link" onClick={onClearSymptom}>
              <ArrowLeft size={14} />
              <span>All symptoms</span>
            </button>

            <div className="detail-header">
              <div className={`severity-pill sev-pill-${selectedSymptom.severity}`}>
                <Stethoscope size={12} />
                <span>
                  {selectedSymptom.severity === 'urgent'
                    ? 'Urgent Awareness'
                    : selectedSymptom.severity === 'moderate'
                      ? 'Moderate Evaluation'
                      : 'Common / Mild'}
                </span>
              </div>
              <h2 className="detail-title">{selectedSymptom.name}</h2>
            </div>

            <p className="detail-summary">{selectedSymptom.summary}</p>

            <section className="detail-section">
              <h3 className="detail-section-title">Highlighted on 3D Model</h3>
              <div className="chip-list">
                {selectedSymptom.affectedPartIds.map((pid) => {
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
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="detail-section">
              <h3 className="detail-section-title">Common Possible Causes</h3>
              <ul className="detail-list">
                {selectedSymptom.possibleCauses.map((cause) => (
                  <li key={cause}>{cause}</li>
                ))}
              </ul>
            </section>

            <div className="care-callout" role="note">
              <AlertCircle size={15} className="care-icon" />
              <div>
                <p className="care-heading">When to seek care</p>
                <p className="care-body">{selectedSymptom.whenToSeekCare}</p>
              </div>
            </div>

            <p className="disclaimer-note">
              Educational anatomy reference only — not a substitute for professional medical diagnosis.
            </p>
          </div>
        ) : tab === 'symptoms' ? (
          <div className="directory-list">
            {groupedSymptoms.length === 0 ? (
              <div className="empty-state">
                No symptoms match “{searchQuery}”.
              </div>
            ) : (
              groupedSymptoms.map(({ category, items }) => (
                <div key={category.id} className="symptom-group">
                  <div className="symptom-group-head">
                    <span
                      className="color-dot"
                      style={{ backgroundColor: category.color }}
                      aria-hidden="true"
                    />
                    <span>{category.label}</span>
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
                                {sym.affectedPartIds.length} linked structures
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
            <p className="disclaimer-note directory-disclaimer">
              Select any symptom to highlight its linked anatomical structures directly on the 3D model.
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
