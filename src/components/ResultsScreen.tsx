import React from 'react';
import {
  Download,
  Award,
  Star,
  RotateCcw,
  Trophy,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
} from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { ConceptTag, GameSaveState, ScoreboardEntry } from '../types/game';
import { downloadStudentPdfReport } from '../utils/pdfReport';
import { AnimalArt } from './AnimalArt';
import { CertificateCard } from './CertificateCard';

interface ResultsScreenProps {
  state: GameSaveState;
  scoreboard: ScoreboardEntry[];
  onBeforeStage: () => void;
  onRequestRestart: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  state,
  scoreboard,
  onBeforeStage,
  onRequestRestart,
}) => {
  const totalStars =
    (state.stageProgress.level1?.stars ?? 0) +
    (state.stageProgress.level2?.stars ?? 0) +
    (state.stageProgress.boss?.stars ?? 0);

  const hasMasterRanger = state.badges.includes('master_ranger');

  const concepts: ConceptTag[] = [
    'Level 1: Identification',
    'Level 2: Description (Ciri Fisik)',
    'Boss Level: Menulis Paragraf',
  ];

  const conceptStats = concepts.map((tag) => {
    const records = state.history.filter((h) => h.concept === tag);
    const correct = records.filter((r) => r.isCorrect).length;
    const wrong = records.filter((r) => !r.isCorrect).length;
    return { tag, correct, wrong, total: records.length };
  });

  const conceptsToReview = conceptStats.filter(
    (c) => c.total > 0 && c.wrong > 0
  );

  const chosenBossAnimal = GAME_CONFIG.bossAnimals.find(
    (a) => a.id === state.bossAnimalId
  );

  return (
    <div className="space-y-6 animate-pop-settle">
      <section className="bg-white border border-[#D4E2CD] rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#2E7D4F]">
              Laporan Pencapaian · {GAME_CONFIG.schoolName}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1B3124]">
              {hasMasterRanger
                ? `Selamat, ${state.studentName || 'Junior Ranger'}! Lencana Master Ranger Diraih`
                : `Ringkasan Skor ${state.studentName || 'Junior Ranger'}`}
            </h2>
            <p className="text-sm text-[#4A6354] max-w-2xl">
              Rekap hasil belajar Descriptive Text (Hewan Hutan) mulai dari Level 1 (Identification),
              Level 2 (Ciri Fisik), hingga Boss Level.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => downloadStudentPdfReport(state)}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm sm:text-base transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh Laporan PDF</span>
            </button>
            <button
              type="button"
              onClick={onBeforeStage}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-[#1B3124] font-semibold text-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Before (Boss Level)</span>
            </button>
          </div>
        </div>

        {/* 4-column KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#E7EFE2]">
          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2]">
            <div className="text-xs text-[#4A6354]">Skor Total</div>
            <div className="font-mono-num font-bold text-2xl text-[#1B3124] mt-1">
              {state.totalScore}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2]">
            <div className="text-xs text-[#4A6354]">Total Bintang</div>
            <div className="font-mono-num font-bold text-2xl text-[#D98A15] mt-1">
              {totalStars}/9
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2]">
            <div className="text-xs text-[#4A6354]">Rekor Streak</div>
            <div className="font-mono-num font-bold text-2xl text-[#A84A24] mt-1">
              {state.maxStreak}x
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2]">
            <div className="text-xs text-[#4A6354]">Lencana Diraih</div>
            <div className="font-mono-num font-bold text-2xl text-[#2E7D4F] mt-1">
              {state.badges.length}/{GAME_CONFIG.badges.length}
            </div>
          </div>
        </div>
      </section>

      {/* Participant Certificate */}
      <CertificateCard state={state} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stage Breakdown & Written Boss Paragraph */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#D4E2CD] rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-lg text-[#1B3124]">
              Peringkat Bintang per Tahap
            </h3>
            {[
              {
                name: 'Level 1: Identification (+10 Poin/soal)',
                prog: state.stageProgress.level1,
              },
              {
                name: 'Level 2: Description Ciri Fisik (+20 Poin/kartu)',
                prog: state.stageProgress.level2,
              },
              {
                name: 'Boss Level: Paragraf Hewan Pilihan (Master Ranger)',
                prog: state.stageProgress.boss,
              },
            ].map((row, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#1B3124]">{row.name}</div>
                  <div className="text-xs text-[#4A6354] mt-0.5">
                    {row.prog?.completed
                      ? `Benar ${row.prog.correctCount}/${row.prog.totalCount} · Skor ${row.prog.score}`
                      : 'Belum tuntas'}
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-5 h-5 ${
                        (row.prog?.stars ?? 0) >= s
                          ? 'fill-[#EAB308] text-[#D98A15]'
                          : 'text-[#D4E2CD]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {state.bossParagraph.trim() && (
            <div className="bg-white border border-[#D4E2CD] rounded-2xl p-6 shadow-xs space-y-3">
              <h3 className="font-display font-bold text-lg text-[#1B3124]">
                Karya Paragraf Descriptive Text Siswa
              </h3>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                {chosenBossAnimal && (
                  <div className="w-28 aspect-[4/3] rounded-xl overflow-hidden border border-[#D4E2CD] shrink-0">
                    <AnimalArt
                      animalId={chosenBossAnimal.id}
                      alt={chosenBossAnimal.nameEn}
                      className="w-full h-full"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  {chosenBossAnimal && (
                    <div className="text-xs font-bold text-[#2E7D4F]">
                      Hewan Pilihan: {chosenBossAnimal.nameEn} ({chosenBossAnimal.nameId})
                    </div>
                  )}
                  <p className="text-sm sm:text-[15px] italic text-[#1B3124] leading-relaxed">
                    “{state.bossParagraph}”
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Badges & Concept Review */}
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#D4E2CD] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D98A15]" aria-hidden="true" />
              <h3 className="font-display font-bold text-lg text-[#1B3124]">
                Koleksi Lencana
              </h3>
            </div>
            <div className="space-y-2.5">
              {GAME_CONFIG.badges.map((b) => {
                const unlocked = state.badges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border ${
                      unlocked
                        ? 'border-[#2E7D4F]/45 bg-[#EAF2E6]/65'
                        : 'border-[#E7EFE2] bg-[#FAFBF7] opacity-55'
                    }`}
                  >
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {b.icon}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#1B3124]">{b.name}</div>
                      <div className="text-xs text-[#4A6354]">{b.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#D4E2CD] rounded-2xl p-6 shadow-xs space-y-3">
            <h3 className="font-display font-bold text-lg text-[#1B3124]">
              Konsep yang Perlu Diulang
            </h3>
            {conceptStats.map((c) => (
              <div
                key={c.tag}
                className="flex items-center justify-between text-xs sm:text-sm py-1.5 border-b border-[#F1F5EE] last:border-b-0"
              >
                <span className="font-medium text-[#1B3124]">{c.tag}</span>
                <span className="font-mono-num text-[#4A6354]">
                  {c.total > 0 ? `${c.correct} benar / ${c.wrong} salah` : 'Belum diuji'}
                </span>
              </div>
            ))}
            {conceptsToReview.length > 0 ? (
              <div className="p-3.5 rounded-xl bg-[#FEFCE8] border border-[#FDE047] text-xs text-[#713F12] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D98A15]" aria-hidden="true" />
                <span>
                  Disarankan mengulang: <strong>{conceptsToReview.map((c) => c.tag).join(', ')}</strong>.
                </span>
              </div>
            ) : state.history.length > 0 ? (
              <div className="p-3.5 rounded-xl bg-[#EAF2E6] border border-[#C3D6BA] text-xs text-[#14532D] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2E7D4F]" aria-hidden="true" />
                <span>Semua konsep Descriptive Text sudah dikuasai dengan sangat baik!</span>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {/* Top 5 Local Scoreboard */}
      <section className="bg-white border border-[#D4E2CD] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D98A15]" aria-hidden="true" />
            <h3 className="font-display font-bold text-lg text-[#1B3124]">
              Papan Skor Lokal (5 Skor Tertinggi)
            </h3>
          </div>
          <button
            type="button"
            onClick={onRequestRestart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-[#DC2626]/40 text-[#991B1B] hover:bg-[#FEF2F2] text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Mulai Ulang Permainan</span>
          </button>
        </div>

        {scoreboard.length === 0 ? (
          <p className="text-sm text-[#4A6354]">
            Belum ada skor tersimpan di perangkat ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7EFE2] text-xs text-[#4A6354]">
                  <th className="py-2 pr-4 font-semibold">Peringkat</th>
                  <th className="py-2 pr-4 font-semibold">Nama Siswa</th>
                  <th className="py-2 pr-4 font-semibold">Skor</th>
                  <th className="py-2 pr-4 font-semibold">Bintang</th>
                  <th className="py-2 font-semibold">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {scoreboard.map((entry, idx) => (
                  <tr key={entry.id} className="border-b border-[#F1F5EE] last:border-b-0">
                    <td className="py-2.5 pr-4 font-mono-num font-bold text-[#2E7D4F]">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-[#1B3124]">
                      {entry.studentName}
                    </td>
                    <td className="py-2.5 pr-4 font-mono-num font-bold text-[#1B3124]">
                      {entry.score}
                    </td>
                    <td className="py-2.5 pr-4 font-mono-num text-[#D98A15]">
                      {entry.totalStars} ★
                    </td>
                    <td className="py-2.5 text-xs text-[#4A6354]">{entry.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
