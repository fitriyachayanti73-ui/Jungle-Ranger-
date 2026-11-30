import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  RotateCcw,
  Crosshair,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { Level1Item } from '../types/game';
import { AnimalArt } from './AnimalArt';
import { ForestObjectArt } from './ForestObjectArt';
import { soundEngine } from '../utils/soundEngine';

interface Level1IdentificationProps {
  items: Level1Item[];
  currentIndex: number;
  muted: boolean;
  answeredMap: Record<string, { selectedId: string; isCorrect: boolean }>;
  onSelectIndex: (idx: number) => void;
  onAnswer: (
    item: Level1Item,
    selectedId: string,
    isCorrect: boolean
  ) => void;
  onRetryItem: (itemId: string) => void;
  onBeforeStage: () => void;
  onNextStage: () => void;
}

export const Level1Identification: React.FC<Level1IdentificationProps> = ({
  items,
  currentIndex,
  muted,
  answeredMap,
  onSelectIndex,
  onAnswer,
  onRetryItem,
  onBeforeStage,
  onNextStage,
}) => {
  const item = items[currentIndex];
  const savedAttempt = answeredMap[item.id];

  // Phase per forest object: 'READY_TO_SHOOT' -> 'SHOOTING' -> 'CLUE_REVEALED'
  const [objectShot, setObjectShot] = useState<boolean>(Boolean(savedAttempt));
  const [isShooting, setIsShooting] = useState<boolean>(false);
  const [isHitBack, setIsHitBack] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    savedAttempt?.selectedId ?? null
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showMaterial, setShowMaterial] = useState(false);

  useEffect(() => {
    const attempt = answeredMap[item.id];
    setObjectShot(Boolean(attempt));
    setIsShooting(false);
    setIsHitBack(false);
    setSelectedId(attempt?.selectedId ?? null);
    setHintsUsed(0);
  }, [item.id, answeredMap]);

  const isAnswered = Boolean(savedAttempt);
  const isCorrect = savedAttempt?.isCorrect ?? false;
  const needsRetry = isAnswered && !isCorrect;
  const allSolvedCorrectly = items.every((i) => answeredMap[i.id]?.isCorrect);
  const correctCount = items.filter((i) => answeredMap[i.id]?.isCorrect).length;

  const handleRakaShoot = () => {
    if (isShooting || objectShot) return;
    soundEngine.playShoot();
    setIsShooting(true);
    setTimeout(() => {
      setIsShooting(false);
      setObjectShot(true);
      if (!muted) {
        soundEngine.speakAsRaka(
          `${item.clueSentences[0]} ${item.clueSentences[1]}`,
          'en-US'
        );
      }
    }, 520);
  };

  const handleChoose = (optionId: string) => {
    if (isAnswered || !objectShot) return;
    setSelectedId(optionId);
    const correct = optionId === item.targetAnimalId;
    if (!correct) {
      soundEngine.playHitBack();
      setIsHitBack(true);
      setTimeout(() => setIsHitBack(false), 600);
    }
    onAnswer(item, optionId, correct);
  };

  const handleRetry = () => {
    soundEngine.playClick();
    setSelectedId(null);
    setIsHitBack(false);
    setObjectShot(true);
    onRetryItem(item.id);
  };

  const handleListen = () => {
    if (muted) return;
    const text = `${item.clueSentences[0]} ${item.clueSentences[1]}`;
    soundEngine.speakAsRaka(text, 'en-US');
  };

  return (
    <div className="space-y-5 animate-pop-settle">
      {/* Compact Material Reference */}
      <div className="bg-white border border-[#D4E2CD] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2E7D4F]">
              Level 1 · Tembak Benda Hutan & Tebak Identification (+{GAME_CONFIG.level1Points} Poin)
            </p>
            <h2 className="font-display font-bold text-xl text-[#1B3124]">
              Tembak Benda Hutan bersama Raka untuk Membuka Clue Hewan!
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowMaterial((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs font-semibold text-[#1B3124]"
          >
            <BookOpen className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
            <span>{showMaterial ? 'Tutup Materi Level 1' : 'Lihat Materi Level 1'}</span>
          </button>
        </div>

        {showMaterial && (
          <div className="mt-4 pt-4 border-t border-[#E7EFE2] space-y-2.5 text-sm text-[#1B3124]">
            <p className="font-bold text-[#2E7D4F]">{GAME_CONFIG.level1Material.title}</p>
            <ul className="list-disc pl-5 space-y-1 text-[#4A6354]">
              {GAME_CONFIG.level1Material.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <p className="text-xs bg-[#FAFBF7] border border-[#E7EFE2] rounded-xl p-3 italic text-[#1B3124]">
              Contoh: “{GAME_CONFIG.level1Material.exampleEn}” — {GAME_CONFIG.level1Material.exampleNote}
            </p>
          </div>
        )}
      </div>

      {/* Target Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#D4E2CD] rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-[#4A6354]">
          <span className="font-mono-num font-bold text-[#1B3124]">
            Target {currentIndex + 1} / {items.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.forestObjectName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#2E7D4F] font-semibold">
            Terbuka: {correctCount}/{items.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {items.map((it, idx) => {
            const att = answeredMap[it.id];
            const active = idx === currentIndex;
            const prevSolved = idx === 0 || answeredMap[items[idx - 1].id]?.isCorrect;
            return (
              <button
                key={it.id}
                type="button"
                disabled={!prevSolved && !att}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectIndex(idx);
                }}
                aria-label={`Buka target ${idx + 1}`}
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

      {/* INTERACTIVE JUNGLE SHOOTING STAGE */}
      <div
        className={`bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-7 shadow-xs space-y-6 ${
          isHitBack ? 'animate-hit-shake border-[#DC2626]' : ''
        }`}
      >
        {/* Visual Jungle Firing Range Canvas */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-[#C3D6BA] bg-gradient-to-b from-[#DDEBD4] via-[#CFE3C3] to-[#A9C999] p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Left: Raka Shooter */}
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-2">
              <div
                className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-3 shadow-md bg-white transition-transform ${
                  isHitBack
                    ? 'border-[#DC2626]'
                    : isShooting
                    ? 'border-[#D98A15] scale-105'
                    : 'border-white'
                }`}
              >
                <AnimalArt
                  animalId="raka"
                  alt="Raka membidik benda hutan"
                  className="w-full h-full"
                />
              </div>
              <div className="text-xs font-bold text-[#1B3124] bg-white/85 px-3 py-1 rounded-lg border border-[#C3D6BA]">
                {isHitBack
                  ? 'Aduh! Tertembak Balik!'
                  : isShooting
                  ? 'Raka Menembak Biji Hutan!'
                  : objectShot
                  ? 'Clue Terbuka! Ayo Jawab!'
                  : 'Raka Siap Membidik!'}
              </div>
            </div>

            {/* Center: Projectile Lane / Action Button */}
            <div className="md:col-span-4 flex flex-col items-center justify-center space-y-3 py-2">
              <div className="relative w-full h-10 flex items-center justify-center">
                {/* Dashed Aim Track */}
                <div className="w-full border-t-2 border-dashed border-[#4A6354]/45" />

                {/* Flying Golden Acorn (Raka -> Object) */}
                {isShooting && (
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#EAB308] border-2 border-[#854D0E] shadow-md flex items-center justify-center text-sm font-bold animate-bounce"
                  >
                    🌰
                  </div>
                )}

                {/* Counter-Shot Back (Object -> Player) when Wrong */}
                {needsRetry && (
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold shadow-md"
                  >
                    💥 Tertembak Balik!
                  </div>
                )}
              </div>

              {!objectShot && (
                <button
                  type="button"
                  disabled={isShooting}
                  onClick={handleRakaShoot}
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#D98A15] hover:bg-[#B45309] text-white font-display font-bold text-sm sm:text-base shadow-md transition-transform active:scale-95"
                >
                  <Crosshair className="w-5 h-5" aria-hidden="true" />
                  <span>{isShooting ? 'Menembak...' : `Tembak ${item.forestObjectName}!`}</span>
                </button>
              )}

              {objectShot && !isCorrect && !needsRetry && (
                <span className="text-xs font-bold text-[#2E7D4F] bg-white/90 px-3 py-1.5 rounded-lg border border-[#C3D6BA]">
                  Kena! Baca Clue & Pilih 1 dari 2 Hewan
                </span>
              )}
            </div>

            {/* Right: Target Forest Object OR Opened Revealed Animal! */}
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-2">
              {!isCorrect ? (
                <button
                  type="button"
                  disabled={objectShot || isShooting}
                  onClick={handleRakaShoot}
                  aria-label={`Tembak ${item.forestObjectName}`}
                  className={`w-40 h-32 sm:w-44 sm:h-36 rounded-2xl bg-white/75 border-2 p-2 transition-transform ${
                    !objectShot
                      ? 'border-[#D98A15] hover:scale-105 cursor-pointer animate-float-gentle'
                      : 'border-[#2E7D4F] cursor-default'
                  }`}
                >
                  <ForestObjectArt type={item.forestObjectType} opened={objectShot} />
                </button>
              ) : (
                /* Revealed Animal inside Opened Forest Object! */
                <div className="relative w-44 h-36 rounded-2xl overflow-hidden border-3 border-[#2E7D4F] bg-white shadow-md animate-pop-settle">
                  <AnimalArt
                    animalId={item.targetAnimalId}
                    alt={`${item.animalNameEn} (${item.animalNameId})`}
                    className="w-full h-full"
                  />
                </div>
              )}

              <div className="text-xs font-bold text-[#1B3124] bg-white/85 px-3 py-1 rounded-lg border border-[#C3D6BA]">
                {isCorrect
                  ? `Terbuka! Muncul ${item.animalNameId}!`
                  : objectShot
                  ? `${item.forestObjectName} (Clue Terbuka)`
                  : `${item.forestObjectName} (Tutup)`}
              </div>
            </div>
          </div>
        </div>

        {/* CLUE + 2 ANIMAL OPTIONS (Appears after Raka shoots the object) */}
        {objectShot && (
          <div className="space-y-5 animate-pop-settle">
            {/* Clue Scroll */}
            <div className="rounded-xl bg-[#FAFBF7] border border-[#D4E2CD] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#A84A24]">
                  Clue Deskripsi Hewan dari {item.forestObjectName} (2 Kalimat Identification)
                </span>
                <button
                  type="button"
                  disabled={muted}
                  onClick={handleListen}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-xs font-semibold transition-colors disabled:opacity-45"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Dengarkan Clue (EN)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-[#E7EFE2] space-y-1">
                  <span className="text-[11px] font-bold text-[#2E7D4F]">
                    Kalimat 1 · Jenis Hewan (Type)
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#1B3124]">
                    “{item.clueSentences[0]}”
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-[#E7EFE2] space-y-1">
                  <span className="text-[11px] font-bold text-[#A84A24]">
                    Kalimat 2 · Asal Hewan (Origin)
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#1B3124]">
                    “{item.clueSentences[1]}”
                  </p>
                </div>
              </div>
            </div>

            {/* Exactly 2 Animal Choices */}
            <div className="space-y-2.5">
              <p className="font-display font-bold text-base text-[#1B3124]">
                Pilih 1 dari 2 hewan berikut untuk membuka {item.forestObjectName}:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {item.options.slice(0, 2).map((opt, idx) => {
                  const letter = idx === 0 ? 'A' : 'B';
                  const isSelected = selectedId === opt.id;
                  const isTarget = opt.id === item.targetAnimalId;

                  let btnStyle =
                    'border-[#D4E2CD] bg-white hover:bg-[#EAF2E6]/70 hover:border-[#2E7D4F] text-[#1B3124]';
                  if (isAnswered) {
                    if (isSelected && isTarget) {
                      btnStyle = 'border-[#2E7D4F] bg-[#EAF2E6] text-[#14532D]';
                    } else if (isSelected && !isTarget) {
                      btnStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D]';
                    } else {
                      btnStyle = 'border-[#E7EFE2] bg-[#FAFBF7] text-[#4A6354] opacity-70';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleChoose(opt.id)}
                      className={`flex items-center gap-4 p-4 min-h-[80px] rounded-xl border-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D4F] ${btnStyle}`}
                    >
                      <div className="w-16 h-14 rounded-xl overflow-hidden border border-[#D4E2CD] shrink-0 bg-[#FAFBF7]">
                        <AnimalArt
                          animalId={opt.id}
                          alt={opt.nameEn}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono-num font-bold text-[#4A6354]">
                          Pilihan {letter}
                        </div>
                        <div className="font-display font-bold text-lg leading-tight">
                          {opt.nameEn}
                        </div>
                        <div className="text-xs text-[#4A6354] mt-0.5">{opt.nameId}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hints */}
            {!isAnswered && (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={hintsUsed >= 2}
                  onClick={() => {
                    soundEngine.playClick();
                    setHintsUsed((h) => Math.min(2, h + 1));
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#EAB308]/60 bg-[#FEFCE8] hover:bg-[#FEF9C3] text-xs font-semibold text-[#713F12] disabled:opacity-50"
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
                {hintsUsed >= 1 && (
                  <p className="text-xs sm:text-sm bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-3 text-[#713F12]">
                    <strong>Petunjuk 1:</strong> {item.hints[0]}
                  </p>
                )}
                {hintsUsed >= 2 && (
                  <p className="text-xs sm:text-sm bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-3 text-[#713F12]">
                    <strong>Petunjuk 2:</strong> {item.hints[1]}
                  </p>
                )}
              </div>
            )}

            {/* Wrong Answer -> COUNTER-SHOT + MANDATORY RETRY */}
            {needsRetry && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 sm:p-5 space-y-3 animate-pop-settle"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1 flex-1">
                    <p className="font-display font-bold text-base text-[#7F1D1D]">
                      Aduh, Kamu Tertembak Balik! (-1 Nyawa)
                    </p>
                    <p className="text-sm text-[#7F1D1D]">
                      Tebakanmu belum tepat sehingga {item.forestObjectName} masih terkunci.
                      Tekan <strong>Retry</strong> dan baca petunjuknya sampai berhasil membuka hewannya!
                    </p>
                    <p className="text-xs font-semibold text-[#991B1B] pt-1">
                      Petunjuk: {item.hints[0]}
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
                    <span>Retry (Tebak Lagi)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Correct Answer -> Object Opened & Animal Revealed */}
            {isCorrect && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border-2 border-[#2E7D4F] bg-[#EAF2E6] p-4 sm:p-5 space-y-2 animate-pop-settle"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#2E7D4F] shrink-0" aria-hidden="true" />
                  <Sparkles className="w-4 h-4 text-[#D98A15] shrink-0" aria-hidden="true" />
                  <span className="font-display font-bold text-base text-[#14532D]">
                    Berhasil! {item.forestObjectName} Terbuka & Muncul {item.animalNameEn}! (+{GAME_CONFIG.level1Points} Poin)
                  </span>
                </div>
                <p className="text-sm text-[#1B3124] leading-relaxed">{item.explanation}</p>
              </div>
            )}
          </div>
        )}

        {/* Before / Next Navigation Footer */}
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
            <span>{currentIndex > 0 ? 'Before (Target Sebelumnya)' : 'Before (Video Materi)'}</span>
          </button>

          {currentIndex < items.length - 1 ? (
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
                {isCorrect ? 'Next (Target Berikutnya)' : 'Buka Hewan untuk Next'}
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
                  ? 'Next (Lanjut Level 2: Description)'
                  : 'Buka Semua Hewan untuk Next'}
              </span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
