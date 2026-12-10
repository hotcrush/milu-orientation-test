import type { BdsmReport } from '../data/bdsmModule';
import type { CoupleMatchReport } from '../data/coupleModule';
import type { Factor23Report } from '../data/factor23Module';
import type { PurityReport } from '../data/proPlusModule';
import type { SriReport } from '../data/sriModule';
import type { AssessmentReport, DraftSession } from '../types/assessment';

export type SuiteHistoryItem =
  | { kind: 'factor23'; id: string; createdAt: string; report: Factor23Report }
  | { kind: 'milu'; id: string; createdAt: string; report: AssessmentReport }
  | { kind: 'bdsm'; id: string; createdAt: string; report: BdsmReport }
  | { kind: 'sri'; id: string; createdAt: string; report: SriReport }
  | { kind: 'couple'; id: string; createdAt: string; report: CoupleMatchReport }
  | { kind: 'purity'; id: string; createdAt: string; report: PurityReport };

const DRAFT_KEY = 'milu_preference_draft_v2';
const LEGACY_HISTORY_KEY = 'milu_preference_history_v2';
const SUITE_HISTORY_KEY = 'milu_midnight_suite_history_v1';
const MAX_HISTORY = 24;

export function saveDraft(draft: DraftSession): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

export function loadDraft(): DraftSession | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftSession;
    if (!parsed || typeof parsed !== 'object' || !parsed.answers) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function loadSuiteHistory(): SuiteHistoryItem[] {
  try {
    const raw = localStorage.getItem(SUITE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SuiteHistoryItem[];
      if (Array.isArray(parsed)) return parsed;
    }
    // Migrate legacy v2 Milu-only reports seamlessly
    const legacyRaw = localStorage.getItem(LEGACY_HISTORY_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as AssessmentReport[];
      if (Array.isArray(legacy) && legacy.length > 0) {
        const migrated: SuiteHistoryItem[] = legacy.map((r) => ({
          kind: 'milu',
          id: r.id,
          createdAt: r.createdAt,
          report: r,
        }));
        localStorage.setItem(SUITE_HISTORY_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function saveSuiteHistoryItem(item: SuiteHistoryItem): SuiteHistoryItem[] {
  const existing = loadSuiteHistory().filter((x) => x.id !== item.id);
  const updated = [item, ...existing].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(SUITE_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function deleteSuiteHistoryItem(id: string): SuiteHistoryItem[] {
  const updated = loadSuiteHistory().filter((x) => x.id !== id);
  try {
    localStorage.setItem(SUITE_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearSuiteHistory(): void {
  try {
    localStorage.removeItem(SUITE_HISTORY_KEY);
    localStorage.removeItem(LEGACY_HISTORY_KEY);
  } catch {
    // Ignore
  }
}
