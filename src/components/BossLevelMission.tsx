import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  PenLine,
  Volume2,
} from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { AnimalId, BossAnimalChoice } from '../types/game';
import { AnimalArt } from './AnimalArt';
import { soundEngine } from '../utils/soundEngine';

interface BossLevelMissionProps {
  initialAnimalId: AnimalId | null;
  initialParagraph: string;
  alreadyCompleted: boolean;
  muted: boolean;
  onComplete: (animalId: AnimalId, paragraph: string) => void;
  onBeforeStage: () => void;
  onNextStage: () => void;
}

export const BossLevelMission: React.FC<BossLevelMissionProps> = ({
  initialAnimalId,
  initialParagraph,
  alreadyCompleted,
  muted,
  onComplete,
  onBeforeStage,
  onNextStage,
}) => {
  const [selectedAnimalId, setSelectedAnimalId] = useState<AnimalId>(
    initialAnimalId ?? GAME_CONFIG.bossAnimals[0].id
  );
  const [paragraph, setParagraph] = useState<string>(initialParagraph);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [completedNow, setCompletedNow] = useState<boolean>(alreadyCompleted);
  const [showMaterial, setShowMaterial] = useState(false);

  const selectedAnimal: BossAnimalChoice =
    GAME_CONFIG.bossAnimals.find((a) => a.id === selectedAnimalId) ??
    GAME_CONFIG.bossAnimals[0];

  const wordCount = paragraph.trim().split(/\s+/).filter(Boolean).length;
  const sentenceCount = paragraph
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).filter(Boolean).length >= 3).length;

  const insertPhrase = (phrase: string) => {
    soundEngine.playClick();
    setParagraph((prev) => {
      const trimmed = prev.trimEnd();
      if (!trimmed) return phrase;
      return `${trimmed} ${phrase}`;
    });
  };

  const handleUseTemplate = () => {
    soundEngine.playClick();
    setParagraph(selectedAnimal.starterExample);
    setFeedback(null);
  };

  const handleSubmitBoss = () => {
    if (wordCount < 18 || sentenceCount < 2) {
      soundEngine.playWrong();
      setFeedback(
        'Paragrafmu masih terlalu singkat. Tuliskan minimal 3 kalimat dalam 1 paragraf (sekitar 20+ kata) yang memuat pengenalan hewan, ciri fisik, serta makanan/habitatnya.'
      );
      return;
    }

    const lower = paragraph.toLowerCase();
    const hasPresentVerb =
      /\b(is|are|has|have|lives|live|eats|eat|likes|like|climbs|flies|hunts|rests)\b/.test(
        lower
      );
    if (!hasPresentVerb) {
      soundEngine.playWrong();
      setFeedback(
        'Pastikan memakai kata kerja Simple Present Tense seperti "is", "has", "lives", atau "eats".'
      );
      return;
    }

    setFeedback(null);
    setCompletedNow(true);
    onComplete(selectedAnimal.id, paragraph.trim());
  };

  return (
    <div className="space-y-5 animate-pop-settle">
      {/* Compact Material Header */}
      <div className="bg-white border border-[#D4E2CD] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#A84A24]">
              Boss Level · Final Mission (Hadiah: Lencana Master Ranger)
            </p>
            <h2 className="font-display font-bold text-xl text-[#1B3124]">
              Tulis 1 Paragraf Pendek Deskripsi Hewan Hutan Pilihanmu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowMaterial((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs font-semibold text-[#1B3124]"
          >
            <BookOpen className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
            <span>{showMaterial ? 'Tutup Panduan Paragraf' : 'Lihat Panduan Paragraf'}</span>
          </button>
        </div>

        {showMaterial && (
          <div className="mt-4 pt-4 border-t border-[#E7EFE2] space-y-2.5 text-sm text-[#1B3124]">
            <p className="font-bold text-[#2E7D4F]">{GAME_CONFIG.bossMaterial.title}</p>
            <ul className="list-disc pl-5 space-y-1 text-[#4A6354]">
              {GAME_CONFIG.bossMaterial.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <p className="text-xs bg-[#FAFBF7] border border-[#E7EFE2] rounded-xl p-3 italic text-[#1B3124]">
              Contoh Paragraf: “{GAME_CONFIG.bossMaterial.exampleEn}”
            </p>
          </div>
        )}
      </div>

      {/* Step 1: Select Your Favorite Forest Animal */}
      <section className="bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-6 space-y-4">
        <p className="font-display font-bold text-base text-[#1B3124]">
          1. Pilih Hewan Hutan yang Ingin Kamu Deskripsikan:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {GAME_CONFIG.bossAnimals.map((animal) => {
            const active = animal.id === selectedAnimalId;
            return (
              <button
                key={animal.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedAnimalId(animal.id);
                  setFeedback(null);
                }}
                className={`rounded-xl border p-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D4F] ${
                  active
                    ? 'border-[#2E7D4F] bg-[#EAF2E6] ring-2 ring-[#2E7D4F]/25'
                    : 'border-[#D4E2CD] bg-[#FAFBF7] hover:bg-white'
                }`}
              >
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#D4E2CD] bg-white mb-2">
                  <AnimalArt
                    animalId={animal.id}
                    alt={animal.nameEn}
                    className="w-full h-full"
                  />
                </div>
                <div className="font-display font-bold text-xs sm:text-sm text-[#1B3124] leading-tight">
                  {animal.nameEn}
                </div>
                <div className="text-[11px] text-[#4A6354] mt-0.5">{animal.nameId}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Writing Studio */}
      <section className="bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 space-y-3">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#C3D6BA]">
              <AnimalArt
                animalId={selectedAnimal.id}
                alt={`${selectedAnimal.nameEn} (${selectedAnimal.nameId})`}
                className="w-full h-full"
              />
            </div>
            <div className="rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] p-3.5 text-xs space-y-1">
              <div className="font-display font-bold text-sm text-[#1B3124]">
                {selectedAnimal.nameEn} ({selectedAnimal.nameId})
              </div>
              <div className="text-[#4A6354] italic">{selectedAnimal.scientificName}</div>
              <div className="text-[#2E7D4F] font-medium pt-1">
                Asal: {selectedAnimal.originNote}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            {/* Clickable Vocabulary Bank */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1B3124]">
                  Bank Kosakata Bantu (klik untuk menambahkan ke paragraf):
                </span>
                <button
                  type="button"
                  onClick={handleUseTemplate}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A84A24] hover:underline"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lihat Contoh Paragraf</span>
                </button>
              </div>

              <div className="space-y-2 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] p-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#4A6354] mr-1">Ciri Fisik:</span>
                  {selectedAnimal.vocabTraits.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => insertPhrase(v)}
                      className="px-2.5 py-1 rounded-lg border border-[#D4E2CD] bg-white hover:bg-[#EAF2E6] text-[#1B3124] font-medium"
                    >
                      + {v}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#4A6354] mr-1">Makanan:</span>
                  {selectedAnimal.vocabFood.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => insertPhrase(v)}
                      className="px-2.5 py-1 rounded-lg border border-[#D4E2CD] bg-white hover:bg-[#EAF2E6] text-[#1B3124] font-medium"
                    >
                      + {v}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#4A6354] mr-1">Habitat:</span>
                  {selectedAnimal.vocabHabitat.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => insertPhrase(v)}
                      className="px-2.5 py-1 rounded-lg border border-[#D4E2CD] bg-white hover:bg-[#EAF2E6] text-[#1B3124] font-medium"
                    >
                      + {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Paragraph Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="boss-paragraph-input"
                  className="font-semibold text-[#1B3124] inline-flex items-center gap-1.5"
                >
                  <PenLine className="w-3.5 h-3.5 text-[#2E7D4F]" aria-hidden="true" />
                  <span>2. Tulis 1 Paragraf Pendek (Identification + Description):</span>
                </label>
                <span className="font-mono-num text-[#4A6354]">
                  {wordCount} kata · {sentenceCount} kalimat
                </span>
              </div>
              <textarea
                id="boss-paragraph-input"
                rows={5}
                value={paragraph}
                onChange={(e) => setParagraph(e.target.value)}
                placeholder={`Contoh: ${selectedAnimal.starterExample}`}
                className="w-full p-4 rounded-xl border border-[#C3D6BA] bg-[#FAFBF7] text-[15px] leading-relaxed text-[#1B3124] focus:outline-none focus:ring-2 focus:ring-[#2E7D4F]"
              />
            </div>

            {feedback && (
              <p role="status" className="text-sm font-semibold text-[#B91C1C]">
                {feedback}
              </p>
            )}

            {completedNow && (
              <div
                role="status"
                className="rounded-xl border border-[#2E7D4F] bg-[#EAF2E6] p-4 flex items-center gap-3 text-[#14532D]"
              >
                <Award className="w-6 h-6 text-[#D98A15] shrink-0" aria-hidden="true" />
                <div className="text-sm">
                  <strong className="font-display font-bold block">
                    Lencana “Master Ranger” Berhasil Diraih! (+{GAME_CONFIG.bossBonusPoints} Poin)
                  </strong>
                  <span>
                    Paragraf deskripsimu sudah tersimpan dan siap dimasukkan ke Laporan PDF.
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={muted || !paragraph.trim()}
                onClick={() => soundEngine.speakAsRaka(paragraph.trim(), 'en-US')}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124] disabled:opacity-45"
              >
                <Volume2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
                <span>Dengarkan Paragrafku (EN)</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitBoss}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm sm:text-base transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {completedNow
                    ? 'Perbarui Paragraf Master Ranger'
                    : 'Kirim Paragraf & Raih Master Ranger'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Explicit Before / Next Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7EFE2]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBeforeStage();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Before (Kembali ke Level 2)</span>
          </button>

          <button
            type="button"
            disabled={!completedNow}
            onClick={() => {
              soundEngine.playClick();
              onNextStage();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B3124] hover:bg-[#2E7D4F] text-white text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>Next (Lihat Hasil & Unduh PDF)</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
