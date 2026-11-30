import React from 'react';
import { Volume2, VolumeX, MessageCircle } from 'lucide-react';
import { AnimalArt } from './AnimalArt';
import { soundEngine } from '../utils/soundEngine';

export type RakaMood = 'happy' | 'cheering' | 'thinking' | 'proud';

interface RakaMascotBarProps {
  message: string;
  englishVoiceText?: string;
  mood?: RakaMood;
  muted: boolean;
  isSpeaking: boolean;
  onToggleMute: () => void;
}

const MOOD_LABEL: Record<RakaMood, string> = {
  happy: 'Pemandu Siap',
  cheering: 'Semangat!',
  thinking: 'Ayo Amati',
  proud: 'Luar Biasa!',
};

export const RakaMascotBar: React.FC<RakaMascotBarProps> = ({
  message,
  englishVoiceText,
  mood = 'happy',
  muted,
  isSpeaking,
  onToggleMute,
}) => {
  const handleSpeak = () => {
    if (muted) return;
    if (englishVoiceText) {
      soundEngine.speakAsRaka(englishVoiceText, 'en-US');
    } else {
      soundEngine.speakAsRaka(message, 'id-ID');
    }
  };

  return (
    <section
      aria-label="Pemandu Raka si Orangutan"
      className="bg-white border border-[#D4E2CD] rounded-2xl p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative shrink-0 flex items-center gap-3">
          <div
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-transform duration-200 ${
              isSpeaking
                ? 'border-[#D98A15] scale-[1.03]'
                : 'border-[#A84A24]/30'
            }`}
          >
            <AnimalArt
              animalId="raka"
              alt="Raka si Orangutan Pemandu Penjaga Hutan"
              className="w-full h-full"
            />
          </div>
          <div className="sm:hidden">
            <p className="font-display font-bold text-base text-[#1B3124]">
              Raka si Orangutan
            </p>
            <p className="text-xs text-[#4A6354]">
              Kepala Pemandu · {MOOD_LABEL[mood]}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#4A6354] mb-1">
            <span className="font-semibold text-[#A84A24]">Raka si Orangutan</span>
            <span aria-hidden="true">·</span>
            <span>Kepala Pemandu</span>
            <span aria-hidden="true">·</span>
            <span>{MOOD_LABEL[mood]}</span>
          </div>
          <p className="text-[15px] leading-relaxed text-[#1B3124] flex items-start gap-2">
            <MessageCircle
              className="w-4 h-4 text-[#2E7D4F] shrink-0 mt-1 hidden sm:block"
              aria-hidden="true"
            />
            <span>{message}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-center shrink-0">
          <button
            type="button"
            onClick={handleSpeak}
            disabled={muted}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EAF2E6] hover:bg-[#DCE9D5] text-[#1B3124] font-semibold text-sm transition-colors disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D4F] whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-[#2E7D4F]" aria-hidden="true" />
            <span>{isSpeaking ? 'Berbicara...' : 'Suara Raka'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            title={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#D4E2CD] bg-white hover:bg-[#F5F7F2] text-[#1B3124] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D4F]"
          >
            {muted ? (
              <VolumeX className="w-5 h-5 text-[#B91C1C]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 text-[#2E7D4F]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
