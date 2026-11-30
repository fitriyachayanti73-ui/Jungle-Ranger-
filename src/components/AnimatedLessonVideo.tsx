import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Film,
} from 'lucide-react';
import { GAME_CONFIG } from '../data/gameConfig';
import { AnimalArt } from './AnimalArt';
import { soundEngine } from '../utils/soundEngine';

interface AnimatedLessonVideoProps {
  studentName: string;
  muted: boolean;
  onToggleMute: () => void;
  onBeforeStage: () => void;
  onNextStage: () => void;
}

interface VideoScene {
  id: number;
  title: string;
  durationSec: number;
  narrationId: string;
  englishHighlight: string;
  captionId: string;
  animalId: 'raka' | 'elephant' | 'tiger' | 'hornbill';
  badgeTag: string;
}

const SCENES: VideoScene[] = [
  {
    id: 1,
    title: 'Adegan 1: Apa itu Descriptive Text?',
    durationSec: 11,
    narrationId:
      'Halo Junior Ranger! Aku Raka si Orangutan. Yuk belajar Descriptive Text, yaitu teks bahasa Inggris untuk menggambarkan satu hewan hutan secara khusus dan rinci!',
    englishHighlight: 'Descriptive Text = Describing a particular forest animal clearly.',
    captionId: 'Fokus Kelas 7: Mengenal ciri khusus hewan hutan memakai Simple Present Tense.',
    animalId: 'raka',
    badgeTag: 'Pengenalan Materi',
  },
  {
    id: 2,
    title: 'Adegan 2: Struktur 1 — Identification',
    durationSec: 12,
    narrationId:
      'Bagian pertama disebut Identification. Di sini kita memperkenalkan jenis hewan dan asalnya dengan dua kalimat umum, seperti gajah dari hutan Sumatera.',
    englishHighlight:
      'Bima is a gentle Sumatran elephant. He comes from the tropical forest of Sumatra.',
    captionId: 'Level 1 nanti kamu menebak hewan dari 2 kalimat Identification seperti ini!',
    animalId: 'elephant',
    badgeTag: 'Struktur 1: Identification',
  },
  {
    id: 3,
    title: 'Adegan 3: Struktur 2 — Description (Ciri Fisik)',
    durationSec: 12,
    narrationId:
      'Bagian kedua adalah Description. Kita merinci bagian tubuh hewan memakai kata has dan kata sifat, misalnya bright orange fur, floppy ears, atau curved beak!',
    englishHighlight:
      'He has thick orange fur, black stripes, and long white whiskers.',
    captionId: 'Level 2 nanti kamu akan melengkapi bagian tubuh hewan yang hilang pada kartu misi!',
    animalId: 'tiger',
    badgeTag: 'Struktur 2: Description',
  },
  {
    id: 4,
    title: 'Adegan 4: Misi Akhir & Lencana Master Ranger',
    durationSec: 10,
    narrationId:
      'Di Boss Level, pilih hewan hutan kesukaanmu dan tulis satu paragraf pendek untuk meraih lencana Master Ranger dan sertifikat kelulusan. Ayo mulai!',
    englishHighlight: 'Ready, Junior Ranger? Let us rescue and describe our forest animals!',
    captionId: 'Tekan tombol Next di bawah kapan saja untuk langsung masuk ke Level 1!',
    animalId: 'hornbill',
    badgeTag: 'Siap Bermain!',
  },
];

const TOTAL_DURATION = SCENES.reduce((acc, s) => acc + s.durationSec, 0);

export const AnimatedLessonVideo: React.FC<AnimatedLessonVideoProps> = ({
  studentName,
  muted,
  onToggleMute,
  onBeforeStage,
  onNextStage,
}) => {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const lastSpokenSceneRef = useRef<number | null>(null);

  // Determine current scene from elapsed time
  let accumulated = 0;
  let activeSceneIdx = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (elapsed < accumulated + SCENES[i].durationSec) {
      activeSceneIdx = i;
      break;
    }
    accumulated += SCENES[i].durationSec;
    if (i === SCENES.length - 1) activeSceneIdx = i;
  }
  const activeScene = SCENES[activeSceneIdx];
  const sceneElapsed = Math.max(0, elapsed - accumulated);
  const progressPct = Math.min(100, (elapsed / TOTAL_DURATION) * 100);
  const isFinished = elapsed >= TOTAL_DURATION;

  useEffect(() => {
    if (!playing || isFinished) return;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.25 >= TOTAL_DURATION) {
          setPlaying(false);
          return TOTAL_DURATION;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => clearInterval(timer);
  }, [playing, isFinished]);

  // Trigger Raka's voiceover automatically when entering a new scene while playing
  useEffect(() => {
    if (!playing || muted) return;
    if (lastSpokenSceneRef.current !== activeScene.id) {
      lastSpokenSceneRef.current = activeScene.id;
      soundEngine.speakAsRaka(activeScene.narrationId, 'id-ID');
    }
  }, [activeScene.id, activeScene.narrationId, playing, muted]);

  useEffect(() => {
    return () => {
      soundEngine.stopSpeech();
    };
  }, []);

  const jumpToScene = (idx: number) => {
    let start = 0;
    for (let i = 0; i < idx; i++) start += SCENES[i].durationSec;
    lastSpokenSceneRef.current = null;
    setElapsed(start);
    setPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isFinished) {
      lastSpokenSceneRef.current = null;
      setElapsed(0);
      setPlaying(true);
      return;
    }
    if (playing) {
      soundEngine.stopSpeech();
    } else {
      lastSpokenSceneRef.current = null;
    }
    setPlaying((p) => !p);
  };

  const handleReplay = () => {
    soundEngine.playClick();
    lastSpokenSceneRef.current = null;
    setElapsed(0);
    setPlaying(true);
  };

  return (
    <div className="space-y-5 animate-pop-settle">
      <section className="bg-white border border-[#D4E2CD] rounded-2xl p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2E7D4F] inline-flex items-center gap-1.5">
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>Video Animasi Pembelajaran · Sebelum Masuk Game</span>
            </p>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1B3124]">
              Yuk Simak Penjelasan Raka, {studentName || 'Junior Ranger'}!
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#D4E2CD] bg-[#FAFBF7] hover:bg-[#EAF2E6] text-xs font-semibold text-[#1B3124]"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
                <span>Suara Dibisukan</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
                <span>Suara Narator Aktif</span>
              </>
            )}
          </button>
        </div>

        {/* Animated Video Stage */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-[#C3D6BA] bg-[#173020] aspect-[16/9] min-h-[300px] sm:min-h-[380px] flex flex-col justify-between">
          {/* Background Forest Layer with Gentle Animated Zoom */}
          <img
            src={GAME_CONFIG.assets.backdrop}
            alt="Latar animasi hutan pembelajaran"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-1000"
            style={{
              transform: playing ? `scale(${1.02 + (sceneElapsed % 6) * 0.01})` : 'scale(1.02)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2417]/95 via-[#173020]/50 to-[#0F2417]/70" />

          {/* Top Scene Title Bar */}
          <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 pt-4 text-white">
            <span className="text-xs sm:text-sm font-semibold text-[#FDE047]">
              {activeScene.badgeTag}
            </span>
            <span className="font-mono-num text-xs text-white/85">
              {Math.floor(elapsed)}s / {TOTAL_DURATION}s
            </span>
          </div>

          {/* Center Animated Characters & Teaching Card */}
          <div className="relative z-10 px-4 sm:px-8 py-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center my-auto">
            {/* Animated Visual Subject */}
            <div className="md:col-span-5 flex items-center justify-center gap-3">
              <div
                className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-3 border-[#FDE047] shadow-lg bg-white transition-transform duration-500 ${
                  playing ? 'animate-float-gentle' : ''
                }`}
              >
                <AnimalArt
                  animalId={activeScene.animalId}
                  alt={activeScene.title}
                  className="w-full h-full"
                />
              </div>
              {activeScene.animalId !== 'raka' && (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-white/80 shadow-md bg-white self-end">
                  <AnimalArt
                    animalId="raka"
                    alt="Raka memandu materi"
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>

            {/* Animated Text Teaching Board */}
            <div className="md:col-span-7 bg-white/95 backdrop-blur-sm rounded-2xl p-4 sm:p-5 border border-[#D4E2CD] shadow-md space-y-2.5">
              <h3 className="font-display font-bold text-base sm:text-lg text-[#2E7D4F]">
                {activeScene.title}
              </h3>
              <p className="text-sm sm:text-base font-medium text-[#1B3124] leading-relaxed">
                {activeScene.narrationId}
              </p>
              <div className="rounded-xl bg-[#EAF2E6] border border-[#C3D6BA] p-3 text-xs sm:text-sm font-semibold italic text-[#14532D]">
                “{activeScene.englishHighlight}”
              </div>
              <p className="text-xs text-[#4A6354]">{activeScene.captionId}</p>
            </div>
          </div>

          {/* Video Subtitle & Timeline Scrubber */}
          <div className="relative z-10 px-4 sm:px-6 pb-4 space-y-2.5">
            {/* Progress Track */}
            <div className="w-full h-2 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-[#EAB308] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Player Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white text-xs font-semibold"
                >
                  {playing ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Jeda Video</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isFinished ? 'Putar Ulang' : 'Putar'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ulangi</span>
                </button>
              </div>

              {/* Scene Chapters */}
              <div className="flex flex-wrap items-center gap-1.5">
                {SCENES.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono-num font-semibold transition-colors ${
                      idx === activeSceneIdx
                        ? 'bg-[#EAB308] text-[#1B3124]'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    Adegan {sc.id}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Before / Next Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E7EFE2]">
          <button
            type="button"
            onClick={() => {
              soundEngine.stopSpeech();
              onBeforeStage();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-sm font-semibold text-[#1B3124]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Before (Beranda)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.stopSpeech();
              onNextStage();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#2E7D4F] hover:bg-[#23633D] text-white font-semibold text-sm sm:text-base transition-colors"
          >
            <span>Next (Masuk Game Level 1)</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
