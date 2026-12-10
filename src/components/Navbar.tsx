import { ArrowLeft, ClockCounterClockwise, Crown } from '@phosphor-icons/react';

export type ActiveModule = 'hub' | 'factor23' | 'milu' | 'bdsm' | 'sri' | 'couple' | 'proplus';

interface NavbarProps {
  activeModule: ActiveModule;
  isQuizRunning: boolean;
  historyCount: number;
  isPro: boolean;
  isProPlus: boolean;
  onSelectModule: (mod: ActiveModule) => void;
  onOpenHistory: () => void;
  onOpenPaywall: () => void;
  quizProgressText?: string;
}

const NAV_TABS: { id: ActiveModule; label: string }[] = [
  { id: 'hub', label: '首页' },
  { id: 'factor23', label: '23维69题' },
  { id: 'milu', label: '麋鹿偏好' },
  { id: 'bdsm', label: '16维角色' },
  { id: 'sri', label: '性压抑' },
  { id: 'couple', label: '双人匹配' },
  { id: 'proplus', label: 'PRO+ 18+' },
];

export function Navbar({
  activeModule,
  isQuizRunning,
  historyCount,
  isPro,
  isProPlus,
  onSelectModule,
  onOpenHistory,
  onOpenPaywall,
  quizProgressText,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#F5D6DF]/10 bg-[#0D090C]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectModule('hub')}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4456E] to-[#7A1B3D] text-white shadow-[0_6px_20px_rgba(212,69,110,0.35)] transition-transform duration-150 group-active:scale-95">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20v-7" />
              <path d="M12 13L7 8.5V4" />
              <path d="M7 8.5L4 7" />
              <path d="M12 13l5-4.5V4" />
              <path d="M17 8.5L20 7" />
              <path d="M9.5 11L9.5 6.5" />
              <path d="M14.5 11L14.5 6.5" />
            </svg>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-editorial text-base font-semibold tracking-wide text-[#FDF6F8] sm:text-lg">
              麋鹿测评
            </span>
          </div>
        </button>

        {/* Desktop Single-line Suite Navigation */}
        {!isQuizRunning && (
          <nav
            aria-label="测评合集导航"
            className="hidden items-center gap-1 rounded-full border border-[#F5D6DF]/12 bg-white/[0.03] p-1 lg:flex"
          >
            {NAV_TABS.map((tab) => {
              const active = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectModule(tab.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#D4456E] text-white shadow-[0_4px_14px_rgba(212,69,110,0.4)]'
                      : 'text-[#C9AEB8] hover:text-[#FDF6F8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isQuizRunning && quizProgressText ? (
            <div className="flex items-center gap-2.5">
              <span className="tabular-nums text-xs font-medium text-[#D6B8C2] sm:text-sm">
                {quizProgressText}
              </span>
              <button
                type="button"
                onClick={() => onSelectModule('hub')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/18 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#FDF6F8] transition hover:border-[#D4456E]/50 hover:bg-[#D4456E]/15 active:scale-[0.98]"
              >
                <ArrowLeft size={14} weight="bold" />
                <span>暂存返回</span>
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenPaywall}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                  isPro
                    ? 'border border-[#FDE6C4]/45 bg-[#FDE6C4]/15 text-[#FDE6C4]'
                    : 'bg-[#FDE6C4] text-[#1B110C] hover:bg-white'
                }`}
              >
                <Crown size={14} weight="fill" />
                <span>{isProPlus ? 'PRO+ 已解锁' : isPro ? 'Pro · 升PRO+' : '开通 Pro'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/18 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#FDF6F8] transition hover:border-[#D4456E]/55 hover:bg-[#D4456E]/15 active:scale-[0.98] sm:px-3.5 sm:text-sm"
              >
                <ClockCounterClockwise size={16} weight="bold" className="text-[#E56389]" />
                <span className="hidden sm:inline">历史记录</span>
                {historyCount > 0 && (
                  <span className="tabular-nums ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4456E] px-1.5 text-[11px] font-semibold text-white">
                    {historyCount}
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
