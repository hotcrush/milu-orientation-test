import { useEffect, useState } from 'react';
import { ArrowRight, Lightning, X } from '@phosphor-icons/react';
import { BdsmModuleView } from './components/bdsm/BdsmModuleView';
import { CoupleModuleView } from './components/couple/CoupleModuleView';
import { Factor23ModuleView } from './components/factor23/Factor23ModuleView';
import { HistoryDrawer } from './components/HistoryDrawer';
import { LandingView } from './components/LandingView';
import { Navbar, type ActiveModule } from './components/Navbar';
import { QuizView } from './components/QuizView';
import { ReportView } from './components/ReportView';
import { SriModuleView } from './components/sri/SriModuleView';
import { SuiteHubView } from './components/SuiteHubView';
import type { BdsmReport } from './data/bdsmModule';
import type { CoupleMatchReport } from './data/coupleModule';
import type { Factor23Report } from './data/factor23Module';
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

  // Unified Suite History
  const [history, setHistory] = useState<SuiteHistoryItem[]>(() => loadSuiteHistory());
  const [historyOpen, setHistoryOpen] = useState(false);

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
    scrollToTop();
  };

  const handleStartNewMilu = () => {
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
        onSelectModule={handleSelectModule}
        onOpenHistory={() => setHistoryOpen(true)}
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
                  ? 'A–W 23 维暗夜同频挑战（测完自动解锁双人叠加雷达！）'
                  : `麋鹿原型挑战（TA 是 ${p2pChallenge.deerName}）`}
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
          onRetake={handleStartNewMilu}
          onBackHome={() => handleSelectModule('hub')}
        />
      )}

      {activeModule === 'bdsm' && (
        <BdsmModuleView
          initialReport={openedBdsmReport}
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

      <HistoryDrawer
        open={historyOpen}
        history={history}
        onClose={() => setHistoryOpen(false)}
        onSelectItem={handleSelectHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearAllHistory}
      />
    </div>
  );
}
