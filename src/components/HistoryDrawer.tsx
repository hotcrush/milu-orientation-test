import { ArrowUpRight, ClockCounterClockwise, Trash, X } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import type { SuiteHistoryItem } from '../utils/storage';

interface HistoryDrawerProps {
  open: boolean;
  history: SuiteHistoryItem[];
  onClose: () => void;
  onSelectItem: (item: SuiteHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function describeItem(item: SuiteHistoryItem): {
  moduleBadge: string;
  subBadge: string;
  headline: string;
} {
  switch (item.kind) {
    case 'factor23':
      return {
        moduleBadge: 'A–W 23维',
        subBadge: `峰值 ${item.report.topFactors[0]?.name ?? ''} ${item.report.maxScore}分`,
        headline: item.report.headline,
      };
    case 'milu':
      return {
        moduleBadge: '麋鹿性偏好',
        subBadge: item.report.archetype.roleTag,
        headline: `${item.report.archetype.deerName} · ${item.report.archetype.title}`,
      };
    case 'bdsm':
      return {
        moduleBadge: 'BDSM 角色谱',
        subBadge: `${item.report.topRole.score}%`,
        headline: `NO.1 ${item.report.topRole.name} (${item.report.topRole.english})`,
      };
    case 'sri':
      return {
        moduleBadge: '性压抑 SRI',
        subBadge: `${item.report.totalIndex} 分`,
        headline: item.report.tierTitle,
      };
    case 'couple':
      return {
        moduleBadge: '双人匹配',
        subBadge: `契合 ${item.report.compatibilityScore}%`,
        headline: `${item.report.nameA} × ${item.report.nameB} · ${item.report.tierTitle}`,
      };
    case 'purity':
      return {
        moduleBadge: 'PRO+ 纯洁度',
        subBadge: `${item.report.purityScore}/100 分`,
        headline: item.report.tierTitle,
      };
  }
}

export function HistoryDrawer({
  open,
  history,
  onClose,
  onSelectItem,
  onDeleteItem,
  onClearAll,
}: HistoryDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="本地历史记录"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[#F5D6DF]/12 bg-[#140C12] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5D6DF]/10 px-6 py-4">
              <div className="flex items-center gap-2">
                <ClockCounterClockwise size={20} weight="duotone" className="text-[#E56389]" />
                <h2 className="text-base font-semibold text-[#FDF6F8]">本地历史记录</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#C4A6B1] hover:bg-white/10 hover:text-white"
                aria-label="关闭私密记录"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {history.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4456E]/18 text-[#F289A7]">
                    <ClockCounterClockwise size={24} weight="duotone" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[#FDF6F8]">暂无历史记录</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B89BA5]">
                    完成任意测试后，报告都会保存在当前浏览器本地，方便随时回看或重新导出海报。
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => {
                    const info = describeItem(item);
                    return (
                      <div
                        key={item.id}
                        className="group rounded-2xl border border-[#F5D6DF]/12 bg-white/[0.03] p-4 transition hover:border-[#D4456E]/45 hover:bg-white/[0.06]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectItem(item);
                              onClose();
                            }}
                            className="flex-1 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-[#D4456E]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#F7C5D3]">
                                {info.moduleBadge}
                              </span>
                              <span className="rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#C4A6B1]">
                                {info.subBadge}
                              </span>
                              <span className="tabular-nums text-[11px] text-[#9E828C]">
                                {formatDateTime(item.createdAt)}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center gap-1.5">
                              <span className="font-editorial text-sm font-semibold text-[#FDF6F8]">
                                {info.headline}
                              </span>
                              <ArrowUpRight
                                size={15}
                                weight="bold"
                                className="shrink-0 text-[#E56389] opacity-80 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              />
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="rounded-lg p-1.5 text-[#9E828C] transition hover:bg-[#D4456E]/20 hover:text-[#F59BB4]"
                            aria-label="删除该记录"
                          >
                            <Trash size={16} weight="duotone" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div className="flex items-center justify-between border-t border-[#F5D6DF]/10 bg-black/25 px-6 py-4">
                <span className="text-xs text-[#9E828C]">所有记录仅存于本机浏览器</span>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-semibold text-[#F289A7] hover:underline"
                >
                  清空全部记录
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
