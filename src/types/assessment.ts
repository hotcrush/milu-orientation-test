export type GenderIdentity = 'female' | 'male' | 'nonbinary' | 'undisclosed';

export type TestMode = 'full' | 'quick';

export type DimensionKey =
  | 'dominance'
  | 'submission'
  | 'sensuality'
  | 'romance'
  | 'openness'
  | 'tension'
  | 'attachment'
  | 'boundary';

export type SubTraitKey =
  | 'atmosphere'
  | 'roleplay'
  | 'tactile'
  | 'aftercare'
  | 'restraint'
  | 'consent';

export interface Question {
  id: string;
  order: number;
  dimension: DimensionKey;
  subTrait: SubTraitKey;
  sceneTag: string;
  text: string;
  hint?: string;
  reverse?: boolean;
  inQuickMode?: boolean;
}

export type LikertValue = 1 | 2 | 3 | 4 | 5;

export type AnswersMap = Record<string, LikertValue>;

export interface DimensionMeta {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  englishLabel: string;
  description: string;
}

export interface DimensionResult {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  score: number; // 0 - 100
  levelLabel: string;
  interpretation: string;
}

export interface SubTraitResult {
  key: SubTraitKey;
  label: string;
  score: number; // 0 - 100
  caption: string;
}

export type PowerRoleCode = 'DOM' | 'DOM_LEAN' | 'SWITCH' | 'SUB_LEAN' | 'SUB' | 'EQUAL';

export interface PowerDynamicProfile {
  code: PowerRoleCode;
  /** 0 = pure Dom, 50 = balanced Switch, 100 = pure Sub */
  balancePosition: number;
  domScore: number;
  subScore: number;
  label: string;
  description: string;
  isEgalitarian: boolean;
}

export interface SensualQuadrantProfile {
  romanceScore: number;
  sensualityScore: number;
  label: string;
  description: string;
}

export interface ArchetypeProfile {
  id: string;
  title: string;
  deerName: string;
  englishSubtitle: string;
  roleTag: string;
  summary: string;
  deepAnalysis: string;
  tags: string[];
  chemistryTip: string;
  bestMatch: string;
  guidance: string[];
}

export interface AssessmentReport {
  id: string;
  createdAt: string;
  mode: TestMode;
  gender: GenderIdentity;
  answeredCount: number;
  totalCount: number;
  archetype: ArchetypeProfile;
  powerDynamic: PowerDynamicProfile;
  sensualQuadrant: SensualQuadrantProfile;
  dimensions: DimensionResult[];
  subTraits: SubTraitResult[];
  personalizedAdvice: string[];
  answers: AnswersMap;
}

export interface DraftSession {
  mode: TestMode;
  gender: GenderIdentity;
  currentIndex: number;
  answers: AnswersMap;
  updatedAt: string;
}
