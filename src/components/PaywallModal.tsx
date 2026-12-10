import { useEffect, useState } from 'react';
import {
  ArrowSquareOut,
  Check,
  CheckCircle,
  Crown,
  Key,
  QrCode,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { PRICING_CONFIG } from '../config/pricing';
import {
  redeemActivationCode,
  type LicenseState,
  type UnlockScope,
} from '../utils/license';

interface PaywallModalProps {
  open: boolean;
  targetScope: UnlockScope;
  reasonText?: string;
  license: LicenseState;
  onClose: () => void;
  onLicenseUpdated: (next: LicenseState) => void;
}

const SCOPE_LABELS: Record<UnlockScope, string> = {
  pro: '全站 Pro 永久通行证',
  factor23: 'A–W 23 维 69 题完整版',
  milu: '麋鹿八维 48 题完整版',
  bdsm: 'BDSM 16 维完整角色谱',
  couple: '双人愿望清单与 P2P 叠加对比',
};

const PRO_PERKS = [
  '解锁 A–W 23 维 69 题完整版 & 麋鹿 48 题完整版',
  '解锁 BDSM 16 维完整角色谱 & 双人愿望清单匹配',
  '解锁 P2P 双人 23 维叠加星芒雷达对比',
  '永久免费导出小红书 / 抖音 / X 高清无水印海报',
];

export function PaywallModal({
  open,
  targetScope,
  reasonText,
  license,
  onClose,
  onLicenseUpdated,
}: PaywallModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'single'>('pro');
  const [payMethod, setPayMethod] = useState<'wechat' | 'alipay'>('wechat');
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    setSelectedPlan('pro');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const targetModule: Exclude<UnlockScope, 'pro'> =
    targetScope === 'pro' ? 'factor23' : targetScope;

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) {
      setFeedback({ ok: false, text: '请输入 12 位激活码（如 MLP-XXXX-XXXX）' });
      return;
    }
    const res = redeemActivationCode(codeInput, targetModule);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      onLicenseUpdated(res.state);
      setCodeInput('');
      window.setTimeout(() => {
        onClose();
      }, 900);
    }
  };

  const activePrice =
    selectedPlan === 'pro' ? PRICING_CONFIG.proPrice : PRICING_CONFIG.singlePrice;
  const hasQr =
    payMethod === 'wechat'
      ? PRICING_CONFIG.hasCustomWechatQr
      : PRICING_CONFIG.hasCustomAlipayQr;
  const qrSrc =
    payMethod === 'wechat' ? PRICING_CONFIG.wechatQrPath : PRICING_CONFIG.alipayQrPath;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="解锁完整版权益"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="velvet-card flex max-h-[93dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#F5D6DF]/12 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2">
                <Crown size={20} weight="fill" className="text-[#FDE6C4]" />
                <h2 className="font-editorial text-base font-semibold text-[#FDF6F8] sm:text-lg">
                  {license.isPro ? 'Pro 永久权益已激活' : '解锁完整版与 Pro 权益'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#C4A6B1] transition hover:bg-white/10 hover:text-white"
                aria-label="关闭付费弹窗"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {license.isPro ? (
                <div className="rounded-2xl border border-[#FDE6C4]/35 bg-[#FDE6C4]/10 p-6 text-center">
                  <CheckCircle size={40} weight="fill" className="mx-auto text-[#FDE6C4]" />
                  <h3 className="font-editorial mt-3 text-xl font-semibold text-[#FDF6F8]">
                    全站 Pro 永久通行证已生效
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#DFC6CE] sm:text-sm">
                    本机浏览器已永久解锁全部 5 项完整版测评、P2P 双人叠加雷达与全部高清无水印海报导出权限。
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {reasonText && (
                    <div className="rounded-xl border border-[#E56389]/35 bg-[#D4456E]/15 px-4 py-2.5 text-xs text-[#F7C5D3] sm:text-sm">
                      {reasonText}
                    </div>
                  )}

                  {/* Pricing Cards */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('pro')}
                      className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        selectedPlan === 'pro'
                          ? 'border-[#FDE6C4] bg-gradient-to-br from-[#3D1125]/90 to-[#1A0C14] shadow-[0_12px_32px_rgba(212,69,110,0.28)]'
                          : 'border-[#F5D6DF]/14 bg-white/[0.03] hover:border-[#D4456E]/45'
                      }`}
                    >
                      <span className="rounded-full bg-[#FDE6C4] px-2.5 py-0.5 text-[10px] font-bold text-[#1B110C]">
                        最划算 · 一次买断
                      </span>
                      <div className="mt-2.5 flex w-full items-baseline justify-between">
                        <span className="font-editorial text-base font-semibold text-[#FDF6F8]">
                          全站 Pro 永久解锁
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="tabular-nums text-xs text-[#9E828C] line-through">
                            {PRICING_CONFIG.proOriginalPrice}
                          </span>
                          <span className="tabular-nums text-2xl font-bold text-[#FDE6C4]">
                            {PRICING_CONFIG.proPrice}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-[#D8BFC7]">
                        全站 5 大完整版 + P2P 双人叠加 + 无水印高清海报
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPlan('single')}
                      className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        selectedPlan === 'single'
                          ? 'border-[#E56389] bg-[#D4456E]/20'
                          : 'border-[#F5D6DF]/14 bg-white/[0.03] hover:border-[#D4456E]/45'
                      }`}
                    >
                      <span className="rounded-full border border-[#F5D6DF]/20 bg-white/8 px-2.5 py-0.5 text-[10px] font-medium text-[#F5D6DF]">
                        单模块永久版
                      </span>
                      <div className="mt-2.5 flex w-full items-baseline justify-between">
                        <span className="font-editorial text-base font-semibold text-[#FDF6F8]">
                          单项解锁
                        </span>
                        <span className="tabular-nums text-2xl font-bold text-[#FDF6F8]">
                          {PRICING_CONFIG.singlePrice}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#C4A6B1]">
                        仅永久解锁「{SCOPE_LABELS[targetModule]}」
                      </p>
                    </button>
                  </div>

                  {/* Perks List */}
                  <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#F5D6DF]/10 bg-white/[0.025] p-4 sm:grid-cols-2">
                    {PRO_PERKS.map((perk) => (
                      <div key={perk} className="flex items-start gap-2 text-xs text-[#DFC6CE]">
                        <Check size={14} weight="bold" className="mt-0.5 shrink-0 text-[#F289A7]" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>

                  {/* Step 1: Payment Guide + QR | Step 2: Code Redemption */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {/* Left: Payment QR / Auto Shop */}
                    <div className="rounded-2xl border border-[#F5D6DF]/12 bg-black/25 p-4 md:col-span-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#FDF6F8]">
                          第一步：扫码支付 {activePrice} 获取激活码
                        </span>
                        <div className="flex rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setPayMethod('wechat')}
                            className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                              payMethod === 'wechat'
                                ? 'bg-[#1F8A5B] text-white'
                                : 'text-[#BDA0AA]'
                            }`}
                          >
                            微信
                          </button>
                          <button
                            type="button"
                            onClick={() => setPayMethod('alipay')}
                            className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                              payMethod === 'alipay'
                                ? 'bg-[#1677FF] text-white'
                                : 'text-[#BDA0AA]'
                            }`}
                          >
                            支付宝
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col items-center">
                        {hasQr ? (
                          <div className="overflow-hidden rounded-xl border border-white/15 bg-white p-2">
                            <img
                              src={qrSrc}
                              alt={payMethod === 'wechat' ? '微信收款码' : '支付宝收款码'}
                              className="h-36 w-36 object-contain"
                            />
                          </div>
                        ) : (
                          <div className="flex h-36 w-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#F5D6DF]/25 bg-white/[0.03] px-3 text-center">
                            <QrCode size={34} weight="duotone" className="text-[#E56389]" />
                            <span className="mt-2 text-[11px] font-medium text-[#E8CDD6]">
                              {payMethod === 'wechat' ? '微信收款码位' : '支付宝收款码位'}
                            </span>
                            <span className="mt-0.5 text-[10px] text-[#9E828C]">
                              放入 public/pay-{payMethod}.png
                            </span>
                          </div>
                        )}

                        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[#B89BA5]">
                          {PRICING_CONFIG.contactGuide}
                        </p>

                        {PRICING_CONFIG.autoShopUrl && (
                          <a
                            href={PRICING_CONFIG.autoShopUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#FDE6C4]/40 bg-[#FDE6C4]/15 px-4 py-2 text-xs font-semibold text-[#FDE6C4] hover:bg-[#FDE6C4]/25"
                          >
                            <span>{PRICING_CONFIG.autoShopLabel}</span>
                            <ArrowSquareOut size={14} weight="bold" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Right: Activation Code Redemption */}
                    <form
                      onSubmit={handleRedeem}
                      className="flex flex-col justify-between rounded-2xl border border-[#F5D6DF]/12 bg-black/25 p-4 md:col-span-6"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FDF6F8]">
                          <Key size={15} weight="duotone" className="text-[#E56389]" />
                          <span>第二步：输入激活码立即解锁</span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#B89BA5]">
                          全站 Pro 码以 <code className="text-[#FDE6C4]">MLP-</code> 开头，单项码以{' '}
                          <code className="text-[#F7C5D3]">ML1-</code> 开头，激活后永久保存于当前浏览器。
                        </p>

                        <input
                          type="text"
                          value={codeInput}
                          onChange={(e) => {
                            setCodeInput(e.target.value.toUpperCase());
                            setFeedback(null);
                          }}
                          placeholder="输入激活码，如 MLP-XXXX-XXXX"
                          className="mt-3.5 w-full rounded-xl border border-[#F5D6DF]/20 bg-white/[0.05] px-3.5 py-3 font-mono text-sm tracking-wider text-[#FDF6F8] placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none"
                        />

                        {feedback && (
                          <p
                            className={`mt-2.5 text-xs leading-relaxed ${
                              feedback.ok ? 'text-[#8EE3B5]' : 'text-[#F59BB4]'
                            }`}
                          >
                            {feedback.text}
                          </p>
                        )}
                      </div>

                      <div className="safe-pb mt-4 space-y-2.5">
                        <button
                          type="submit"
                          className="velvet-glow-btn flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition active:scale-[0.98]"
                        >
                          <Key size={16} weight="bold" />
                          <span>立即验证并解锁</span>
                        </button>

                        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#9A7D88]">
                          <ShieldCheck size={14} weight="duotone" className="text-[#E56389]" />
                          <span>纯本地校验 · 激活后离线可用</span>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
