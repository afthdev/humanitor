import type { AnatomyPart, Language, Symptom } from '../types/anatomy';
import { ANATOMY_ID_TRANSLATIONS } from './anatomyId';
import { SYMPTOM_ID_TRANSLATIONS } from './symptomsId';

export function localizePart(part: AnatomyPart, lang: Language): AnatomyPart {
  if (lang === 'en') return part;
  const tr = ANATOMY_ID_TRANSLATIONS[part.id];
  if (!tr) return part;
  return {
    ...part,
    name: tr.name,
    summary: tr.summary,
    functions: tr.functions,
    facts: tr.facts,
  };
}

export function localizeSymptom(symptom: Symptom, lang: Language): Symptom {
  if (lang === 'en') return symptom;
  const tr = SYMPTOM_ID_TRANSLATIONS[symptom.id];
  if (!tr) return symptom;
  return {
    ...symptom,
    name: tr.name,
    summary: tr.summary,
    possibleCauses: tr.possibleCauses,
    whenToSeekCare: tr.whenToSeekCare,
  };
}

export function getPartDisplayName(part: AnatomyPart, lang: Language): string {
  if (lang === 'id') {
    return ANATOMY_ID_TRANSLATIONS[part.id]?.name ?? part.name;
  }
  return part.name;
}

/**
 * Matches a search query against both English and Indonesian names/summaries + Latin name,
 * so users can search seamlessly in either language.
 */
export function matchesPartQuery(part: AnatomyPart, normalizedQuery: string): boolean {
  const idTr = ANATOMY_ID_TRANSLATIONS[part.id];
  if (
    part.name.toLowerCase().includes(normalizedQuery) ||
    part.latinName.toLowerCase().includes(normalizedQuery) ||
    part.summary.toLowerCase().includes(normalizedQuery)
  ) {
    return true;
  }
  if (
    idTr &&
    (idTr.name.toLowerCase().includes(normalizedQuery) ||
      idTr.summary.toLowerCase().includes(normalizedQuery))
  ) {
    return true;
  }
  return false;
}

export function matchesSymptomQuery(
  symptom: Symptom,
  normalizedQuery: string,
  partMap: Record<string, AnatomyPart>,
): boolean {
  const idTr = SYMPTOM_ID_TRANSLATIONS[symptom.id];
  if (
    symptom.name.toLowerCase().includes(normalizedQuery) ||
    symptom.summary.toLowerCase().includes(normalizedQuery)
  ) {
    return true;
  }
  if (
    idTr &&
    (idTr.name.toLowerCase().includes(normalizedQuery) ||
      idTr.summary.toLowerCase().includes(normalizedQuery))
  ) {
    return true;
  }
  return symptom.affectedPartIds.some((pid) => {
    const p = partMap[pid];
    return p ? matchesPartQuery(p, normalizedQuery) : false;
  });
}
