import { jsPDF } from 'jspdf';
import { GAME_CONFIG } from '../data/gameConfig';
import { GameSaveState } from '../types/game';

export function downloadStudentPdfReport(state: GameSaveState) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(46, 125, 79);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('LAPORAN HASIL BELAJAR · JUNGLE RANGER ACADEMY', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${GAME_CONFIG.subject} · ${GAME_CONFIG.gradeLevel} · Topik: ${GAME_CONFIG.topic}`,
    margin,
    21
  );
  doc.text(GAME_CONFIG.schoolName, pageWidth - margin, 21, { align: 'right' });

  y = 40;
  doc.setTextColor(27, 49, 36);

  const safeName = state.studentName.trim() || 'Junior Ranger';
  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Nama Siswa: ${safeName}`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Tanggal: ${todayStr}`, pageWidth - margin, y, { align: 'right' });
  y += 7;

  const starsTotal =
    (state.stageProgress.level1?.stars ?? 0) +
    (state.stageProgress.level2?.stars ?? 0) +
    (state.stageProgress.boss?.stars ?? 0);

  doc.text(
    `Skor Total: ${state.totalScore} poin   |   Bintang: ${starsTotal}/9   |   Rekor Streak: ${state.maxStreak}x`,
    margin,
    y
  );
  y += 8;

  const earnedBadgeNames = GAME_CONFIG.badges
    .filter((b) => state.badges.includes(b.id))
    .map((b) => b.name);
  doc.setFont('helvetica', 'bold');
  doc.text('Lencana Diraih:', margin, y);
  doc.setFont('helvetica', 'normal');
  const badgeText =
    earnedBadgeNames.length > 0 ? earnedBadgeNames.join(', ') : 'Belum ada lencana';
  const badgeLines = doc.splitTextToSize(badgeText, maxTextWidth - 32);
  doc.text(badgeLines, margin + 32, y);
  y += Math.max(7, badgeLines.length * 5) + 4;

  doc.setDrawColor(212, 226, 205);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Stage Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Ringkasan Hasil per Level', margin, y);
  y += 7;

  const stages = [
    {
      label: 'Level 1 (Identification · +10 Poin/soal)',
      prog: state.stageProgress.level1,
    },
    {
      label: 'Level 2 (Description Ciri Fisik · +20 Poin/kartu)',
      prog: state.stageProgress.level2,
    },
    {
      label: 'Boss Level (Paragraf Pendek · Master Ranger)',
      prog: state.stageProgress.boss,
    },
  ];

  stages.forEach((st) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(st.label, margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const status = st.prog?.completed
      ? `Tuntas · Bintang ${st.prog.stars}/3 · Benar ${st.prog.correctCount}/${st.prog.totalCount} · Skor ${st.prog.score}`
      : 'Belum diselesaikan';
    doc.text(`Status: ${status}`, margin + 3, y);
    y += 7;
  });

  // Boss Paragraph
  if (state.bossParagraph.trim()) {
    const chosenAnimal =
      GAME_CONFIG.bossAnimals.find((a) => a.id === state.bossAnimalId)?.nameEn ??
      'Forest Animal';
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`Karya Paragraf Boss Level (${chosenAnimal}):`, margin, y);
    y += 6;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    const pLines = doc.splitTextToSize(`"${state.bossParagraph}"`, maxTextWidth - 4);
    ensureSpace(pLines.length * 5 + 6);
    doc.text(pLines, margin + 2, y);
    y += pLines.length * 5 + 6;
    doc.setFont('helvetica', 'normal');
  }

  // Wrong Questions Review
  const wrongItems = state.history.filter((h) => !h.isCorrect);
  ensureSpace(16);
  doc.setDrawColor(212, 226, 205);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `Daftar Soal yang Perlu Dipelajari Ulang (${wrongItems.length} soal)`,
    margin,
    y
  );
  y += 7;

  if (wrongItems.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Selamat! Semua tantangan pada sesi ini terjawab dengan benar.', margin, y);
  } else {
    wrongItems.forEach((item, idx) => {
      const pLines = doc.splitTextToSize(
        `${idx + 1}. [${item.stage}] ${item.prompt}`,
        maxTextWidth
      );
      const aLines = doc.splitTextToSize(
        `Jawabanmu: ${item.studentAnswer || '-'} | Kunci: ${item.correctAnswer}`,
        maxTextWidth - 4
      );
      const eLines = doc.splitTextToSize(
        `Pembahasan: ${item.explanation}`,
        maxTextWidth - 4
      );
      ensureSpace((pLines.length + aLines.length + eLines.length) * 4.6 + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(pLines, margin, y);
      y += pLines.length * 4.5 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(153, 27, 27);
      doc.text(aLines, margin + 3, y);
      y += aLines.length * 4.5 + 1;

      doc.setTextColor(27, 49, 36);
      doc.text(eLines, margin + 3, y);
      y += eLines.length * 4.5 + 4;
    });
  }

  doc.setFontSize(8.5);
  doc.setTextColor(74, 99, 84);
  doc.text(`Disusun oleh ${GAME_CONFIG.authorCredit}`, margin, pageHeight - 10);

  const cleanFileName = safeName.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`Hasil_DescriptiveText_${cleanFileName}.pdf`);
}

export function downloadCertificatePdf(state: GameSaveState) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer warm forest green frame
  doc.setFillColor(245, 247, 242);
  doc.rect(0, 0, w, h, 'F');

  doc.setDrawColor(46, 125, 79);
  doc.setLineWidth(2.5);
  doc.rect(12, 12, w - 24, h - 24);

  // Inner golden border
  doc.setDrawColor(217, 138, 21);
  doc.setLineWidth(0.9);
  doc.rect(16, 16, w - 32, h - 32);

  // Top Header
  doc.setTextColor(46, 125, 79);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(
    `${GAME_CONFIG.appTitle.toUpperCase()} · ${GAME_CONFIG.schoolName.toUpperCase()}`,
    w / 2,
    34,
    { align: 'center' }
  );

  doc.setTextColor(27, 49, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.text('SERTIFIKAT PENGHARGAAN', w / 2, 52, { align: 'center' });

  doc.setTextColor(168, 74, 36);
  doc.setFontSize(13);
  doc.text('GELAR KEHORMATAN: MASTER RANGER', w / 2, 62, { align: 'center' });

  doc.setTextColor(74, 99, 84);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Diberikan dengan bangga kepada:', w / 2, 82, { align: 'center' });

  // Student Name
  const safeName = state.studentName.trim() || 'Junior Ranger';
  doc.setTextColor(27, 49, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text(safeName, w / 2, 98, { align: 'center' });

  doc.setDrawColor(234, 179, 8);
  doc.setLineWidth(0.8);
  doc.line(w / 2 - 65, 102, w / 2 + 65, 102);

  // Achievement Body
  const totalStars =
    (state.stageProgress.level1?.stars ?? 0) +
    (state.stageProgress.level2?.stars ?? 0) +
    (state.stageProgress.boss?.stars ?? 0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(27, 49, 36);
  const bodyLines = doc.splitTextToSize(
    `Telah menuntaskan seluruh misi pembelajaran gamifikasi ${GAME_CONFIG.subject} (${GAME_CONFIG.gradeLevel}) topik ${GAME_CONFIG.topic} bersama Raka si Orangutan dengan skor total ${state.totalScore} poin, ${totalStars}/9 bintang, dan ${state.badges.length} lencana pencapaian.`,
    w - 70
  );
  doc.text(bodyLines, w / 2, 116, { align: 'center' });

  // Footer Signatures
  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  doc.setFontSize(10.5);
  doc.setTextColor(74, 99, 84);
  doc.text(`Jombang, ${todayStr}`, 34, 158);
  doc.text('Kepala Pemandu Akademi,', 34, 165);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(46, 125, 79);
  doc.text('Raka si Orangutan (Maskot)', 34, 180);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(74, 99, 84);
  doc.text(`Guru Mata Pelajaran ${GAME_CONFIG.subject},`, w - 34, 165, {
    align: 'right',
  });
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(27, 49, 36);
  doc.text('Mrs. Fitriya Chayanti', w - 34, 178, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(GAME_CONFIG.schoolName, w - 34, 184, { align: 'right' });

  const cleanFileName = safeName.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`Sertifikat_MasterRanger_${cleanFileName}.pdf`);
}
