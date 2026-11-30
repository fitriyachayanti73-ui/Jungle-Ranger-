import React, { useState, useEffect, useMemo } from 'react';
import {
  Volume2,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  RotateCcw,
  Target,
} from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { AnimalId, Level2Card } from '../types/game';
import { AnimalArt } from './AnimalArt';
import { soundEngine } from '../utils/soundEngine';

interface Level2DescriptionProps {
  cards: Level2Card[];
  currentIndex: number;
  muted: boolean;
  answeredMap: Record<
    string,
    { answers: Record<string, string>; isCorrect: boolean }
  >;
  onSelectIndex: (idx: number) => void;
  onAnswer: (
    card: Level2Card,
    answers: Record<string, string>,
    isCorrect: boolean
  ) => void;
  onRetryCard: (cardId: string) => void;
  onBeforeStage: () => void;
  onNextStage: () => void;
}

function shuffleStrings(arr: string[]): string[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Coordinates (%) for interactive body-part hotspot pins on each animal image
const HOTSPOT_COORDS: Record<AnimalId, [{ x: number; y: number }, { x: number; y: number }]> = {
  elephant: [
    { x: 35, y: 34 }, // floppy ears
    { x: 70, y: 54 }, // trunk
  ],
  tiger: [
    { x: 46, y: 66 }, // orange fur / body
    { x: 64, y: 55 }, // whiskers
  ],
  hornbill: [
    { x: 41, y: 58 }, // black feathers / wing
    { x: 68, y: 36 }, // curved beak
  ],
  sunbear: [
    { x: 34, y: 52 }, // golden chest patch
    { x: 35, y: 78 }, // curved claws
  ],
  rhino: [
    { x: 45, y: 55 },
    { x: 78, y: 45 },
  ],
};

export const Level2Description: React.FC<Level2DescriptionProps> = ({
  cards,
  currentIndex,
  muted,
  answeredMap,
  onSelectIndex,
  onAnswer,
  onRetryCard,
  onBeforeStage,
  onNextStage,
}) => {
  const card = cards[currentIndex];
  const savedAttempt = answeredMap[card.id];

  const [blankValues, setBlankValues] = useState<Record<string, string>>(
    savedAttempt?.answers ?? {}
  );
  const [activeBlankId, setActiveBlankId] = useState<string>(
    card.blanks[0]?.id ?? ''
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showMaterial, setShowMaterial] = useState(false);

  useEffect(() => {
    const att = answeredMap[card.id];
    setBlankValues(att?.answers ?? {});
    setActiveBlankId(card.blanks[0]?.id ?? '');
    setHintsUsed(0);
  }, [card, answeredMap]);

  const wordBank = useMemo(() => {
    const allWords = new Set<string>();
    card.blanks.forEach((b) => {
      allWords.add(b.correctPhrase);
      b.distractors.forEach((d) => allWords.add(d));
    });
    return shuffleStrings(Array.from(allWords));
  }, [card]);

  const isAnswered = Boolean(savedAttempt);
  const isCorrect = savedAttempt?.isCorrect ?? false;
  const needsRetry = isAnswered && !isCorrect;
  const allSolvedCorrectly = cards.every((c) => answeredMap[c.id]?.isCorrect);
  const correctCount = cards.filter((c) => answeredMap[c.id]?.isCorrect).length;
  const allBlanksFilled = card.blanks.every(
    (b) => Boolean(blankValues[b.id]?.trim())
  );

  const handleSelectChip = (phrase: string) => {
    if (isAnswered) return;
    soundEngine.playClick();
    if (!muted) {
      soundEngine.speakAsRaka(phrase, 'en-US');
    }

    const targetBlankId =
      activeBlankId ||
      card.blanks.find((b) => !blankValues[b.id])?.id ||
      card.blanks[0].id;

    const updated = { ...blankValues, [targetBlankId]: phrase };
    setBlankValues(updated);

    const nextEmpty = card.blanks.find(
      (b) => b.id !== targetBlankId && !updated[b.id]
    );
    if (nextEmpty) {
      setActiveBlankId(nextEmpty.id);
    }
  };

  const handleCheckCard = () => {
    if (isAnswered || !allBlanksFilled) return;
    const correct = card.blanks.every(
      (b) => blankValues[b.id] === b.correctPhrase
    );
    onAnswer(card, blankValues, correct);
  };

  const handleRetry = () => {
    soundEngine.playClick();
    // Keep any already-correct blanks, clear wrong ones so student sees clearly!
    const kept: Record<string, string> = {};
    card.blanks.forEach((b) => {
      if (blankValues[b.id] === b.correctPhrase) {
        kept[b.id] = blankValues[b.id];
      }
    });
    setBlankValues(kept);
    const firstWrong = card.blanks.find((b) => !kept[b.id]);
    setActiveBlankId(firstWrong?.id ?? card.blanks[0]?.id ?? '');
    onRetryCard(card.id);
  };

  const handleListenFullSentence = () => {
    if (muted) return;
    const bodyText = card.blanks
      .map(
        (b) =>
          `${b.beforeText} ${blankValues[b.id] || 'something'} ${b.afterText}`
      )
      .join(' ');
    soundEngine.speakAsRaka(`${card.introSentence} ${bodyText}`, 'en-US');
  };

  const coords = HOTSPOT_COORDS[card.animalId];

  return (
    <div className="space-y-5 animate-pop-settle">
      {/* Material Brief */}
      <div className="bg-white border border-[#D4E2CD] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2E7D4F]">
              Level 2 · Description Ciri Fisik (+{GAME_CONFIG.level2Points} Poin / Kartu Misi)
            </p>
            <h2 className="font-display font-bold text-xl text-[#1B3124]">
              Lengkapi Bagian Tubuh Hewan yang Hilang pada Kartu Raka
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowMaterial((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs font-semibold text-[#1B3124]"
          >
            <BookOpen className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
            <span>{showMaterial ? 'Tutup Materi Level 2' : 'Lihat Materi Level 2'}</span>
          </button>
        </div>

        {showMaterial && (
          <div className="mt-4 pt-4 border-t border-[#E7EFE2] space-y-2.5 text-sm text-[#1B3124]">
            <p className="font-bold text-[#2E7D4F]">{GAME_CONFIG.level2Material.title}</p>
            <ul className="list-disc pl-5 space-y-1 text-[#4A6354]">
              {GAME_CONFIG.level2Material.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <p className="text-xs bg-[#FAFBF7] border border-[#E7EFE2] rounded-xl p-3 italic text-[#1B3124]">
              Contoh: “{GAME_CONFIG.level2Material.exampleEn}” — {GAME_CONFIG.level2Material.exampleNote}
            </p>
          </div>
        )}
      </div>

      {/* Mission Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#D4E2CD] rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-[#4A6354]">
          <span className="font-mono-num font-bold text-[#1B3124]">
            Kartu {currentIndex + 1} / {cards.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#2E7D4F] font-semibold">
            Lengkap Benar: {correctCount}/{cards.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {cards.map((c, idx) => {
            const att = answeredMap[c.id];
            const active = idx === currentIndex;
            const prevSolved = idx === 0 || answeredMap[cards[idx - 1].id]?.isCorrect;
            return (
              <button
                key={c.id}
                type="button"
                disabled={!prevSolved && !att}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectIndex(idx);
                }}
                aria-label={`Buka kartu misi ${idx + 1}`}
                className={`w-9 h-9 rounded-lg font-mono-num text-xs font-bold border transition-colors disabled:opacity-40 ${
                  active
                    ? 'border-[#2E7D4F] bg-[#2E7D4F] text-white'
                    : att?.isCorrect
                    ? 'border-[#2E7D4F]/40 bg-[#EAF2E6] text-[#14532D]'
                    : att && !att.isCorrect
                    ? 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#991B1B]'
                    : 'border-[#D4E2CD] bg-[#FAFBF7] text-[#4A6354] hover:bg-[#EAF2E6]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Hotspot + Mission Card */}
      <div className="bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Animal Body-Part Hotspot Canvas */}
          <div className="lg:col-span-5 space-y-2">
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border-2 border-[#C3D6BA] bg-[#FAFBF7]">
              <AnimalArt
                animalId={card.animalId}
                alt={`${card.animalNameEn} (${card.animalNameId})`}
                className="w-full h-full"
              />

              {/* Interactive Target Hotspots directly on the animal body parts */}
              {card.blanks.map((b, idx) => {
                const pos = coords[idx] ?? { x: 50, y: 50 };
                const chosen = blankValues[b.id];
                const isActive = !isAnswered && activeBlankId === b.id;
                const blankRight = isAnswered && chosen === b.correctPhrase;
                const blankWrong = isAnswered && chosen !== b.correctPhrase;

                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveBlankId(b.id);
                    }}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold shadow-md transition-transform ${
                      blankRight
                        ? 'border-white bg-[#2E7D4F] text-white'
                        : blankWrong
                        ? 'border-white bg-[#DC2626] text-white'
                        : isActive
                        ? 'border-white bg-[#D98A15] text-white scale-105'
                        : chosen
                        ? 'border-white bg-[#1B3124] text-white'
                        : 'border-white bg-[#1B3124]/85 text-[#FDE047] hover:scale-105'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Target className="w-3 h-3" aria-hidden="true" />
                      <span>{chosen || `#${idx + 1} ?`}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#4A6354]">
              Klik pin target (#1 / #2) pada gambar hewan atau kotak kosong di kartu misi, lalu pilih bagian tubuhnya!
            </p>
          </div>

          {/* Raka's Mission Card */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#A84A24]">
                  {card.cardTitle}
                </span>
                <button
                  type="button"
                  disabled={muted}
                  onClick={handleListenFullSentence}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#EAF2E6] hover:bg-[#DCE9D5] text-xs font-semibold text-[#1B3124] disabled:opacity-45"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#2E7D4F]" aria-hidden="true" />
                  <span>Bacakan Kartu (EN)</span>
                </button>
              </div>

              <p className="text-sm sm:text-[15px] text-[#4A6354] font-medium">
                {card.introSentence}
              </p>

              <div className="rounded-xl bg-[#FAFBF7] border border-[#D4E2CD] p-4 sm:p-5 space-y-4 text-base sm:text-lg leading-loose text-[#1B3124]">
                {card.blanks.map((b, idx) => {
                  const chosen = blankValues[b.id];
                  const isActive = !isAnswered && activeBlankId === b.id;
                  const blankRight = isAnswered && chosen === b.correctPhrase;
                  const blankWrong = isAnswered && chosen !== b.correctPhrase;

                  return (
                    <div key={b.id} className="flex flex-wrap items-baseline gap-2">
                      <span>{b.beforeText}</span>
                      <button
                        type="button"
                        disabled={isAnswered}
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveBlankId(b.id);
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dropped = e.dataTransfer.getData('text/plain');
                          if (dropped && !isAnswered) {
                            setActiveBlankId(b.id);
                            setBlankValues((prev) => ({ ...prev, [b.id]: dropped }));
                            soundEngine.playClick();
                          }
                        }}
                        className={`inline-flex items-center justify-center min-w-[140px] px-3 py-1 rounded-lg border-2 font-display font-bold text-sm sm:text-base transition-all ${
                          blankRight
                            ? 'border-[#2E7D4F] bg-[#EAF2E6] text-[#14532D]'
                            : blankWrong
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : isActive
                            ? 'border-[#D98A15] bg-[#FEFCE8] text-[#1B3124] ring-2 ring-[#D98A15]/30'
                            : chosen
                            ? 'border-[#2E7D4F] bg-[#EAF2E6]/70 text-[#1B3124]'
                            : 'border-dashed border-[#A3B899] bg-white text-[#4A6354]'
                        }`}
                      >
                        {chosen || `[#${idx + 1}: ${b.bodyPartIdLabel}]`}
                      </button>
                      <span>{b.afterText}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {!isAnswered && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#4A6354]">
                  <span>
                    Pilih atau seret nama bagian tubuh bahasa Inggris ke pin target aktif:
                  </span>
                  {Object.keys(blankValues).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setBlankValues({});
                        setActiveBlankId(card.blanks[0]?.id ?? '');
                      }}
                      className="inline-flex items-center gap-1 text-[#A84A24] font-semibold hover:underline"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {wordBank.map((phrase) => {
                    const isUsed = Object.values(blankValues).includes(phrase);
                    return (
                      <button
                        key={phrase}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', phrase);
                        }}
                        onClick={() => handleSelectChip(phrase)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-xl border text-sm font-semibold transition-all cursor-grab active:cursor-grabbing ${
                          isUsed
                            ? 'border-[#2E7D4F] bg-[#EAF2E6] text-[#14532D]'
                            : 'border-[#D4E2CD] bg-white hover:bg-[#FEFCE8] hover:border-[#D98A15] text-[#1B3124]'
                        }`}
                      >
                        {phrase}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hints & Check */}
        {!isAnswered && (
          <div className="space-y-3 pt-2 border-t border-[#E7EFE2]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={hintsUsed >= 2}
                onClick={() => {
                  soundEngine.playClick();
                  setHintsUsed((h) => Math.min(2, h + 1));
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#EAB308]/60 bg-[#FEFCE8] hover:bg-[#FEF9C3] text-xs font-semibold text-[#713F12] disabled:opacity-50"
              >
                <Lightbulb className="w-4 h-4 text-[#D98A15]" aria-hidden="true" />
                <span>
                  {hintsUsed === 0
                    ? 'Buka Petunjuk 1'
                    : hintsUsed === 1
                    ? 'Buka Petunjuk 2'
                    : 'Semua Petunjuk Dibuka'}
                </span>
              </button>

              <button
                type="button"
                disabled={!allBlanksFilled}
                onClick={handleCheckCard}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[46px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm sm:text-base transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Periksa Kartu Misi (+{GAME_CONFIG.level2Points} Poin)</span>
              </button>
            </div>

            {hintsUsed >= 1 && (
              <p className="text-xs sm:text-sm bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-3 text-[#713F12]">
                <strong>Petunjuk 1:</strong> {card.hints[0]}
              </p>
            )}
            {hintsUsed >= 2 && (
              <p className="text-xs sm:text-sm bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-3 text-[#713F12]">
                <strong>Petunjuk 2:</strong> {card.hints[1]}
              </p>
            )}
          </div>
        )}

        {/* Wrong Answer -> MANDATORY RETRY */}
        {needsRetry && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#DC2626] bg-[#FEF2F2] p-4 sm:p-5 space-y-3 animate-pop-settle"
          >
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 flex-1">
                <p className="font-display font-bold text-base text-[#7F1D1D]">
                  Ada bagian tubuh yang belum pas! Ayo perbaiki kartu misi ini agar bisa lanjut.
                </p>
                <p className="text-sm text-[#7F1D1D]">
                  Petunjuk: {card.hints[0]}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Coba Lagi (Retry)</span>
              </button>
            </div>
          </div>
        )}

        {/* Correct Answer Feedback */}
        {isCorrect && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#2E7D4F] bg-[#EAF2E6] p-4 sm:p-5 space-y-2 animate-pop-settle"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#2E7D4F] shrink-0" aria-hidden="true" />
              <span className="font-display font-bold text-base text-[#14532D]">
                Kartu Misi Lengkap! +{GAME_CONFIG.level2Points} Poin
              </span>
            </div>
            <p className="text-sm text-[#1B3124] leading-relaxed">{card.explanation}</p>
          </div>
        )}

        {/* Explicit Before / Next Navigation (Next locked until current card is solved!) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7EFE2]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (currentIndex > 0) {
                onSelectIndex(currentIndex - 1);
              } else {
                onBeforeStage();
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>
              {currentIndex > 0
                ? 'Before (Kartu Sebelumnya)'
                : 'Before (Kembali ke Level 1)'}
            </span>
          </button>

          {currentIndex < cards.length - 1 ? (
            <button
              type="button"
              disabled={!isCorrect}
              onClick={() => {
                soundEngine.playClick();
                onSelectIndex(currentIndex + 1);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {isCorrect ? 'Next (Kartu Berikutnya)' : 'Lengkapi Benar untuk Next'}
              </span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!allSolvedCorrectly}
              onClick={() => {
                soundEngine.playClick();
                onNextStage();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B3124] hover:bg-[#2E7D4F] text-white text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {allSolvedCorrectly
                  ? 'Next (Masuk Boss Level: Final Mission)'
                  : 'Lengkapi Semua Kartu Benar'}
              </span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
