import { useEffect, useState } from 'react';
import { Check, DownloadSimple, ShareNetwork, Sparkle, X } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  dataUrlToPngFile,
  POSTER_THEMES,
  triggerPngDownload,
  type PosterThemeId,
} from '../utils/exportCard';

interface SuitePosterModalProps {
  open: boolean;
  title: string;
  filenamePrefix: string;
  showNicknameInput?: boolean;
  renderPoster: (theme: PosterThemeId, nickname: string) => Promise<string>;
  onClose: () => void;
}

export function SuitePosterModal({
  open,
  title,
  filenamePrefix,
  showNicknameInput = true,
  renderPoster,
  onClose,
}: SuitePosterModalProps) {
  const [theme, setTheme] = useState<PosterThemeId>('velvet');
  const [nickname, setNickname] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);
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
      renderPoster(theme, nickname).then((url) => {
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
  }, [open, theme, nickname, renderPoster]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filename = `${filenamePrefix}.png`;

  const handleDownload = () => {
    if (!posterUrl) return;
    triggerPngDownload(posterUrl, filename);
    setDownloadDone(true);
    window.setTimeout(() => setDownloadDone(false), 2200);
  };

  const handleShare = async () => {
    if (!posterUrl) return;
    try {
      const file = await dataUrlToPngFile(posterUrl, filename);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title, files: [file] });
        return;
      }
      setShareHint('当前浏览器不支持直接呼出系统分享，请点击下载或长按图片保存');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setShareHint('请点击下载按钮，或直接在手机上长按海报图片保存到相册');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/78 backdrop-blur-md sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="velvet-card flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#F5D6DF]/12 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2">
                <Sparkle size={18} weight="duotone" className="text-[#E56389]" />
                <h2 className="font-editorial text-base font-semibold text-[#FDF6F8] sm:text-lg">
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#C4A6B1] transition hover:bg-white/10 hover:text-white"
                aria-label="关闭海报"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 md:grid-cols-12">
              <div className="flex flex-col items-center md:col-span-6">
                <div className="relative max-h-[56dvh] w-full max-w-[310px] overflow-y-auto rounded-2xl border border-[#F5D6DF]/18 bg-[#0D090C] shadow-[0_18px_50px_rgba(0,0,0,0.65)] md:max-h-[66dvh]">
                  {posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={title}
                      className={`block w-full transition-opacity duration-200 ${
                        isGenerating ? 'opacity-65' : 'opacity-100'
                      }`}
                    />
                  ) : (
                    <div className="flex h-80 w-full items-center justify-center text-xs text-[#BDA0AA]">
                      正在绘制高清海报…
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-center text-[11px] text-[#B89BA5]">
                  可上下滑动预览完整长图 · 手机端长按图片即可保存相册
                </p>
              </div>

              <div className="flex flex-col justify-between gap-5 md:col-span-6">
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#D6B8C2]">
                      海报微醺色调
                    </label>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {POSTER_THEMES.map((item) => {
                        const active = theme === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setTheme(item.id)}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition active:scale-[0.98] ${
                              active
                                ? 'border-[#E56389] bg-[#D4456E]/22 text-[#FDF6F8]'
                                : 'border-[#F5D6DF]/14 bg-white/[0.03] text-[#C4A6B1] hover:border-[#D4456E]/40'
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

                  {showNicknameInput && (
                    <div>
                      <label
                        htmlFor="suite-poster-nickname"
                        className="block text-xs font-semibold text-[#D6B8C2]"
                      >
                        专属代号 / 昵称（可选）
                      </label>
                      <input
                        id="suite-poster-nickname"
                        type="text"
                        maxLength={14}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="留空则显示默认测评徽章"
                        className="mt-2 w-full rounded-xl border border-[#F5D6DF]/18 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#FDF6F8] placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="safe-pb space-y-2.5 pt-2">
                  <button
                    type="button"
                    disabled={!posterUrl || isGenerating}
                    onClick={handleDownload}
                    className="velvet-glow-btn flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
                  >
                    {downloadDone ? (
                      <>
                        <Check size={18} weight="bold" />
                        <span>已保存高清 PNG 长图</span>
                      </>
                    ) : (
                      <>
                        <DownloadSimple size={18} weight="bold" />
                        <span>一键保存高清 PNG 海报</span>
                      </>
                    )}
                  </button>

                  {canNativeShare && (
                    <button
                      type="button"
                      disabled={!posterUrl || isGenerating}
                      onClick={handleShare}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-[#F5D6DF]/22 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-[#FDF6F8] transition hover:border-[#D4456E]/55 hover:bg-[#D4456E]/15 active:scale-[0.98] disabled:opacity-50"
                    >
                      <ShareNetwork size={17} weight="bold" className="text-[#E56389]" />
                      <span>呼出手机系统分享</span>
                    </button>
                  )}

                  {shareHint && (
                    <p className="text-center text-xs text-[#F59BB4]">{shareHint}</p>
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
