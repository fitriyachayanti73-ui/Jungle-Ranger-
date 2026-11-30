import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  Flame,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Play,
  Volume2,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { GAME_CONFIG } from './data/gameConfig';
import {
  AnimalId,
  AnswerRecord,
  GameSaveState,
  Level1Item,
  Level2Card,
  ScoreboardEntry,
} from './types/game';
import { soundEngine } from './utils/soundEngine';
import { RakaMascotBar, RakaMood } from './components/RakaMascotBar';
import { Level1Identification } from './components/Level1Identification';
import { Level2Description } from './components/Level2Description';
import { BossLevelMission } from './components/BossLevelMission';
import { ResultsScreen } from './components/ResultsScreen';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import { AnimalArt } from './components/AnimalArt';
import { AnimatedLessonVideo } from './components/AnimatedLessonVideo';

type StageView =
  | 'WELCOME'
  | 'VIDEO'
  | 'LEVEL1'
  | 'LEVEL2'
  | 'BOSS'
  | 'MATERI'
  | 'RESULTS';

const STATE_STORAGE_KEY = 'jungle_ranger_forest_3stage_v1';
const SCOREBOARD_STORAGE_KEY = 'jungle_ranger_forest_board_v1';

function createInitialState(studentName: string = ''): GameSaveState {
  return {
    studentName,
    totalScore: 0,
    streak: 0,
    maxStreak: 0,
    badges: [],
    stageProgress: {},
    bossParagraph: '',
    bossAnimalId: null,
    history: [],
    lastUpdated: new Date().toISOString(),
  };
}

function loadSavedState(): GameSaveState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as GameSaveState;
    if (parsed && typeof parsed.totalScore === 'number') return parsed;
  } catch {
    // Ignore storage errors
  }
  return createInitialState();
}

function saveStateSafe(state: GameSaveState) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function loadScoreboard(): ScoreboardEntry[] {
  try {
    const raw = localStorage.getItem(SCOREBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScoreboardEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveScoreboardEntry(entry: ScoreboardEntry): ScoreboardEntry[] {
  const existing = loadScoreboard();
  const filtered = existing.filter(
    (e) => e.studentName.toLowerCase() !== entry.studentName.toLowerCase()
  );
  const updated = [...filtered, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  try {
    localStorage.setItem(SCOREBOARD_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export default function App() {
  const [gameState, setGameState] = useState<GameSaveState>(() => loadSavedState());
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>(() =>
    loadScoreboard()
  );
  const [nameInput, setNameInput] = useState<string>(() => gameState.studentName);
  const [view, setView] = useState<StageView>('WELCOME');

  // Audio & Raka Mascot
  const [muted, setMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rakaMessage, setRakaMessage] = useState<string>(
    'Halo Junior Ranger! Mari selamatkan hewan hutan sambil belajar Descriptive Text!'
  );
  const [rakaMood, setRakaMood] = useState<RakaMood>('happy');

  // Active Gameplay State
  const [lives, setLives] = useState(GAME_CONFIG.maxLives);
  const [l1Index, setL1Index] = useState(0);
  const [l1Answers, setL1Answers] = useState<
    Record<string, { selectedId: string; isCorrect: boolean }>
  >({});

  const [l2Index, setL2Index] = useState(0);
  const [l2Answers, setL2Answers] = useState<
    Record<string, { answers: Record<string, string>; isCorrect: boolean }>
  >({});

  // UI Overlays
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false);
  const [livesDepletedOpen, setLivesDepletedOpen] = useState(false);
  const [newBadgeBanner, setNewBadgeBanner] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    soundEngine.onSpeakingChange(setIsSpeaking);
    return () => soundEngine.onSpeakingChange(null);
  }, []);

  useEffect(() => {
    saveStateSafe(gameState);
  }, [gameState]);

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2600);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const awardBadges = useCallback(
    (
      draft: GameSaveState,
      opts?: { l2Done?: boolean; bossDone?: boolean }
    ): GameSaveState => {
      const earned = new Set(draft.badges);
      const newlyUnlocked: string[] = [];

      const unlock = (id: string) => {
        if (!earned.has(id)) {
          earned.add(id);
          const b = GAME_CONFIG.badges.find((item) => item.id === id);
          if (b) newlyUnlocked.push(`${b.icon} ${b.name}`);
        }
      };

      if (draft.history.some((h) => h.stage === 'Level 1' && h.isCorrect)) {
        unlock('first_step');
      }
      if (opts?.l2Done) unlock('body_detective');
      if (draft.maxStreak >= 5) unlock('streak_5');
      if (opts?.bossDone && lives === GAME_CONFIG.maxLives) {
        unlock('flawless_ranger');
      }
      if (opts?.bossDone) unlock('master_ranger');

      if (newlyUnlocked.length > 0) {
        soundEngine.playBadge();
        setNewBadgeBanner(newlyUnlocked[0]);
        setTimeout(() => setNewBadgeBanner(null), 4000);
      }

      return { ...draft, badges: Array.from(earned) };
    },
    [lives]
  );

  const goToStage = (target: StageView) => {
    soundEngine.playClick();
    if (target === 'LEVEL1') {
      setRakaMood('happy');
      setRakaMessage(
        'Level 1 (Identification): Dengarkan atau baca 2 kalimat umum tentang jenis dan asal hewan, lalu tebak namanya (+10 Poin)!'
      );
    } else if (target === 'LEVEL2') {
      setRakaMood('thinking');
      setRakaMessage(
        'Level 2 (Description - Ciri Fisik): Lengkapi bagian tubuh hewan yang hilang pada kartu misi milik Raka (+20 Poin)!'
      );
    } else if (target === 'BOSS') {
      setRakaMood('cheering');
      setRakaMessage(
        'Boss Level (Final Mission): Pilih hewan hutan favoritmu, lalu tulis 1 paragraf pendek untuk meraih lencana Master Ranger!'
      );
    }
    setView(target);
  };

  const handleStartFromDashboard = () => {
    const cleanName = nameInput.trim() || 'Junior Ranger';
    setGameState((prev) => ({
      ...prev,
      studentName: cleanName,
      lastUpdated: new Date().toISOString(),
    }));
    goToStage('VIDEO');
  };

  const handleRetryLevel1Item = (itemId: string) => {
    setL1Answers((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setRakaMood('thinking');
    setRakaMessage('Ayo baca kembali 2 kalimat Identification dan coba pilih lagi!');
  };

  const handleRetryLevel2Card = (cardId: string) => {
    setL2Answers((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
    setRakaMood('thinking');
    setRakaMessage('Perhatikan pin target di gambar hewan dan perbaiki bagian tubuhnya!');
  };

  // Level 1 Handler (+10 Poin)
  const handleLevel1Answer = (
    item: Level1Item,
    selectedId: string,
    isCorrect: boolean
  ) => {
    const nextMap = {
      ...l1Answers,
      [item.id]: { selectedId, isCorrect },
    };
    setL1Answers(nextMap);

    const chosenOpt = item.options.find((o) => o.id === selectedId);
    let pointsEarned = 0;

    if (isCorrect) {
      pointsEarned = GAME_CONFIG.level1Points; // +10 Poin
      soundEngine.playCorrect(gameState.streak + 1);
      setRakaMood('cheering');
      setRakaMessage(
        `Benar! Itu adalah ${item.animalNameId} (+${GAME_CONFIG.level1Points} Poin)!`
      );
    } else {
      soundEngine.playWrong();
      const remaining = Math.max(0, lives - 1);
      setLives(remaining);
      setRakaMood('thinking');
      setRakaMessage(
        `Belum tepat! Jawabannya adalah ${item.animalNameEn}. Jangan menyerah ya!`
      );
      if (remaining === 0) {
        setLivesDepletedOpen(true);
      }
    }

    const record: AnswerRecord = {
      stage: 'Level 1',
      itemId: item.id,
      concept: 'Level 1: Identification',
      prompt: `${item.clueSentences[0]} ${item.clueSentences[1]}`,
      studentAnswer: chosenOpt ? `${chosenOpt.nameEn} (${chosenOpt.nameId})` : '-',
      correctAnswer: `${item.animalNameEn} (${item.animalNameId})`,
      isCorrect,
      explanation: item.explanation,
      pointsEarned,
    };

    setGameState((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextMaxStreak = Math.max(prev.maxStreak, nextStreak);
      const updatedHistory = [
        ...prev.history.filter(
          (h) => !(h.stage === 'Level 1' && h.itemId === item.id)
        ),
        record,
      ];

      const totalL1 = GAME_CONFIG.level1Items.length;
      const l1CorrectCount = Object.values(nextMap).filter(
        (v) => v.isCorrect
      ).length;
      const l1AllRight = l1CorrectCount === totalL1;
      const l1Score = l1CorrectCount * GAME_CONFIG.level1Points;
      const l1Stars = l1AllRight ? 3 : l1CorrectCount >= 3 ? 2 : l1CorrectCount >= 1 ? 1 : 0;

      const draft: GameSaveState = {
        ...prev,
        totalScore: prev.totalScore + pointsEarned,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        history: updatedHistory,
        stageProgress: {
          ...prev.stageProgress,
          level1: {
            completed: l1AllRight,
            score: l1Score,
            stars: l1Stars,
            correctCount: l1CorrectCount,
            totalCount: totalL1,
          },
        },
        lastUpdated: new Date().toISOString(),
      };
      return awardBadges(draft);
    });
  };

  // Level 2 Handler (+20 Poin)
  const handleLevel2Answer = (
    card: Level2Card,
    answers: Record<string, string>,
    isCorrect: boolean
  ) => {
    const nextMap = {
      ...l2Answers,
      [card.id]: { answers, isCorrect },
    };
    setL2Answers(nextMap);

    let pointsEarned = 0;
    if (isCorrect) {
      pointsEarned = GAME_CONFIG.level2Points; // +20 Poin
      soundEngine.playCorrect(gameState.streak + 1);
      setRakaMood('cheering');
      setRakaMessage(
        `Mantap! Kartu ciri fisik ${card.animalNameId} lengkap (+${GAME_CONFIG.level2Points} Poin)!`
      );
    } else {
      soundEngine.playWrong();
      const remaining = Math.max(0, lives - 1);
      setLives(remaining);
      setRakaMood('thinking');
      setRakaMessage(
        `Ada bagian tubuh yang tertukar pada kartu ${card.animalNameId}. Cek penjelasannya ya!`
      );
      if (remaining === 0) {
        setLivesDepletedOpen(true);
      }
    }

    const studentAnswerStr = card.blanks
      .map((b) => answers[b.id] || '-')
      .join(' & ');
    const correctAnswerStr = card.blanks
      .map((b) => b.correctPhrase)
      .join(' & ');

    const record: AnswerRecord = {
      stage: 'Level 2',
      itemId: card.id,
      concept: 'Level 2: Description (Ciri Fisik)',
      prompt: card.cardTitle,
      studentAnswer: studentAnswerStr,
      correctAnswer: correctAnswerStr,
      isCorrect,
      explanation: card.explanation,
      pointsEarned,
    };

    const totalL2 = GAME_CONFIG.level2Cards.length;
    const l2CorrectCount = Object.values(nextMap).filter(
      (v) => v.isCorrect
    ).length;
    const l2Done = l2CorrectCount === totalL2;

    setGameState((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextMaxStreak = Math.max(prev.maxStreak, nextStreak);
      const updatedHistory = [
        ...prev.history.filter(
          (h) => !(h.stage === 'Level 2' && h.itemId === card.id)
        ),
        record,
      ];

      const l2Score = l2CorrectCount * GAME_CONFIG.level2Points;
      const l2Stars = l2Done ? 3 : l2CorrectCount >= 2 ? 2 : l2CorrectCount >= 1 ? 1 : 0;

      const draft: GameSaveState = {
        ...prev,
        totalScore: prev.totalScore + pointsEarned,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        history: updatedHistory,
        stageProgress: {
          ...prev.stageProgress,
          level2: {
            completed: l2Done,
            score: l2Score,
            stars: l2Stars,
            correctCount: l2CorrectCount,
            totalCount: totalL2,
          },
        },
        lastUpdated: new Date().toISOString(),
      };
      return awardBadges(draft, { l2Done });
    });
  };

  // Boss Level Handler -> Master Ranger Badge
  const handleBossComplete = (animalId: AnimalId, paragraph: string) => {
    triggerConfetti();
    soundEngine.playLevelUp();

    const alreadyBossDone = Boolean(gameState.stageProgress.boss?.completed);
    const bonus = alreadyBossDone ? 0 : GAME_CONFIG.bossBonusPoints;

    setGameState((prev) => {
      const nextScore = prev.totalScore + bonus;
      const nextStars =
        (prev.stageProgress.level1?.stars ?? 0) +
        (prev.stageProgress.level2?.stars ?? 0) +
        3;

      let nextState: GameSaveState = {
        ...prev,
        totalScore: nextScore,
        bossAnimalId: animalId,
        bossParagraph: paragraph,
        stageProgress: {
          ...prev.stageProgress,
          boss: {
            completed: true,
            score: GAME_CONFIG.bossBonusPoints,
            stars: 3,
            correctCount: 1,
            totalCount: 1,
          },
        },
        lastUpdated: new Date().toISOString(),
      };

      nextState = awardBadges(nextState, { bossDone: true });

      const updatedBoard = saveScoreboardEntry({
        id: `${Date.now()}`,
        studentName: nextState.studentName || 'Junior Ranger',
        score: nextState.totalScore,
        totalStars: nextStars,
        badgesCount: nextState.badges.length,
        date: new Date().toLocaleDateString('id-ID'),
      });
      setScoreboard(updatedBoard);

      return nextState;
    });

    setRakaMood('proud');
    setRakaMessage(
      'Luar biasa! Paragraf deskripsimu keren sekali. Kamu resmi meraih lencana Master Ranger!'
    );
    if (!muted) {
      soundEngine.speakAsRaka(
        'Congratulations! You earned the Master Ranger badge!',
        'en-US'
      );
    }
  };

  const handleConfirmRestart = () => {
    soundEngine.playClick();
    const fresh = createInitialState(gameState.studentName);
    setGameState(fresh);
    setL1Answers({});
    setL2Answers({});
    setL1Index(0);
    setL2Index(0);
    setLives(GAME_CONFIG.maxLives);
    setRestartConfirmOpen(false);
    setLivesDepletedOpen(false);
    setView('WELCOME');
  };

  // Global Stage Stepper Order for Before / Next controls
  const stageOrder: StageView[] = [
    'WELCOME',
    'VIDEO',
    'LEVEL1',
    'LEVEL2',
    'BOSS',
    'RESULTS',
  ];
  const stageLabels: Record<StageView, string> = {
    WELCOME: 'Beranda',
    VIDEO: 'Video',
    LEVEL1: 'Level 1',
    LEVEL2: 'Level 2',
    BOSS: 'Boss Level',
    MATERI: 'Materi',
    RESULTS: 'Sertifikat',
  };

  const isLevel2Unlocked =
    GAME_CONFIG.level1Items.every((i) => l1Answers[i.id]?.isCorrect) ||
    Boolean(gameState.stageProgress.level1?.completed);
  const isBossUnlocked =
    GAME_CONFIG.level2Cards.every((c) => l2Answers[c.id]?.isCorrect) ||
    Boolean(gameState.stageProgress.level2?.completed);

  const currentStageIdx = stageOrder.indexOf(view);
  const canGoBefore = currentStageIdx > 0;
  const canGoNext =
    currentStageIdx >= 0 &&
    currentStageIdx < stageOrder.length - 1 &&
    !(view === 'LEVEL1' && !isLevel2Unlocked) &&
    !(view === 'LEVEL2' && !isBossUnlocked);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F2] text-[#1B3124]">
      <ConfettiBurst active={showConfetti} />

      {/* Badge Toast */}
      {newBadgeBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1B3124] text-white px-5 py-3.5 rounded-2xl shadow-lg border border-[#EAB308]/50 flex items-center gap-3 animate-pop-settle"
        >
          <Award className="w-5 h-5 text-[#FDE047] shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <span className="text-[#FDE047] font-semibold">Lencana Baru: </span>
            <span className="font-bold">{newBadgeBanner}</span>
          </div>
        </div>
      )}

      {/* Top Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#D4E2CD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => goToStage('WELCOME')}
            className="font-display font-bold text-lg sm:text-xl tracking-tight text-[#1B3124] hover:text-[#2E7D4F] transition-colors whitespace-nowrap shrink-0"
          >
            {GAME_CONFIG.appTitle}
          </button>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A6354]"
          >
            <button
              type="button"
              onClick={() => goToStage('WELCOME')}
              className={`hover:text-[#1B3124] whitespace-nowrap shrink-0 ${
                view === 'WELCOME' ? 'text-[#2E7D4F] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => goToStage('VIDEO')}
              className={`hover:text-[#1B3124] whitespace-nowrap shrink-0 ${
                view === 'VIDEO' ? 'text-[#2E7D4F] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Video Materi
            </button>
            <button
              type="button"
              onClick={() => goToStage('LEVEL1')}
              className={`hover:text-[#1B3124] whitespace-nowrap shrink-0 ${
                view === 'LEVEL1' || view === 'LEVEL2' || view === 'BOSS'
                  ? 'text-[#2E7D4F] font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Misi Game
            </button>
            <button
              type="button"
              onClick={() => goToStage('MATERI')}
              className={`hover:text-[#1B3124] whitespace-nowrap shrink-0 ${
                view === 'MATERI' ? 'text-[#2E7D4F] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Ringkasan
            </button>
            <button
              type="button"
              onClick={() => goToStage('RESULTS')}
              className={`hover:text-[#1B3124] whitespace-nowrap shrink-0 ${
                view === 'RESULTS' ? 'text-[#2E7D4F] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Sertifikat & PDF
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Panduan Guru
            </button>
          </div>
        </div>

        {/* Mobile Quick Links */}
        <div className="md:hidden border-t border-[#E7EFE2] px-4 py-1.5 flex items-center justify-around text-xs font-semibold text-[#4A6354] bg-[#FAFBF7]">
          <button type="button" onClick={() => goToStage('WELCOME')} className={`py-1 px-2 ${view === 'WELCOME' ? 'text-[#2E7D4F]' : ''}`}>Beranda</button>
          <button type="button" onClick={() => goToStage('VIDEO')} className={`py-1 px-2 ${view === 'VIDEO' ? 'text-[#2E7D4F]' : ''}`}>Video</button>
          <button type="button" onClick={() => goToStage('LEVEL1')} className={`py-1 px-2 ${view === 'LEVEL1' || view === 'LEVEL2' || view === 'BOSS' ? 'text-[#2E7D4F]' : ''}`}>Game</button>
          <button type="button" onClick={() => goToStage('RESULTS')} className={`py-1 px-2 ${view === 'RESULTS' ? 'text-[#2E7D4F]' : ''}`}>Sertifikat</button>
        </div>
      </header>

      {/* WELCOME DASHBOARD WITH FULL FOREST-THEMED BACKGROUND */}
      {view === 'WELCOME' && (
        <main className="relative flex-1 overflow-hidden">
          {/* Full Forest Theme Backdrop Image */}
          <div className="absolute inset-0 z-0">
            {!backdropFailed ? (
              <img
                src={GAME_CONFIG.assets.backdrop}
                alt="Latar hutan hujan tropis Akademi Penjaga Hutan"
                referrerPolicy="no-referrer"
                onError={() => setBackdropFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#2E5E3E] via-[#4D7C52] to-[#C8DFBD]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#173322]/70 via-[#1E3B28]/55 to-[#F5F7F2]/95" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-pop-settle">
            {/* Hero Dashboard Card */}
            <section className="bg-white/95 backdrop-blur-sm border border-[#D4E2CD] rounded-2xl p-6 sm:p-9 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-semibold text-[#2E7D4F]">
                  {GAME_CONFIG.schoolName} · {GAME_CONFIG.subject} · {GAME_CONFIG.gradeLevel}
                </p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#1B3124] leading-tight">
                  Petualangan Hutan Rimba: Descriptive Text Hewan Hutan
                </h1>
                <p className="text-[15px] sm:text-base text-[#4A6354] leading-relaxed">
                  Belajar menyusun Descriptive Text kelas VII secara aktif bersama{' '}
                  <strong>Raka si Orangutan</strong>! Ikuti 3 misi seru mengenal, melengkapi ciri
                  fisik, dan menulis deskripsi hewan hutan Indonesia.
                </p>

                {/* Student Name + Primary Action */}
                <div className="space-y-2.5 pt-1">
                  <label
                    htmlFor="student-name-input"
                    className="block text-sm font-semibold text-[#1B3124]"
                  >
                    Nama Lengkap Junior Ranger:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="student-name-input"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleStartFromDashboard();
                      }}
                      placeholder="Contoh: Nadia Putri - 7A"
                      className="flex-1 px-4 py-3 min-h-[48px] rounded-xl border border-[#C3D6BA] bg-[#FAFBF7] text-[#1B3124] text-base focus:outline-none focus:ring-2 focus:ring-[#2E7D4F]"
                    />
                    <button
                      type="button"
                      onClick={handleStartFromDashboard}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Next: Mulai Misi</span>
                    </button>
                  </div>
                </div>

                {/* Dashboard Quick Before / Next & Material Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStage('MATERI')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs sm:text-sm font-semibold text-[#1B3124]"
                  >
                    <BookOpen className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
                    <span>Baca Ringkasan Materi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStage('RESULTS')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs sm:text-sm font-semibold text-[#1B3124]"
                  >
                    <Award className="w-4 h-4 text-[#D98A15]" aria-hidden="true" />
                    <span>Lihat Papan Skor & PDF</span>
                  </button>
                </div>
              </div>

              {/* Right Raka Welcome Card */}
              <div className="lg:col-span-5 flex flex-col items-center text-center bg-[#EAF2E6]/85 border border-[#C3D6BA] rounded-2xl p-6 space-y-4">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-4 border-white shadow-md animate-float-gentle">
                  <AnimalArt
                    animalId="raka"
                    alt="Raka si Orangutan Pemandu Hutan"
                    className="w-full h-full"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-xl text-[#1B3124]">
                    Raka si Orangutan
                  </h2>
                  <p className="text-xs text-[#4A6354]">
                    Kepala Pemandu Akademi Penjaga Hutan
                  </p>
                </div>
                <button
                  type="button"
                  disabled={muted}
                  onClick={() =>
                    soundEngine.speakAsRaka(
                      'Halo Junior Ranger! Aku Raka si Orangutan. Ayo kita jelajahi hutan dan belajar Descriptive Text!',
                      'id-ID'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white hover:bg-[#FAFBF7] border border-[#C3D6BA] text-sm font-semibold text-[#1B3124]"
                >
                  <Volume2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
                  <span>Dengarkan Sapaan Raka</span>
                </button>
              </div>
            </section>

            {/* 3-Stage Simple Game Mechanism Overview Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <button
                type="button"
                onClick={handleStartFromDashboard}
                className="text-left bg-white/95 backdrop-blur-sm border border-[#D4E2CD] hover:border-[#2E7D4F] rounded-2xl p-5 shadow-sm space-y-2 transition-all"
              >
                <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#2E7D4F]">
                  <span>LEVEL 1 · IDENTIFICATION</span>
                  <span>+10 POIN</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#1B3124]">
                  Tembak Benda Hutan & Tebak Hewan
                </h3>
                <p className="text-sm text-[#4A6354] leading-relaxed">
                  Raka menembak benda di hutan untuk membuka clue deskripsi, lalu kamu memilih 1 dari 2 hewan!
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  isLevel2Unlocked ? goToStage('LEVEL2') : handleStartFromDashboard()
                }
                className="text-left bg-white/95 backdrop-blur-sm border border-[#D4E2CD] hover:border-[#2E7D4F] rounded-2xl p-5 shadow-sm space-y-2 transition-all"
              >
                <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#A84A24]">
                  <span>LEVEL 2 · DESCRIPTION</span>
                  <span>+20 POIN</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#1B3124]">
                  Lengkapi Ciri Fisik
                </h3>
                <p className="text-sm text-[#4A6354] leading-relaxed">
                  Lengkapi bagian tubuh hewan yang hilang pada kartu misi milik Raka.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  isBossUnlocked ? goToStage('BOSS') : handleStartFromDashboard()
                }
                className="text-left bg-white/95 backdrop-blur-sm border border-[#D4E2CD] hover:border-[#2E7D4F] rounded-2xl p-5 shadow-sm space-y-2 transition-all"
              >
                <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#D98A15]">
                  <span>BOSS LEVEL · FINAL MISSION</span>
                  <span>MASTER RANGER</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#1B3124]">
                  Tulis 1 Paragraf Pendek
                </h3>
                <p className="text-sm text-[#4A6354] leading-relaxed">
                  Deskripsikan hewan hutan pilihanmu sendiri untuk meraih lencana Master Ranger!
                </p>
              </button>
            </section>
          </div>
        </main>
      )}

      {/* GAMEPLAY & OTHER VIEWS */}
      {view !== 'WELCOME' && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          {/* Persistent Stage Stepper + Before / Next Navigation Bar */}
          {view !== 'MATERI' && (
            <section
              aria-label="Navigasi Tahap Permainan"
              className="bg-white border border-[#D4E2CD] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <button
                type="button"
                disabled={!canGoBefore}
                onClick={() => canGoBefore && goToStage(stageOrder[currentStageIdx - 1])}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs sm:text-sm font-semibold text-[#1B3124] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Before</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {stageOrder.map((st, idx) => {
                  const active = view === st;
                  const locked =
                    (st === 'LEVEL2' && !isLevel2Unlocked) ||
                    (st === 'BOSS' && !isBossUnlocked);
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={locked}
                      onClick={() => goToStage(st)}
                      className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#2E7D4F] text-white'
                          : 'bg-[#FAFBF7] border border-[#E7EFE2] text-[#4A6354] hover:bg-[#EAF2E6] hover:text-[#1B3124]'
                      }`}
                    >
                      {idx === 0 ? 'Beranda' : stageLabels[st]}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => canGoNext && goToStage(stageOrder[currentStageIdx + 1])}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-xs sm:text-sm font-semibold disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>
          )}

          {/* Game Status HUD (Lives, Streak, Score) during Gameplay */}
          {(view === 'LEVEL1' || view === 'LEVEL2' || view === 'BOSS') && (
            <>
              <section
                aria-label="Status Poin dan Nyawa"
                className="bg-white border border-[#D4E2CD] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="text-sm font-semibold text-[#1B3124]">
                  Ranger: <span className="text-[#2E7D4F]">{gameState.studentName || 'Junior Ranger'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-mono-num">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: GAME_CONFIG.maxLives }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`w-4 h-4 ${
                          i < lives ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#D4E2CD]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="font-semibold">
                      Nyawa {lives}/{GAME_CONFIG.maxLives}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Flame
                      className={`w-4 h-4 ${
                        gameState.streak >= 3 ? 'text-[#D98A15]' : 'text-[#4A6354]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-semibold">Streak {gameState.streak}</span>
                  </div>
                  <div className="font-bold text-[#2E7D4F]">
                    Skor: {gameState.totalScore} Poin
                  </div>
                </div>
              </section>

              <RakaMascotBar
                message={rakaMessage}
                mood={rakaMood}
                muted={muted}
                isSpeaking={isSpeaking}
                onToggleMute={toggleMute}
              />
            </>
          )}

          {/* ANIMATED LEARNING VIDEO BEFORE GAMES */}
          {view === 'VIDEO' && (
            <AnimatedLessonVideo
              studentName={gameState.studentName}
              muted={muted}
              onToggleMute={toggleMute}
              onBeforeStage={() => goToStage('WELCOME')}
              onNextStage={() => goToStage('LEVEL1')}
            />
          )}

          {/* LEVEL 1: IDENTIFICATION */}
          {view === 'LEVEL1' && (
            <Level1Identification
              items={GAME_CONFIG.level1Items}
              currentIndex={l1Index}
              muted={muted}
              answeredMap={l1Answers}
              onSelectIndex={setL1Index}
              onAnswer={handleLevel1Answer}
              onRetryItem={handleRetryLevel1Item}
              onBeforeStage={() => goToStage('VIDEO')}
              onNextStage={() => goToStage('LEVEL2')}
            />
          )}

          {/* LEVEL 2: DESCRIPTION (CIRI FISIK) */}
          {view === 'LEVEL2' && (
            <Level2Description
              cards={GAME_CONFIG.level2Cards}
              currentIndex={l2Index}
              muted={muted}
              answeredMap={l2Answers}
              onSelectIndex={setL2Index}
              onAnswer={handleLevel2Answer}
              onRetryCard={handleRetryLevel2Card}
              onBeforeStage={() => goToStage('LEVEL1')}
              onNextStage={() => goToStage('BOSS')}
            />
          )}

          {/* BOSS LEVEL: FINAL MISSION */}
          {view === 'BOSS' && (
            <BossLevelMission
              initialAnimalId={gameState.bossAnimalId}
              initialParagraph={gameState.bossParagraph}
              alreadyCompleted={Boolean(gameState.stageProgress.boss?.completed)}
              muted={muted}
              onComplete={handleBossComplete}
              onBeforeStage={() => goToStage('LEVEL2')}
              onNextStage={() => goToStage('RESULTS')}
            />
          )}

          {/* MATERI VIEW */}
          {view === 'MATERI' && (
            <div className="space-y-5 animate-pop-settle">
              <section className="bg-white border border-[#D4E2CD] rounded-2xl p-6 sm:p-8 space-y-2">
                <p className="text-xs font-semibold text-[#2E7D4F]">
                  Materi Bahasa Inggris Kelas VII · {GAME_CONFIG.topic}
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1B3124]">
                  Ringkasan Materi: Mendeskripsikan Hewan di Hutan
                </h2>
                <p className="text-sm text-[#4A6354]">
                  Pelajari struktur Identification, Description (Ciri Fisik), dan cara menyusun 1 paragraf utuh sebelum atau selama bermain.
                </p>
              </section>

              {[GAME_CONFIG.level1Material, GAME_CONFIG.level2Material, GAME_CONFIG.bossMaterial].map(
                (mat, idx) => (
                  <article
                    key={idx}
                    className="bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-6 space-y-3"
                  >
                    <h3 className="font-display font-bold text-lg text-[#1B3124]">
                      {mat.title}
                    </h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#1B3124]">
                      {mat.points.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium italic text-[#1B3124]">
                          “{mat.exampleEn}”
                        </p>
                        <p className="text-xs text-[#4A6354] mt-0.5">{mat.exampleNote}</p>
                      </div>
                      <button
                        type="button"
                        disabled={muted}
                        onClick={() => soundEngine.speakAsRaka(mat.exampleEn, 'en-US')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#EAF2E6] hover:bg-[#DCE9D5] text-xs font-semibold text-[#1B3124] shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#2E7D4F]" aria-hidden="true" />
                        <span>Dengar Contoh</span>
                      </button>
                    </div>
                  </article>
                )
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStage('WELCOME')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Before (Beranda)</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToStage('LEVEL1')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-sm font-semibold"
                >
                  <span>Next (Mulai Level 1)</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* RESULTS SCREEN */}
          {view === 'RESULTS' && (
            <ResultsScreen
              state={gameState}
              scoreboard={scoreboard}
              onBeforeStage={() => goToStage('BOSS')}
              onRequestRestart={() => setRestartConfirmOpen(true)}
            />
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="border-t border-[#D4E2CD] bg-white py-5 px-4 sm:px-6 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4A6354]">
          <span>
            {GAME_CONFIG.appTitle} · {GAME_CONFIG.topic} ({GAME_CONFIG.gradeLevel})
          </span>
          <span className="font-medium text-[#1B3124]">
            Disusun oleh {GAME_CONFIG.authorCredit}
          </span>
        </div>
      </footer>

      <TeacherGuideModal
        open={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
      />

      {/* Lives Depleted Modal (Encourage Retry without Permanent Game Over) */}
      {livesDepletedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D4E2CD] rounded-2xl max-w-md w-full p-6 shadow-lg text-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#A84A24]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>Kesempatan Hati Habis</span>
            </div>
            <h2 className="font-display font-bold text-xl text-[#1B3124]">
              Isi Ulang Nyawa & Lanjutkan!
            </h2>
            <p className="text-sm text-[#4A6354]">
              Poinku tetap aman! Klik tombol di bawah untuk memulihkan 3 nyawa dan mengulang tahap ini.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setLives(GAME_CONFIG.maxLives);
                if (view === 'LEVEL1') {
                  setL1Answers({});
                  setL1Index(0);
                } else if (view === 'LEVEL2') {
                  setL2Answers({});
                  setL2Index(0);
                }
                setLivesDepletedOpen(false);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Pulihkan 3 Nyawa & Ulangi Tahap</span>
            </button>
          </div>
        </div>
      )}

      {/* Restart Confirmation Modal */}
      {restartConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-dialog-title"
        >
          <div className="bg-white border border-[#D4E2CD] rounded-2xl max-w-md w-full p-6 shadow-lg space-y-4">
            <h2
              id="restart-dialog-title"
              className="font-display font-bold text-xl text-[#1B3124]"
            >
              Mulai Ulang Permainan?
            </h2>
            <p className="text-sm text-[#4A6354] leading-relaxed">
              Skor sesi ini, progres Level 1–Boss Level, dan lencana aktif akan diatur ulang ke awal.
              Lanjutkan?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRestartConfirmOpen(false)}
                className="px-4 py-2.5 min-h-[42px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmRestart}
                className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
