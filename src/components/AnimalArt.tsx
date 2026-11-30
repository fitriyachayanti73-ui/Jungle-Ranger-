import React, { useState } from 'react';
import { GAME_CONFIG } from '../data/gameConfig';

interface AnimalArtProps {
  animalId: 'elephant' | 'tiger' | 'hornbill' | 'sunbear' | 'rhino' | 'raka';
  alt: string;
  className?: string;
}

export const AnimalArt: React.FC<AnimalArtProps> = ({
  animalId,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (animalId === 'rhino') {
    // Rich warm 3D-styled layered SVG illustration for Javan Rhinoceros (Level 5)
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-[#DCE8D3] via-[#C3D8B6] to-[#9AB88A] flex items-center justify-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="rhinoSun" cx="72%" cy="22%" r="55%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#D9E8C8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#84A975" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rhinoBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8F948D" />
              <stop offset="55%" stopColor="#6E736C" />
              <stop offset="100%" stopColor="#4F544E" />
            </linearGradient>
            <linearGradient id="rhinoBelly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C8179" />
              <stop offset="100%" stopColor="#585D57" />
            </linearGradient>
            <linearGradient id="rhinoHorn" x1="0" y1="1" x2="0.4" y2="0">
              <stop offset="0%" stopColor="#B8A990" />
              <stop offset="100%" stopColor="#EFE5D0" />
            </linearGradient>
          </defs>

          {/* Misty Rainforest Canopy Background */}
          <rect width="400" height="300" fill="#B5CFA5" />
          <rect width="400" height="300" fill="url(#rhinoSun)" />
          <ellipse cx="90" cy="85" rx="95" ry="65" fill="#7DA36E" opacity="0.45" />
          <ellipse cx="330" cy="70" rx="100" ry="70" fill="#6B935C" opacity="0.4" />
          <path d="M0 230 Q120 208 240 226 T400 218 L400 300 L0 300 Z" fill="#638754" />
          <path d="M0 248 Q160 234 310 250 T400 244 L400 300 L0 300 Z" fill="#4D6E41" />

          {/* Mud Wallow Pool */}
          <ellipse cx="215" cy="258" rx="125" ry="20" fill="#5D5140" opacity="0.55" />

          {/* Javan Rhino Body (Armor Folds) */}
          <ellipse cx="205" cy="245" rx="84" ry="11" fill="#2B3D24" opacity="0.32" />

          {/* Back Legs */}
          <rect x="142" y="188" width="28" height="58" rx="11" fill="#575C56" />
          <rect x="232" y="190" width="28" height="56" rx="11" fill="#575C56" />

          {/* Main Torso */}
          <ellipse cx="200" cy="166" rx="84" ry="52" fill="url(#rhinoBody)" />
          {/* Armor Fold Lines */}
          <path
            d="M168 122 C158 152, 160 185, 168 210"
            stroke="#474B45"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M236 122 C245 152, 243 185, 236 210"
            stroke="#474B45"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />

          {/* Front Legs */}
          <rect x="155" y="194" width="30" height="58" rx="12" fill="url(#rhinoBelly)" />
          <rect x="242" y="192" width="30" height="60" rx="12" fill="url(#rhinoBelly)" />
          {/* Toes */}
          <ellipse cx="163" cy="249" rx="5" ry="3.5" fill="#CFC6B4" />
          <ellipse cx="174" cy="250" rx="5" ry="3.5" fill="#CFC6B4" />
          <ellipse cx="251" cy="249" rx="5" ry="3.5" fill="#CFC6B4" />
          <ellipse cx="262" cy="250" rx="5" ry="3.5" fill="#CFC6B4" />

          {/* Tail */}
          <path d="M118 164 Q102 178 106 196" stroke="#575C56" strokeWidth="6" fill="none" strokeLinecap="round" />

          {/* Head & Snout */}
          <ellipse cx="282" cy="158" rx="46" ry="34" fill="url(#rhinoBody)" />
          <ellipse cx="315" cy="168" rx="22" ry="18" fill="#787D76" />

          {/* Single Javan Rhino Horn */}
          <path d="M312 152 Q325 114 333 122 Q335 138 328 154 Z" fill="url(#rhinoHorn)" />

          {/* Friendly Ears */}
          <ellipse cx="256" cy="126" rx="10" ry="17" transform="rotate(-18 256 126)" fill="#6B7069" />
          <ellipse cx="256" cy="127" rx="5" ry="10" transform="rotate(-18 256 127)" fill="#9A8980" />

          {/* Expressive Friendly Eye & Smile */}
          <circle cx="286" cy="150" r="6.5" fill="#FFFFFF" />
          <circle cx="287.5" cy="150" r="4" fill="#251C16" />
          <circle cx="289" cy="148.5" r="1.4" fill="#FFFFFF" />
          <path d="M308 176 Q320 181 329 174" stroke="#3F443E" strokeWidth="2.5" fill="none" strokeLinecap="round" />

          {/* Foreground Tropical Ferns */}
          <path d="M14 295 Q44 235 88 265 Q52 270 30 298 Z" fill="#3C6B35" />
          <path d="M385 298 Q355 240 310 268 Q345 274 370 298 Z" fill="#3C6B35" />
          <circle cx="58" cy="246" r="4" fill="#EAB308" opacity="0.8" />
          <circle cx="342" cy="238" r="3.5" fill="#EAB308" opacity="0.8" />
        </svg>
      </div>
    );
  }

  const srcMap: Record<Exclude<AnimalArtProps['animalId'], 'rhino'>, string> = {
    elephant: GAME_CONFIG.assets.elephant,
    tiger: GAME_CONFIG.assets.tiger,
    hornbill: GAME_CONFIG.assets.hornbill,
    sunbear: GAME_CONFIG.assets.sunbear,
    raka: GAME_CONFIG.assets.raka,
  };

  const fallbackLabel: Record<Exclude<AnimalArtProps['animalId'], 'rhino'>, string> = {
    elephant: '🐘',
    tiger: '🐯',
    hornbill: '🦜',
    sunbear: '🐻',
    raka: '🦧',
  };

  if (imgFailed) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#EAF2E6] to-[#D4E2CD] border border-[#C3D6BA] p-4 text-center ${className}`}
      >
        <span className="text-5xl mb-2" aria-hidden="true">
          {fallbackLabel[animalId]}
        </span>
        <span className="text-sm font-semibold text-[#1B3124]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={srcMap[animalId]}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
