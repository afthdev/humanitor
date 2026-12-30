import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ANATOMY_PART_MAP, ANATOMY_PARTS, getPartsForGender } from '../data/anatomyParts';
import { ALL_SYSTEM_IDS, FILTER_PRESETS, SYSTEM_META_MAP } from '../data/systems';
import { getSymptomsForGender, getSymptomsForPart, SYMPTOMS } from '../data/symptoms';
import { ANATOMY_ID_TRANSLATIONS } from '../i18n/anatomyId';
import { SYMPTOM_ID_TRANSLATIONS } from '../i18n/symptomsId';
import { buildMuscularSystem } from '../scene/builders/buildMuscles';
import { buildAllOrganSystems } from '../scene/builders/buildOrgans';
import { buildSkeletonSystem } from '../scene/builders/buildSkeleton';
import { buildSkinSystem } from '../scene/builders/buildSkin';
import { getGenderProportions } from '../scene/geometryUtils';
import {
  generateWorldBoxUVs,
  GLB_NODE_MAP,
  resolveSkinRegionFromHit,
} from '../scene/glbAnatomyMapper';
import type { ProceduralTextureSet } from '../scene/textures';

function makeDummyTextures(): ProceduralTextureSet {
  const dummy = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  return {
    boneAlbedo: dummy as unknown as THREE.CanvasTexture,
    boneBump: dummy as unknown as THREE.CanvasTexture,
    boneNormal: dummy as unknown as THREE.CanvasTexture,
    boneRoughness: dummy as unknown as THREE.CanvasTexture,
    muscleAlbedo: dummy as unknown as THREE.CanvasTexture,
    muscleTendonAlbedo: dummy as unknown as THREE.CanvasTexture,
    muscleBump: dummy as unknown as THREE.CanvasTexture,
    muscleNormal: dummy as unknown as THREE.CanvasTexture,
    muscleRoughness: dummy as unknown as THREE.CanvasTexture,
    brainAlbedo: dummy as unknown as THREE.CanvasTexture,
    brainBump: dummy as unknown as THREE.CanvasTexture,
    brainNormal: dummy as unknown as THREE.CanvasTexture,
    lungAlbedo: dummy as unknown as THREE.CanvasTexture,
    organBump: dummy as unknown as THREE.CanvasTexture,
    organNormal: dummy as unknown as THREE.CanvasTexture,
    organRoughness: dummy as unknown as THREE.CanvasTexture,
    skinAlbedo: dummy as unknown as THREE.CanvasTexture,
    skinBump: dummy as unknown as THREE.CanvasTexture,
    skinNormal: dummy as unknown as THREE.CanvasTexture,
    skinRoughness: dummy as unknown as THREE.CanvasTexture,
    irisMap: dummy as unknown as THREE.CanvasTexture,
    dispose: () => dummy.dispose(),
  };
}

function collectPartIds(root: THREE.Object3D): Set<string> {
  const ids = new Set<string>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && typeof obj.userData.partId === 'string') {
      ids.add(obj.userData.partId);
    }
  });
  return ids;
}

describe('Humanitor anatomy & symptoms data integrity', () => {
  it('assigns every anatomy part a unique ID and valid anatomical system', () => {
    const seen = new Set<string>();
    for (const part of ANATOMY_PARTS) {
      expect(seen.has(part.id)).toBe(false);
      seen.add(part.id);
      expect(SYSTEM_META_MAP[part.system]).toBeDefined();
      expect(part.functions.length).toBeGreaterThan(0);
      expect(part.facts.length).toBeGreaterThan(0);
    }
  });

  it('links every symptom affectedPartId to a valid anatomy part', () => {
    for (const sym of SYMPTOMS) {
      expect(sym.affectedPartIds.length).toBeGreaterThan(0);
      for (const pid of sym.affectedPartIds) {
        expect(ANATOMY_PART_MAP[pid]).toBeDefined();
      }
    }
  });

  it('separates male and female reproductive structures and symptoms properly', () => {
    const maleParts = getPartsForGender('male').map((p) => p.id);
    const femaleParts = getPartsForGender('female').map((p) => p.id);

    expect(maleParts).toContain('prostate');
    expect(maleParts).toContain('testes');
    expect(maleParts).not.toContain('uterus');
    expect(maleParts).not.toContain('ovaries');
    expect(maleParts).not.toContain('mammary_glands');

    expect(femaleParts).toContain('uterus');
    expect(femaleParts).toContain('ovaries');
    expect(femaleParts).toContain('mammary_glands');
    expect(femaleParts).not.toContain('prostate');
    expect(femaleParts).not.toContain('testes');

    const maleSymptoms = getSymptomsForGender('male').map((s) => s.id);
    const femaleSymptoms = getSymptomsForGender('female').map((s) => s.id);
    expect(maleSymptoms).toContain('male_prostate_discomfort');
    expect(maleSymptoms).not.toContain('female_pelvic_cramping');
    expect(femaleSymptoms).toContain('female_pelvic_cramping');
    expect(femaleSymptoms).not.toContain('male_prostate_discomfort');
  });

  it('returns reverse-linked symptoms for major organs like the heart', () => {
    const heartSymptoms = getSymptomsForPart('heart', 'male');
    expect(heartSymptoms.some((s) => s.id === 'chest_tightness')).toBe(true);
    expect(heartSymptoms.some((s) => s.id === 'heart_palpitations')).toBe(true);
  });

  it('defines visibility flags for all systems in every filter preset', () => {
    for (const preset of FILTER_PRESETS) {
      for (const sysId of ALL_SYSTEM_IDS) {
        expect(typeof preset.visibility[sysId]).toBe('boolean');
      }
    }
  });

  it('builds a real 3D mesh for EVERY cataloged anatomy part in both male and female models', () => {
    const textures = makeDummyTextures();

    for (const gender of ['male', 'female'] as const) {
      const props = getGenderProportions(gender);
      const root = new THREE.Group();
      root.add(buildSkinSystem(props, 0.25));
      root.add(buildSkeletonSystem(props, textures));
      root.add(buildMuscularSystem(props, textures, 0.5));
      const organs = buildAllOrganSystems(props, textures);
      root.add(
        organs.cardiovascular,
        organs.respiratory,
        organs.digestive,
        organs.nervous,
        organs.endocrine,
        organs.urinary,
        organs.reproductive,
      );

      const builtPartIds = collectPartIds(root);
      const expectedParts = getPartsForGender(gender);

      for (const part of expectedParts) {
        expect(builtPartIds.has(part.id), `Missing 3D mesh for ${gender}:${part.id}`).toBe(true);
      }
    }

    textures.dispose();
  });

  it('provides complete Bahasa Indonesia translations for every anatomy part and symptom', () => {
    expect(ANATOMY_PARTS.length).toBeGreaterThanOrEqual(75);
    expect(SYMPTOMS.length).toBeGreaterThanOrEqual(46);

    for (const part of ANATOMY_PARTS) {
      const tr = ANATOMY_ID_TRANSLATIONS[part.id];
      expect(tr, `Missing Indonesian anatomy translation for ${part.id}`).toBeDefined();
      expect(tr.name.trim().length).toBeGreaterThan(0);
      expect(tr.summary.trim().length).toBeGreaterThan(0);
      expect(tr.functions.length).toBeGreaterThan(0);
      expect(tr.facts.length).toBeGreaterThan(0);
    }

    for (const sym of SYMPTOMS) {
      const tr = SYMPTOM_ID_TRANSLATIONS[sym.id];
      expect(tr, `Missing Indonesian symptom translation for ${sym.id}`).toBeDefined();
      expect(tr.name.trim().length).toBeGreaterThan(0);
      expect(tr.summary.trim().length).toBeGreaterThan(0);
      expect(tr.possibleCauses.length).toBeGreaterThan(0);
      expect(tr.whenToSeekCare.trim().length).toBeGreaterThan(0);
    }
  });

  it('maps every GLB medical mesh node to a valid Humanitor part and system, and generates box UVs', () => {
    const entries = Object.entries(GLB_NODE_MAP);
    expect(entries.length).toBeGreaterThanOrEqual(125);
    for (const [nodeName, mapping] of entries) {
      expect(ANATOMY_PART_MAP[mapping.partId], `Invalid partId for GLB node ${nodeName}`).toBeDefined();
      expect(SYSTEM_META_MAP[mapping.systemId], `Invalid systemId for GLB node ${nodeName}`).toBeDefined();
    }

    const box = new THREE.BoxGeometry(0.4, 0.6, 0.3);
    box.deleteAttribute('uv');
    expect(box.getAttribute('uv')).toBeUndefined();
    generateWorldBoxUVs(box, new THREE.Matrix4(), 6);
    const uv = box.getAttribute('uv');
    expect(uv).toBeDefined();
    expect(uv.count).toBe(box.getAttribute('position').count);
    box.dispose();

    expect(resolveSkinRegionFromHit(new THREE.Vector3(0, 1.62, 0), 1.72)).toBe('skin_head_neck');
    expect(resolveSkinRegionFromHit(new THREE.Vector3(0, 1.15, 0), 1.72)).toBe('skin_torso');
    expect(resolveSkinRegionFromHit(new THREE.Vector3(0.24, 1.10, 0), 1.72)).toBe('skin_limbs');
  });
});
