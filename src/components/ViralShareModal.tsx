import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  DownloadSimple,
  ImageSquare,
  Link as LinkIcon,
  LockSimple,
  PaperPlaneTilt,
  ShareNetwork,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  dataUrlToPngFile,
  POSTER_THEMES,
  triggerPngDownload,
  type PosterThemeId,
} from '../utils/exportCard';
import {
  buildSocialShareCopy,
  openTwitterIntent,
  type SocialPlatform,
} from '../utils/p2pShare';
import { POSTER_FORMATS, type PosterFormatId } from '../utils/viralPosters';

interface ViralShareModalProps {
  open: boolean;
  moduleTitle: string;
  headline: string;
  highlights: string;
  filenamePrefix: string;
  canExportHd: boolean;
  onRequestUnlock: () => void;
  buildChallengeUrl: (nickname: string) => string;
  renderPoster: (params: {
    format: PosterFormatId;
    theme: PosterThemeId;
    nickname: string;
  }) => Promise<string>;
  onClose: () => void;
}

const PLATFORMS: { id: SocialPlatform; label: string; tag: string }[] = [
  { id: 'xhs', label: '小红书', tag: '爆款笔记' },
  { id: 'douyin', label: '抖音', tag: '图文挑战' },
  { id: 'x', label: 'X / Twitter', tag: '一键发推' },
];

export function ViralShareModal({
  open,
  moduleTitle,
  headline,
  highlights,
  filenamePrefix,
  canExportHd,
  onRequestUnlock,
  buildChallengeUrl,
  renderPoster,
  onClose,
}: ViralShareModalProps) {
  const [activeTab, setActiveTab] = useState<'poster' | 'copy'>('poster');
  const [format, setFormat] = useState<PosterFormatId>('xhs_34');
  const [theme, setTheme] = useState<PosterThemeId>('velvet');
  const [nickname, setNickname] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>('xhs');
  const [posterUrl, setPosterUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCopy, setCopiedCopy] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function'
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setIsGenerating(true);

    const timer = window.setTimeout(() => {
      renderPoster({ format, theme, nickname }).then((url) => {
        if (!cancelled) {
          setPosterUrl(url);
          setIsGenerating(false);
        }
      });
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, format, theme, nickname, renderPoster]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const challengeUrl = buildChallengeUrl(nickname);
  const socialCopy = buildSocialShareCopy({
    platform,
    moduleTitle,
    headline,
    highlights,
    challengeUrl,
  });

  const formatMeta = POSTER_FORMATS.find((f) => f.id === format)!;
  const filename = `${filenamePrefix}-${format}.png`;

  const handleDownload = () => {
    if (!posterUrl) return;
    triggerPngDownload(posterUrl, filename);
    setDownloadDone(true);
    window.setTimeout(() => setDownloadDone(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!posterUrl) return;
    try {
      const file = await dataUrlToPngFile(posterUrl, filename);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `麋鹿测评 · ${moduleTitle}`,
          text: headline,
          files: [file],
        });
      }
    } catch {
      // Ignore abort
    }
  };

  const handleCopyText = async (text: string, type: 'link' | 'copy') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'link') {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedCopy(true);
        window.setTimeout(() => setCopiedCopy(false), 2000);
      }
    } catch {
      // Ignore
    }
  };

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
            aria-label="全平台病毒式传播海报与P2P挑战工作室"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="velvet-card flex max-h-[93dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            {/* Header + Studio Mode Switcher */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#F5D6DF]/12 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2">
                <Sparkle size={18} weight="duotone" className="text-[#E56389]" />
                <h2 className="font-editorial text-base font-semibold text-[#FDF6F8] sm:text-lg">
                  小红书 / 抖音 / X 传播工作室
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('poster')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium transition ${
                      activeTab === 'poster' ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                    }`}
                  >
                    <ImageSquare size={14} weight="bold" />
                    <span>多尺寸海报</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('copy')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium transition ${
                      activeTab === 'copy' ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                    }`}
                  >
                    <PaperPlaneTilt size={14} weight="bold" />
                    <span>爆款文案 &amp; 链接</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#C4A6B1] transition hover:bg-white/10 hover:text-white"
                  aria-label="关闭分享工作室"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
            </div>

            {/* Studio Content */}
            <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 md:grid-cols-12">
              {/* Left: Live Generated Poster Preview */}
              <div className="flex flex-col items-center justify-center md:col-span-6">
                <div
                  className={`relative w-full overflow-y-auto rounded-2xl border border-[#F5D6DF]/18 bg-[#0D090C] shadow-[0_18px_50px_rgba(0,0,0,0.65)] ${
                    format === 'x_169'
                      ? 'max-w-[460px]'
                      : 'max-h-[54dvh] max-w-[320px] md:max-h-[66dvh]'
                  }`}
                >
                  {posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={`${moduleTitle} ${formatMeta.label} 分享海报`}
                      className={`block w-full transition-opacity duration-200 ${
                        isGenerating ? 'opacity-65' : 'opacity-100'
                      }`}
                    />
                  ) : (
                    <div className="flex h-72 w-full items-center justify-center text-xs text-[#BDA0AA]">
                      正在渲染高清海报与专属 P2P 二维码…
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-center text-[11px] text-[#B89BA5]">
                  内置专属 P2P 挑战二维码 · 手机/微信端长按图片即可保存发送
                </p>
              </div>

              {/* Right: Controls OR Viral Copywriter */}
              <div className="flex flex-col justify-between gap-5 md:col-span-6">
                {activeTab === 'poster' ? (
                  <div className="space-y-5">
                    {/* Platform Aspect Ratio Selector */}
                    <div>
                      <label className="block text-xs font-semibold text-[#D6B8C2]">
                        选择发布平台尺寸（自动适配裁切比例）
                      </label>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {POSTER_FORMATS.map((f) => {
                          const active = format === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => {
                                setFormat(f.id);
                                if (f.id === 'xhs_34') setPlatform('xhs');
                                if (f.id === 'douyin_916') setPlatform('douyin');
                                if (f.id === 'x_169') setPlatform('x');
                              }}
                              className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.98] ${
                                active
                                  ? 'border-[#E56389] bg-[#D4456E]/22 text-[#FDF6F8]'
                                  : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#C4A6B1] hover:border-[#D4456E]/40'
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-1">
                                <span className="text-xs font-semibold text-[#FDF6F8]">
                                  {f.label}
                                </span>
                                <span className="tabular-nums text-[10px] text-[#F289A7]">
                                  {f.ratio}
                                </span>
                              </div>
                              <span className="mt-0.5 text-[11px] text-[#9E828C]">
                                {f.platform}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Velvet Palette */}
                    <div>
                      <label className="block text-xs font-semibold text-[#D6B8C2]">
                        海报配色
                      </label>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {POSTER_THEMES.map((item) => {
                          const active = theme === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setTheme(item.id)}
                              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                active
                                  ? 'border-[#E56389] bg-[#D4456E]/22 text-[#FDF6F8]'
                                  : 'border-[#F5D6DF]/14 bg-white/[0.03] text-[#C4A6B1]'
                              }`}
                            >
                              <span
                                className="h-3 w-3 rounded-full ring-1 ring-white/30"
                                style={{ backgroundColor: item.swatch }}
                              />
                              <span>{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Nickname encoded into QR + Header */}
                    <div>
                      <label
                        htmlFor="viral-poster-nick"
                        className="block text-xs font-semibold text-[#D6B8C2]"
                      >
                        你的昵称（将同步写入海报与 P2P 扫码对比页）
                      </label>
                      <input
                        id="viral-poster-nick"
                        type="text"
                        maxLength={12}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="如：林夕 / Rose（可留空）"
                        className="mt-2 w-full rounded-xl border border-[#F5D6DF]/18 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#FDF6F8] placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* P2P Challenge Link Box */}
                    <div className="rounded-2xl border border-[#E56389]/35 bg-[#D4456E]/12 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDE6C4]">
                          <LinkIcon size={14} weight="bold" />
                          <span>专属 P2P 对比链接</span>
                        </span>
                        <span className="text-[10px] text-[#DFC6CE]">零服务器加密直连</span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#DFC6CE]">
                        发到评论区、私信或 X 主页：好友点开完成测试后，页面将
                        <strong className="font-semibold text-[#FDF6F8]">
                          自动叠加你们两人的星芒雷达
                        </strong>
                        并算出契合度！
                      </p>
                      <div className="mt-3 flex gap-2">
                        <div className="flex-1 truncate rounded-xl border border-[#F5D6DF]/16 bg-black/40 px-3 py-2 font-mono text-[11px] text-[#F7C5D3]">
                          {challengeUrl}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(challengeUrl, 'link')}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#D4456E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#E2537D]"
                        >
                          {copiedLink ? <Check size={14} weight="bold" /> : <Copy size={14} weight="bold" />}
                          <span>{copiedLink ? '已复制' : '复制链接'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Platform Copy Switcher */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#D6B8C2]">
                          一键生成平台爆款配文 &amp; 话题标签
                        </label>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {PLATFORMS.map((pl) => {
                          const active = platform === pl.id;
                          return (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() => setPlatform(pl.id)}
                              className={`rounded-xl border py-2 text-xs font-semibold transition ${
                                active
                                  ? 'border-[#E56389] bg-[#D4456E]/25 text-[#FDF6F8]'
                                  : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#C4A6B1]'
                              }`}
                            >
                              {pl.label}
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        readOnly
                        rows={7}
                        value={socialCopy}
                        className="mt-3 w-full resize-none rounded-xl border border-[#F5D6DF]/14 bg-black/35 p-3.5 text-xs leading-relaxed text-[#EAD6DC] focus:outline-none"
                      />

                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyText(socialCopy, 'copy')}
                          className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-white"
                        >
                          {copiedCopy ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                          <span>{copiedCopy ? '已复制配文与标签' : `复制${PLATFORMS.find((x) => x.id === platform)?.label}爆款文案`}</span>
                        </button>

                        {platform === 'x' && (
                          <button
                            type="button"
                            onClick={() => openTwitterIntent(socialCopy)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#100B0E] hover:bg-[#F7C5D3]"
                          >
                            <PaperPlaneTilt size={14} weight="bold" />
                            <span>去 X 一键发推</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary Download / Native Share Footer */}
                <div className="safe-pb space-y-2 border-t border-[#F5D6DF]/10 pt-3">
                  {canExportHd ? (
                    <>
                      <button
                        type="button"
                        disabled={!posterUrl || isGenerating}
                        onClick={handleDownload}
                        className="velvet-glow-btn flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
                      >
                        {downloadDone ? (
                          <>
                            <Check size={18} weight="bold" />
                            <span>已保存 {formatMeta.label} 高清海报 ({formatMeta.ratio})</span>
                          </>
                        ) : (
                          <>
                            <DownloadSimple size={18} weight="bold" />
                            <span>一键保存 {formatMeta.label} 高清 PNG</span>
                          </>
                        )}
                      </button>

                      {canNativeShare && (
                        <button
                          type="button"
                          disabled={!posterUrl || isGenerating}
                          onClick={handleNativeShare}
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#F5D6DF]/22 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                        >
                          <ShareNetwork size={16} weight="bold" className="text-[#E56389]" />
                          <span>呼出手机系统直接转发</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onRequestUnlock}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FDE6C4] px-5 py-3.5 text-sm font-bold text-[#1B110C] transition hover:bg-white active:scale-[0.98]"
                    >
                      <Crown size={18} weight="fill" />
                      <span>解锁 Pro / 单项下载高清无水印海报</span>
                      <LockSimple size={15} weight="bold" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
