import React from 'react';
import { ForestObjectType } from '../types/game';

interface ForestObjectArtProps {
  type: ForestObjectType;
  opened: boolean;
  className?: string;
}

export const ForestObjectArt: React.FC<ForestObjectArtProps> = ({
  type,
  opened,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 220 180"
      className={`w-full h-full ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="110" cy="158" rx="74" ry="12" fill="#2B4229" opacity="0.22" />

      {type === 'crate' && (
        <g>
          {/* Wooden Crate Base */}
          <rect x="46" y="58" width="128" height="94" rx="10" fill="#8C5832" stroke="#5A361C" strokeWidth="4" />
          <line x1="48" y1="90" x2="172" y2="90" stroke="#5A361C" strokeWidth="3.5" />
          <line x1="48" y1="122" x2="172" y2="122" stroke="#5A361C" strokeWidth="3.5" />
          <line x1="56" y1="64" x2="164" y2="146" stroke="#6E4323" strokeWidth="8" strokeLinecap="round" />
          {/* Moss patches */}
          <ellipse cx="64" cy="60" rx="18" ry="7" fill="#4D7C3E" />
          <ellipse cx="152" cy="148" rx="20" ry="7" fill="#4D7C3E" />
          {/* Lid: closed vs popped open */}
          <rect
            x="40"
            y={opened ? '22' : '44'}
            width="140"
            height="18"
            rx="6"
            transform={opened ? 'rotate(-16 40 44)' : undefined}
            fill="#A66A3E"
            stroke="#5A361C"
            strokeWidth="3.5"
          />
          {!opened && (
            <circle cx="110" cy="105" r="14" fill="#EAB308" stroke="#854D0E" strokeWidth="3" />
          )}
        </g>
      )}

      {type === 'bamboo' && (
        <g>
          {/* Tall Bamboo Clump */}
          <rect x="64" y="24" width="22" height="130" rx="6" fill="#5A9A47" stroke="#366329" strokeWidth="3" />
          <rect x="98" y="18" width="24" height="136" rx="6" fill="#6BB356" stroke="#366329" strokeWidth="3" />
          <rect x="134" y="30" width="22" height="124" rx="6" fill="#4E8A3D" stroke="#366329" strokeWidth="3" />
          {/* Bamboo nodes */}
          <line x1="64" y1="68" x2="86" y2="68" stroke="#C8E6B0" strokeWidth="3" />
          <line x1="64" y1="112" x2="86" y2="112" stroke="#C8E6B0" strokeWidth="3" />
          <line x1="98" y1="62" x2="122" y2="62" stroke="#C8E6B0" strokeWidth="3" />
          <line x1="98" y1="108" x2="122" y2="108" stroke="#C8E6B0" strokeWidth="3" />
          <line x1="134" y1="74" x2="156" y2="74" stroke="#C8E6B0" strokeWidth="3" />
          {/* Leaves */}
          <path d="M52 46 Q74 30 88 52 Q66 56 52 46 Z" fill="#3C6B35" />
          <path d="M168 42 Q144 26 130 48 Q152 52 168 42 Z" fill="#3C6B35" />
          {opened && (
            <ellipse cx="110" cy="94" rx="34" ry="38" fill="#1B3124" opacity="0.2" />
          )}
        </g>
      )}

      {type === 'bush' && (
        <g>
          {/* Dense Jungle Fern Bush */}
          <circle
            cx={opened ? '62' : '76'}
            cy="106"
            r="42"
            fill="#3B7A3B"
            stroke="#245224"
            strokeWidth="3"
          />
          <circle
            cx={opened ? '158' : '144'}
            cy="108"
            r="40"
            fill="#3B7A3B"
            stroke="#245224"
            strokeWidth="3"
          />
          <circle
            cx="110"
            cy={opened ? '74' : '88'}
            r="46"
            fill="#4D9448"
            stroke="#245224"
            strokeWidth="3"
          />
          {/* Wildflowers on bush */}
          <circle cx="80" cy="84" r="5" fill="#FDE047" />
          <circle cx="142" cy="92" r="5" fill="#FDE047" />
          <circle cx="112" cy="116" r="5" fill="#FB923C" />
        </g>
      )}

      {type === 'coconut' && (
        <g>
          {/* Giant Jungle Coconut Shell */}
          {!opened ? (
            <g>
              <circle cx="110" cy="96" r="54" fill="#6F4423" stroke="#452711" strokeWidth="4" />
              <ellipse cx="96" cy="82" rx="18" ry="12" fill="#8C5832" opacity="0.55" />
              <circle cx="98" cy="64" r="5" fill="#3D220E" />
              <circle cx="116" cy="62" r="5" fill="#3D220E" />
              <circle cx="108" cy="76" r="5" fill="#3D220E" />
            </g>
          ) : (
            <g>
              {/* Split Coconut Halves */}
              <path d="M52 96 A44 44 0 0 0 112 146 L94 74 Z" fill="#6F4423" stroke="#452711" strokeWidth="3.5" />
              <path d="M168 96 A44 44 0 0 1 108 146 L126 74 Z" fill="#6F4423" stroke="#452711" strokeWidth="3.5" />
              <ellipse cx="86" cy="108" rx="14" ry="26" transform="rotate(-18 86 108)" fill="#F5F5F0" />
              <ellipse cx="134" cy="108" rx="14" ry="26" transform="rotate(18 134 108)" fill="#F5F5F0" />
            </g>
          )}
        </g>
      )}

      {type === 'log' && (
        <g>
          {/* Hollow Mossy Log */}
          <rect x="34" y="76" width="152" height="72" rx="34" fill="#704B2D" stroke="#472E1A" strokeWidth="4" />
          <ellipse cx="164" cy="112" rx="22" ry="34" fill="#9A6C45" stroke="#472E1A" strokeWidth="3.5" />
          <ellipse cx="164" cy="112" rx="13" ry="21" fill="#2A1C11" />
          {/* Moss on top */}
          <path d="M54 78 Q88 64 128 78 Q94 90 54 78 Z" fill="#4E8A3D" />
          <path d="M36 144 Q48 124 64 144 Z" fill="#3C6B35" />
          {opened && (
            <path d="M72 74 L126 74 L112 42 L84 42 Z" fill="#FDE047" opacity="0.35" />
          )}
        </g>
      )}
    </svg>
  );
};
