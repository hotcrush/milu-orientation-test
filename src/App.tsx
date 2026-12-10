import { useEffect, useState } from 'react';
import { ArrowRight, Lightning, X } from '@phosphor-icons/react';
import { BdsmModuleView } from './components/bdsm/BdsmModuleView';
import { CoupleModuleView } from './components/couple/CoupleModuleView';
import { Factor23ModuleView } from './components/factor23/Factor23ModuleView';
import { HistoryDrawer } from './components/HistoryDrawer';
import { LandingView } from './components/LandingView';
import { Navbar, type ActiveModule } from './components/Navbar';
import { PaywallModal } from './components/PaywallModal';
import { ProPlusModuleView } from './components/proplus/ProPlusModuleView';
import { QuizView } from './components/QuizView';
import { ReportView } from './components/ReportView';
import { SriModuleView } from './components/sri/SriModuleView';
import { SuiteHubView } from './components/SuiteHubView';
import type { BdsmReport } from './data/bdsmModule';
import type { CoupleMatchReport } from './data/coupleModule';
import type { Factor23Report } from './data/factor23Module';
import type { PurityReport } from './data/proPlusModule';
import { getQuestionsByMode } from './data/questions';
import type { SriReport } from './data/sriModule';
import { calculateAssessmentReport } from './engine/scoring';
import type {
  AnswersMap,
  AssessmentReport,
  DraftSession,
  GenderIdentity,
  LikertValue,
  TestMode,
} from './types/assessment';
import {
  clearDraft,
  clearSuiteHistory,
  deleteSuiteHistoryItem,
  loadDraft,
  loadSuiteHistory,
  saveDraft,
  saveSuiteHistoryItem,
  type SuiteHistoryItem,
} from './utils/storage';
import {
  clearP2PHashFromWindow,
  readP2PChallengeFromWindow,
  type P2PChallengePayload,
  type P2PFactor23Payload,
} from './utils/p2pShare';
import {
  hasModuleAccess,
  loadLicenseState,
  type LicenseState,
  type UnlockScope,
} from './utils/license';

type MiluSubView = 'landing' | 'quiz' | 'report';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('hub');

  // Module 1: Milu Sexual Preference State
  const [miluView, setMiluView] = useState<MiluSubView>('landing');
  const [mode, setMode] = useState<TestMode>('full');
  const [gender, setGender] = useState<GenderIdentity>('undisclosed');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [activeMiluReport, setActiveMiluReport] = useState<AssessmentReport | null>(null);
  const [draft, setDraft] = useState<DraftSession | null>(() => loadDraft());

  // Reopened history reports for Modules
  const [openedFactor23Report, setOpenedFactor23Report] = useState<Factor23Report | null>(null);
  const [openedBdsmReport, setOpenedBdsmReport] = useState<BdsmReport | null>(null);
  const [openedSriReport, setOpenedSriReport] = useState<SriReport | null>(null);
  const [openedCoupleReport, setOpenedCoupleReport] = useState<CoupleMatchReport | null>(null);
  const [openedPurityReport, setOpenedPurityReport] = useState<PurityReport | null>(null);

  // Unified Suite History
  const [history, setHistory] = useState<SuiteHistoryItem[]>(() => loadSuiteHistory());
  const [historyOpen, setHistoryOpen] = useState(false);

  // Paid / License State
  const [license, setLicense] = useState<LicenseState>(() => loadLicenseState());
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallScope, setPaywallScope] = useState<UnlockScope>('pro');
  const [paywallReason, setPaywallReason] = useState<string | undefined>(undefined);

  const openPaywall = (scope: UnlockScope, reason?: string) => {
    setPaywallScope(scope);
    setPaywallReason(reason);
    setPaywallOpen(true);
  };

  // Incoming P2P Challenge from URL hash (#p2p=...)
  const [p2pChallenge, setP2PChallenge] = useState<P2PChallengePayload | null>(() =>
    readP2PChallengeFromWindow()
  );

  useEffect(() => {
    const syncHash = () => {
      const incoming = readP2PChallengeFromWindow();
      if (incoming) {
        setP2PChallenge(incoming);
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const activeQuestions = getQuestionsByMode(mode);

  // Persist Milu draft whenever in Milu quiz
  useEffect(() => {
    if (activeModule !== 'milu' || miluView !== 'quiz') return;
    const nextDraft: DraftSession = {
      mode,
      gender,
      currentIndex,
      answers,
      updatedAt: new Date().toISOString(),
    };
    saveDraft(nextDraft);
    setDraft(nextDraft);
  }, [activeModule, miluView, mode, gender, currentIndex, answers]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModule = (mod: ActiveModule) => {
    setActiveModule(mod);
    if (mod === 'milu' && miluView !== 'quiz') {
      setMiluView('landing');
    }
    if (mod === 'factor23') setOpenedFactor23Report(null);
    if (mod === 'bdsm') setOpenedBdsmReport(null);
    if (mod === 'sri') setOpenedSriReport(null);
    if (mod === 'couple') setOpenedCoupleReport(null);
    if (mod === 'proplus') setOpenedPurityReport(null);
    scrollToTop();
  };

  const handleStartNewMilu = () => {
    if (mode === 'full' && !hasModuleAccess(license, 'milu')) {
      openPaywall(
        'milu',
        '麋鹿八维 48 题完整深度版需解锁单项（¥9.9）或全站 Pro（¥19.9）；24 题快速体验版可免费直接作答。'
      );
      return;
    }
    setAnswers({});
    setCurrentIndex(0);
    setActiveMiluReport(null);
    setActiveModule('milu');
    setMiluView('quiz');
    scrollToTop();
  };

  const handleResumeMiluDraft = () => {
    if (!draft) return;
    setMode(draft.mode);
    setGender(draft.gender);
    setAnswers(draft.answers);
    const qs = getQuestionsByMode(draft.mode);
    setCurrentIndex(Math.min(draft.currentIndex, qs.length - 1));
    setActiveModule('milu');
    setMiluView('quiz');
    scrollToTop();
  };

  const handleSelectAnswer = (questionId: string, value: LikertValue) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmitMiluQuiz = () => {
    const report = calculateAssessmentReport({
      mode,
      gender,
      answers,
    });
    const updated = saveSuiteHistoryItem({
      kind: 'milu',
      id: report.id,
      createdAt: report.createdAt,
      report,
    });
    clearDraft();
    setDraft(null);
    setHistory(updated);
    setActiveMiluReport(report);
    setMiluView('report');
    scrollToTop();
  };

  const handleSelectHistoryItem = (item: SuiteHistoryItem) => {
    if (item.kind === 'factor23') {
      setOpenedFactor23Report(item.report);
      setActiveModule('factor23');
    } else if (item.kind === 'milu') {
      setActiveMiluReport(item.report);
      setActiveModule('milu');
      setMiluView('report');
    } else if (item.kind === 'bdsm') {
      setOpenedBdsmReport(item.report);
      setActiveModule('bdsm');
    } else if (item.kind === 'sri') {
      setOpenedSriReport(item.report);
      setActiveModule('sri');
    } else if (item.kind === 'couple') {
      setOpenedCoupleReport(item.report);
      setActiveModule('couple');
    } else if (item.kind === 'purity') {
      setOpenedPurityReport(item.report);
      setActiveModule('proplus');
    }
    scrollToTop();
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deleteSuiteHistoryItem(id);
    setHistory(updated);
    if (activeMiluReport?.id === id) {
      setActiveMiluReport(null);
      setMiluView('landing');
    }
  };

  const handleClearAllHistory = () => {
    clearSuiteHistory();
    setHistory([]);
    if (activeModule === 'milu' && miluView === 'report') {
      setActiveMiluReport(null);
      setMiluView('landing');
    }
  };

  const answeredInMilu = activeQuestions.filter((q) => answers[q.id] !== undefined).length;
  const isMiluQuizRunning = activeModule === 'milu' && miluView === 'quiz';

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden text-[#FDF6F8]">
      <div className="velvet-ambient-bg" aria-hidden="true" />
      <Navbar
        activeModule={activeModule}
        isQuizRunning={isMiluQuizRunning}
        historyCount={history.length}
        isPro={license.isPro}
        isProPlus={license.isProPlus}
        onSelectModule={handleSelectModule}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenPaywall={() => openPaywall(license.isPro ? 'proplus' : 'pro')}
        quizProgressText={
          isMiluQuizRunning ? `进度 ${answeredInMilu}/${activeQuestions.length}` : undefined
        }
      />

      {/* Incoming P2P Viral Challenge Banner */}
      {p2pChallenge && (
        <div className="border-b border-[#FDE6C4]/25 bg-gradient-to-r from-[#3D1125] via-[#260E1A] to-[#3D1125] px-4 py-2.5">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-[#FDF6F8]">
              <Lightning size={16} weight="fill" className="shrink-0 text-[#FDE6C4]" />
              <span>
                <strong className="text-[#FDE6C4]">@{p2pChallenge.nickname}</strong> 向你发起了{' '}
                {p2pChallenge.kind === 'factor23'
                  ? 'A–W 23 维同频对比（测完自动解锁双人叠加雷达）'
                  : `麋鹿原型对比（TA 是 ${p2pChallenge.deerName}）`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModule(p2pChallenge.kind === 'factor23' ? 'factor23' : 'milu');
                  scrollToTop();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#FDE6C4] px-3.5 py-1 text-xs font-bold text-[#1B110C] transition hover:bg-white"
              >
                <span>接受挑战</span>
                <ArrowRight size={13} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setP2PChallenge(null);
                  clearP2PHashFromWindow();
                }}
                className="rounded-full p-1 text-[#D6B8C2] hover:bg-white/10"
                aria-label="关闭挑战提示"
              >
                <X size={15} weight="bold" />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModule === 'hub' && (
        <SuiteHubView
          draft={draft}
          license={license}
          onEnterModule={handleSelectModule}
          onResumeMiluDraft={handleResumeMiluDraft}
        />
      )}

      {activeModule === 'factor23' && (
        <Factor23ModuleView
          initialReport={openedFactor23Report}
          incomingPartner={
            p2pChallenge?.kind === 'factor23' ? p2pChallenge : null
          }
          isFullUnlocked={hasModuleAccess(license, 'factor23')}
          isCoupleUnlocked={hasModuleAccess(license, 'couple')}
          onRequestUnlock={(scope, reason) => openPaywall(scope, reason)}
          onSetPartner={(partner: P2PFactor23Payload) => setP2PChallenge(partner)}
          onCompleteReport={(report) => {
            setOpenedFactor23Report(report);
            setHistory(
              saveSuiteHistoryItem({
                kind: 'factor23',
                id: report.id,
                createdAt: report.createdAt,
                report,
              })
            );
          }}
          onBackToHub={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'milu' && miluView === 'landing' && (
        <LandingView
          selectedMode={mode}
          selectedGender={gender}
          draft={draft}
          isFullUnlocked={hasModuleAccess(license, 'milu')}
          onSelectMode={setMode}
          onSelectGender={setGender}
          onStartNew={handleStartNewMilu}
          onResumeDraft={handleResumeMiluDraft}
        />
      )}

      {activeModule === 'milu' && miluView === 'quiz' && (
        <QuizView
          questions={activeQuestions}
          currentIndex={currentIndex}
          answers={answers}
          onSelectAnswer={handleSelectAnswer}
          onChangeIndex={setCurrentIndex}
          onSubmit={handleSubmitMiluQuiz}
        />
      )}

      {activeModule === 'milu' && miluView === 'report' && activeMiluReport && (
        <ReportView
          report={activeMiluReport}
          canExportHd={hasModuleAccess(license, 'milu')}
          onRequestUnlock={() =>
            openPaywall(
              'milu',
              '导出多平台高清无水印海报需解锁单项（¥9.9）或全站 Pro（¥19.9）。'
            )
          }
          onRetake={handleStartNewMilu}
          onBackHome={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'bdsm' && (
        <BdsmModuleView
          initialReport={openedBdsmReport}
          isUnlocked={hasModuleAccess(license, 'bdsm')}
          onRequestUnlock={() =>
            openPaywall(
              'bdsm',
              'BDSM 16 维完整角色谱（36 题 + 全榜排行海报）需解锁单项（¥9.9）或全站 Pro（¥19.9）。'
            )
          }
          onCompleteReport={(report) => {
            setOpenedBdsmReport(report);
            setHistory(
              saveSuiteHistoryItem({
                kind: 'bdsm',
                id: report.id,
                createdAt: report.createdAt,
                report,
              })
            );
          }}
          onBackToHub={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'sri' && (
        <SriModuleView
          initialReport={openedSriReport}
          onCompleteReport={(report) => {
            setOpenedSriReport(report);
            setHistory(
              saveSuiteHistoryItem({
                kind: 'sri',
                id: report.id,
                createdAt: report.createdAt,
                report,
              })
            );
          }}
          onBackToHub={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'couple' && (
        <CoupleModuleView
          initialReport={openedCoupleReport}
          isUnlocked={hasModuleAccess(license, 'couple')}
          onRequestUnlock={() =>
            openPaywall(
              'couple',
              '双人愿望清单匹配（同机接力 / 异地口令 + 双人契合海报）需解锁单项（¥9.9）或全站 Pro（¥19.9）。'
            )
          }
          onCompleteReport={(report) => {
            setOpenedCoupleReport(report);
            setHistory(
              saveSuiteHistoryItem({
                kind: 'couple',
                id: report.id,
                createdAt: report.createdAt,
                report,
              })
            );
          }}
          onBackToHub={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'proplus' && (
        <ProPlusModuleView
          initialReport={openedPurityReport}
          isProPlus={hasModuleAccess(license, 'proplus')}
          onRequestUnlock={(reason) => openPaywall('proplus', reason)}
          onCompletePurityReport={(report) => {
            setOpenedPurityReport(report);
            setHistory(
              saveSuiteHistoryItem({
                kind: 'purity',
                id: report.id,
                createdAt: report.createdAt,
                report,
              })
            );
          }}
          onBackToHub={() => handleSelectModule('hub')}
        />
      )}

      <HistoryDrawer
        open={historyOpen}
        history={history}
        onClose={() => setHistoryOpen(false)}
        onSelectItem={handleSelectHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearAllHistory}
      />

      <PaywallModal
        open={paywallOpen}
        targetScope={paywallScope}
        reasonText={paywallReason}
        license={license}
        onClose={() => setPaywallOpen(false)}
        onLicenseUpdated={setLicense}
      />
    </div>
  );
}
