import { PRICING_CONFIG } from '../config/pricing';

export type UnlockScope = 'pro' | 'proplus' | 'factor23' | 'milu' | 'bdsm' | 'couple';

export interface LicenseState {
  isPro: boolean;
  isProPlus: boolean;
  unlockedModules: Exclude<UnlockScope, 'pro' | 'proplus'>[];
  activatedCodes: string[];
  updatedAt?: string;
}

const LICENSE_STORAGE_KEY = 'milu_license_state_v1';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_SALT = 'MILU-2026-VELVET-SPECTRUM-V1';

function getSalt(): string {
  try {
    const envSalt = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_LICENSE_SALT;
    return envSalt && envSalt.trim().length >= 6 ? envSalt.trim() : DEFAULT_SALT;
  } catch {
    return DEFAULT_SALT;
  }
}

export function computeKeyChecksum(prefix: string, body4: string, salt = getSalt()): string {
  const input = `${prefix}:${body4}:${salt}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + ((h1 << 5) | (h1 >>> 27));
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  const mixed = ((h1 ^ (h2 >>> 13)) >>> 0) + Math.imul(h2, 0xc2b2ae35);
  let val = mixed >>> 0;
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[val % ALPHABET.length];
    val = Math.floor(val / ALPHABET.length) ^ ((h1 >>> (i * 5)) & 31);
  }
  return out;
}

export interface KeyValidationResult {
  valid: boolean;
  tier?: 'proplus' | 'pro' | 'single';
  normalizedCode?: string;
  error?: string;
}

/**
 * Master owner/admin activation codes (always unlock full PRO+ including all Pro modules)
 */
const MASTER_PROPLUS_CODES = new Set(['MLP-2FA2FA2FA']);

/**
 * Valid formats:
 * - PRO+ All-Access (¥39.9): MLX-XXXX-XXXX  (includes 18+ X-Edition + all Pro)
 * - Pro All-Access  (¥19.9): MLP-XXXX-XXXX
 * - Single Module   (¥9.9):  ML1-XXXX-XXXX
 * - Master PRO+ code:        MLP-2FA2FA2FA
 */
export function validateActivationCode(rawCode: string): KeyValidationResult {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  if (MASTER_PROPLUS_CODES.has(normalized)) {
    return {
      valid: true,
      tier: 'proplus',
      normalizedCode: normalized,
    };
  }

  const match = normalized.match(/^(MLX|MLP|ML1)-([A-Z2-9]{4})-([A-Z2-9]{4})$/);
  if (!match) {
    return {
      valid: false,
      error: '激活码格式不正确，应为 MLX-XXXX-XXXX（PRO+）、MLP-XXXX-XXXX（Pro）或 ML1-XXXX-XXXX（单项）',
    };
  }

  const [, prefix, body, sig] = match;
  const expected = computeKeyChecksum(prefix, body);
  if (sig !== expected) {
    return {
      valid: false,
      error: '激活码校验未通过，请检查是否输入错误或联系客服核对',
    };
  }

  return {
    valid: true,
    tier: prefix === 'MLX' ? 'proplus' : prefix === 'MLP' ? 'pro' : 'single',
    normalizedCode: normalized,
  };
}

export function loadLicenseState(): LicenseState {
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return { isPro: false, isProPlus: false, unlockedModules: [], activatedCodes: [] };
    const parsed = JSON.parse(raw) as Partial<LicenseState>;
    const activatedCodes = Array.isArray(parsed?.activatedCodes) ? parsed.activatedCodes : [];
    const hasMaster = activatedCodes.some((c) => MASTER_PROPLUS_CODES.has(c));
    return {
      isPro: Boolean(parsed?.isPro) || Boolean(parsed?.isProPlus) || hasMaster,
      isProPlus: Boolean(parsed?.isProPlus) || hasMaster,
      unlockedModules: Array.isArray(parsed?.unlockedModules) ? parsed.unlockedModules : [],
      activatedCodes,
      updatedAt: parsed?.updatedAt,
    };
  } catch {
    return { isPro: false, isProPlus: false, unlockedModules: [], activatedCodes: [] };
  }
}

export function saveLicenseState(state: LicenseState): void {
  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function redeemActivationCode(
  rawCode: string,
  targetModule?: Exclude<UnlockScope, 'pro' | 'proplus'>
): { ok: boolean; state: LicenseState; message: string } {
  const current = loadLicenseState();
  const check = validateActivationCode(rawCode);
  if (!check.valid || !check.normalizedCode || !check.tier) {
    return { ok: false, state: current, message: check.error ?? '无效激活码' };
  }

  if (check.tier === 'proplus') {
    const next: LicenseState = {
      isPro: true,
      isProPlus: true,
      unlockedModules: ['factor23', 'milu', 'bdsm', 'couple'],
      activatedCodes: Array.from(new Set([...current.activatedCodes, check.normalizedCode])),
      updatedAt: new Date().toISOString(),
    };
    saveLicenseState(next);
    return {
      ok: true,
      state: next,
      message: '已成功激活全站 PRO+ 永久通行证（含 18+ X 进阶版、全部 Pro 完整测评与无水印海报）！',
    };
  }

  if (check.tier === 'pro') {
    const next: LicenseState = {
      isPro: true,
      isProPlus: current.isProPlus,
      unlockedModules: ['factor23', 'milu', 'bdsm', 'couple'],
      activatedCodes: Array.from(new Set([...current.activatedCodes, check.normalizedCode])),
      updatedAt: new Date().toISOString(),
    };
    saveLicenseState(next);
    return {
      ok: true,
      state: next,
      message: '已成功激活全站 Pro 永久通行证，全部常规完整版测评、双人对比与无水印海报已开放！',
    };
  }

  const moduleToUnlock: Exclude<UnlockScope, 'pro' | 'proplus'> = targetModule ?? 'factor23';
  const nextModules = Array.from(new Set([...current.unlockedModules, moduleToUnlock]));
  const next: LicenseState = {
    isPro: current.isPro,
    isProPlus: current.isProPlus,
    unlockedModules: nextModules,
    activatedCodes: Array.from(new Set([...current.activatedCodes, check.normalizedCode])),
    updatedAt: new Date().toISOString(),
  };
  saveLicenseState(next);
  return {
    ok: true,
    state: next,
    message: '单项完整版权限已激活！可立即开始当前完整测评并导出无水印高清海报。',
  };
}

export function hasModuleAccess(
  license: LicenseState,
  scope: UnlockScope
): boolean {
  if (!PRICING_CONFIG.enabled) return true;
  if (license.isProPlus) return true;
  if (scope === 'proplus') return false;
  if (license.isPro) return true;
  if (scope === 'pro') return false;
  return license.unlockedModules.includes(scope);
}
