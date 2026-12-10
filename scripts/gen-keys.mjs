#!/usr/bin/env node
/**
 * 麋鹿测评 · 离线批量卡密生成工具（零后端、支持小红书/闲鱼/面包多/爱发电自动发卡）
 *
 * 用法：
 *   node scripts/gen-keys.mjs proplus 20   # 生成 20 个全站 PRO+ 激活码 (MLX-XXXX-XXXX)
 *   node scripts/gen-keys.mjs pro 20       # 生成 20 个全站 Pro 激活码  (MLP-XXXX-XXXX)
 *   node scripts/gen-keys.mjs single 20    # 生成 20 个单项解锁激活码   (ML1-XXXX-XXXX)
 *   VITE_LICENSE_SALT=你的自定义密钥 node scripts/gen-keys.mjs pro 50
 */
import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_SALT = 'MILU-2026-VELVET-SPECTRUM-V1';

const tierArg = (process.argv[2] || 'pro').toLowerCase();
const countArg = Math.max(1, Math.min(500, Number(process.argv[3]) || 10));
const salt =
  process.env.VITE_LICENSE_SALT && process.env.VITE_LICENSE_SALT.trim().length >= 6
    ? process.env.VITE_LICENSE_SALT.trim()
    : DEFAULT_SALT;

const prefix =
  tierArg === 'proplus' || tierArg === 'mlx'
    ? 'MLX'
    : tierArg === 'single'
      ? 'ML1'
      : 'MLP';

function computeChecksum(pref, body4, secret) {
  const input = `${pref}:${body4}:${secret}`;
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

function randomBody4() {
  const bytes = crypto.randomBytes(4);
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

const generated = new Set();
while (generated.size < countArg) {
  const body = randomBody4();
  const sig = computeChecksum(prefix, body, salt);
  generated.add(`${prefix}-${body}-${sig}`);
}

const label =
  prefix === 'MLX'
    ? '全站 PRO+ (¥39.9 · 含 X 18+版)'
    : prefix === 'MLP'
      ? '全站 Pro (¥19.9)'
      : '单项解锁 (¥9.9)';
console.log(`# 麋鹿测评卡密列表 | 类型: ${label} | 数量: ${countArg}`);
for (const code of generated) {
  console.log(code);
}
