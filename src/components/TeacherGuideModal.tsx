import React from 'react';
import { X, BookOpen, Settings2, Share2 } from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-guide-title"
    >
      <div className="bg-white border border-[#D4E2CD] rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-7 shadow-lg space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E7EFE2]">
          <div>
            <p className="text-xs font-semibold text-[#2E7D4F]">
              {GAME_CONFIG.authorCredit}
            </p>
            <h2
              id="teacher-guide-title"
              className="font-display font-bold text-xl sm:text-2xl text-[#1B3124]"
            >
              Panduan Singkat Guru & Pengaturan Soal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="p-2 min-w-[40px] min-h-[40px] rounded-xl border border-[#D4E2CD] hover:bg-[#F5F7F2] text-[#1B3124]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#1B3124] leading-relaxed">
          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] space-y-2">
            <div className="flex items-center gap-2 font-display font-bold text-base">
              <Settings2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
              <span>1. Alur 3 Tahap & Pengeditan Soal</span>
            </div>
            <p className="text-[#4A6354]">
              Media ini berfokus pada topik <strong>Descriptive Text: Hewan di Hutan</strong> untuk
              SMP Kelas VII dengan alur sederhana: <strong>Level 1 (Identification, +10 Poin)</strong>,{' '}
              <strong>Level 2 (Description Ciri Fisik, +20 Poin)</strong>, dan{' '}
              <strong>Boss Level (Menulis 1 Paragraf Pendek untuk meraih lencana Master Ranger)</strong>.
              Seluruh bank soal, poin, nyawa, dan kosakata bantu dapat diubah langsung di objek{' '}
              <code className="font-mono-num font-semibold text-[#1B3124]">GAME_CONFIG</code> pada
              berkas <code className="font-mono-num">src/data/gameConfig.ts</code>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] space-y-2">
            <div className="flex items-center gap-2 font-display font-bold text-base">
              <BookOpen className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
              <span>2. Langkah Penggunaan di Kelas</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[#4A6354]">
              <li>Siswa mengisi nama di dashboard awal, lalu menekan tombol Next / Mulai Misi.</li>
              <li>Siswa dapat berpindah dengan tombol <strong>Before</strong> dan <strong>Next</strong> serta mendengarkan pengucapan bahasa Inggris dari suara Raka.</li>
              <li>Pada Boss Level, siswa memilih 1 hewan hutan favorit dan menulis 1 paragraf pendek memakai Simple Present Tense.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#E7EFE2] space-y-2">
            <div className="flex items-center gap-2 font-display font-bold text-base">
              <Share2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
              <span>3. Pengumpulan Laporan PDF</span>
            </div>
            <p className="text-[#4A6354]">
              Di halaman akhir, siswa menekan tombol <strong>Unduh Laporan PDF</strong> untuk
              mengunduh berkas <code className="font-mono-num">Hasil_DescriptiveText_[NamaSiswa].pdf</code>{' '}
              yang berisi skor, bintang, lencana, paragraf karya siswa, dan pembahasan soal yang keliru.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
