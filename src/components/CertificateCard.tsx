import React from 'react';
import { Award, Download, ShieldCheck } from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { GameSaveState } from '../types/game';
import { AnimalArt } from './AnimalArt';
import { downloadCertificatePdf } from '../utils/pdfReport';

interface CertificateCardProps {
  state: GameSaveState;
}

export const CertificateCard: React.FC<CertificateCardProps> = ({ state }) => {
  const hasMasterRanger = state.badges.includes('master_ranger');
  const totalStars =
    (state.stageProgress.level1?.stars ?? 0) +
    (state.stageProgress.level2?.stars ?? 0) +
    (state.stageProgress.boss?.stars ?? 0);

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  if (!hasMasterRanger) {
    return (
      <section className="bg-[#FAFBF7] border border-dashed border-[#A3B899] rounded-2xl p-6 text-center space-y-2">
        <Award className="w-8 h-8 text-[#A3B899] mx-auto" aria-hidden="true" />
        <h3 className="font-display font-bold text-lg text-[#1B3124]">
          Sertifikat Kelulusan Master Ranger
        </h3>
        <p className="text-sm text-[#4A6354] max-w-xl mx-auto">
          Selesaikan <strong>Boss Level (Menulis 1 Paragraf Pendek)</strong> terlebih dahulu untuk
          membuka dan mengunduh Sertifikat Resmi Jungle Ranger Academy atas namamu!
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Sertifikat Kelulusan Peserta"
      className="bg-white border-2 border-[#D98A15] rounded-2xl p-4 sm:p-6 shadow-sm space-y-5"
    >
      {/* Decorative Inner Certificate Frame */}
      <div className="rounded-xl border-2 border-[#2E7D4F]/40 bg-gradient-to-br from-[#FAFBF7] via-[#FFFFFF] to-[#EAF2E6]/60 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4E2CD] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#C3D6BA] shrink-0">
              <AnimalArt
                animalId="raka"
                alt="Cap Resmi Raka"
                className="w-full h-full"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#2E7D4F]">
                {GAME_CONFIG.appTitle} · {GAME_CONFIG.schoolName}
              </p>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1B3124]">
                SERTIFIKAT PENGHARGAAN
              </h3>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#A84A24]">
            <ShieldCheck className="w-5 h-5 text-[#D98A15]" aria-hidden="true" />
            <span>Gelar: MASTER RANGER</span>
          </div>
        </div>

        <div className="text-center space-y-3 py-2">
          <p className="text-xs sm:text-sm text-[#4A6354]">Diberikan dengan bangga kepada:</p>
          <p className="font-display font-bold text-2xl sm:text-4xl text-[#1B3124] underline decoration-[#EAB308] decoration-2 underline-offset-8">
            {state.studentName || 'Junior Ranger'}
          </p>
          <p className="text-sm sm:text-[15px] text-[#1B3124] max-w-2xl mx-auto leading-relaxed pt-2">
            Telah menyelesaikan seluruh rangkaian pembelajaran interaktif{' '}
            <strong>{GAME_CONFIG.subject} ({GAME_CONFIG.gradeLevel})</strong> topik{' '}
            <strong>{GAME_CONFIG.topic}</strong> dengan capaian skor{' '}
            <strong className="font-mono-num text-[#2E7D4F]">{state.totalScore} poin</strong> dan{' '}
            <strong className="font-mono-num text-[#D98A15]">{totalStars}/9 bintang</strong>.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pt-4 border-t border-[#D4E2CD] text-xs text-[#4A6354]">
          <div>
            <div>Diterbitkan pada: {todayStr}</div>
            <div>Lencana diraih: {state.badges.length} / {GAME_CONFIG.badges.length}</div>
          </div>
          <div className="sm:text-right">
            <div className="font-display font-bold text-sm text-[#1B3124]">
              Mrs. Fitriya Chayanti
            </div>
            <div>Guru Bahasa Inggris · {GAME_CONFIG.schoolName}</div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => downloadCertificatePdf(state)}
          className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#D98A15] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-base transition-colors"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Unduh Sertifikat PDF</span>
        </button>
      </div>
    </section>
  );
};
