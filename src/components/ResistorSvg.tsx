import { BAND_COLOR_MAP, BandColorId } from '../data/electronics';

export interface ResistorBandVisual {
  key: string;
  shortLabel: string;
  colorId: BandColorId;
}

interface ResistorSvgProps {
  bandCount: 4 | 5;
  bands: ResistorBandVisual[];
  activeBandKey: string | null;
  onSelectBand?: (key: string) => void;
}

export function ResistorSvg({
  bandCount,
  bands,
  activeBandKey,
  onSelectBand,
}: ResistorSvgProps) {
  // Band X positions & widths tailored for 4-band and 5-band axial geometry (inside 680px resistor group shifted +20px)
  const bandPositions =
    bandCount === 4
      ? [
          { x: 205, width: 22, labelX: 105, bendY: 150 },
          { x: 266, width: 22, labelX: 275, bendY: 158 },
          { x: 327, width: 22, labelX: 445, bendY: 158 },
          { x: 446, width: 20, labelX: 615, bendY: 150 },
        ]
      : [
          { x: 196, width: 20, labelX: 76, bendY: 148 },
          { x: 248, width: 20, labelX: 218, bendY: 156 },
          { x: 300, width: 20, labelX: 360, bendY: 162 },
          { x: 352, width: 20, labelX: 502, bendY: 156 },
          { x: 450, width: 20, labelX: 644, bendY: 148 },
        ];

  // Classic carbon film beige for 4-band; precision metal film blue for 5-band
  const isMetalFilm = bandCount === 5;
  const bodyStopTop = isMetalFilm ? '#93C5FD' : '#F3DFC1';
  const bodyStopMid = isMetalFilm ? '#60A5FA' : '#E2C396';
  const bodyStopBot = isMetalFilm ? '#2563EB' : '#B9925B';
  const bodyStroke = isMetalFilm ? '#1D4ED8' : '#967140';

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 720 226"
        className="w-full min-w-[520px] sm:min-w-0 max-w-[720px] mx-auto h-auto select-none"
        role="img"
        aria-label={`Схематичне зображення резистора з ${bandCount} кольоровими смужками`}
      >
        <defs>
          {/* Metallic lead gradient */}
          <linearGradient id="leadMetal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="35%" stopColor="#E2E8F0" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Cylindrical resistor ceramic body gradient */}
          <linearGradient id="resistorBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bodyStopTop} />
            <stop offset="28%" stopColor={bodyStopMid} />
            <stop offset="72%" stopColor={bodyStopMid} />
            <stop offset="100%" stopColor={bodyStopBot} />
          </linearGradient>

          {/* Specular glass/ceramic top sheen */}
          <linearGradient id="bodySheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
          </linearGradient>

          {/* Clip path matching the exact contoured axial resistor body */}
          <clipPath id="resistorBodyClip">
            <path d="M 176 48 C 194 48, 206 58, 232 58 L 448 58 C 474 58, 486 48, 504 48 C 520 48, 530 62, 530 92 C 530 122, 520 136, 504 136 C 486 136, 474 126, 448 126 L 232 126 C 206 126, 194 136, 176 136 C 160 136, 150 122, 150 92 C 150 62, 160 48, 176 48 Z" />
          </clipPath>

          {/* Individual cylindrical shading gradient per band */}
          {bands.map((band) => {
            const def = BAND_COLOR_MAP[band.colorId];
            return (
              <linearGradient
                key={`grad-${band.key}`}
                id={`bandGrad-${band.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={def.highlightHex} />
                <stop offset="32%" stopColor={def.hex} />
                <stop offset="76%" stopColor={def.hex} />
                <stop offset="100%" stopColor={def.shadowHex} />
              </linearGradient>
            );
          })}
        </defs>

        {/* Centered Resistor Assembly (+20px offset in 720px viewBox) */}
        <g transform="translate(20, 0)">
          {/* Subtle baseline reference axis */}
          <line
            x1="20"
            y1="92"
            x2="660"
            y2="92"
            className="stroke-slate-300/60 dark:stroke-slate-700/50"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          {/* Left and right metallic leads */}
          <rect
            x="28"
            y="85"
            width="130"
            height="14"
            rx="4"
            fill="url(#leadMetal)"
          />
          <rect
            x="522"
            y="85"
            width="130"
            height="14"
            rx="4"
            fill="url(#leadMetal)"
          />

          {/* Soft ground shadow below resistor */}
          <ellipse
            cx="340"
            cy="144"
            rx="185"
            ry="7"
            className="fill-slate-900/10 dark:fill-black/45"
          />

          {/* Contoured resistor body */}
          <path
            d="M 176 48 C 194 48, 206 58, 232 58 L 448 58 C 474 58, 486 48, 504 48 C 520 48, 530 62, 530 92 C 530 122, 520 136, 504 136 C 486 136, 474 126, 448 126 L 232 126 C 206 126, 194 136, 176 136 C 160 136, 150 122, 150 92 C 150 62, 160 48, 176 48 Z"
            fill="url(#resistorBodyGrad)"
            stroke={bodyStroke}
            strokeWidth="1.5"
          />

          {/* Color bands clipped neatly to the contoured body */}
          <g clipPath="url(#resistorBodyClip)">
            {bands.map((band, index) => {
              const pos = bandPositions[index];
              if (!pos) return null;
              const isActive = activeBandKey === band.key;
              const def = BAND_COLOR_MAP[band.colorId];

              return (
                <g
                  key={band.key}
                  onClick={() => onSelectBand?.(band.key)}
                  className="cursor-pointer transition-opacity duration-150"
                  role="button"
                  tabIndex={0}
                  aria-label={`${band.shortLabel}: ${def.nameUk}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectBand?.(band.key);
                    }
                  }}
                >
                  <rect
                    x={pos.x}
                    y={44}
                    width={pos.width}
                    height={98}
                    fill={`url(#bandGrad-${band.key})`}
                  />
                  {/* Thin subtle edge definition for very light bands (white/yellow) */}
                  {def.isLight && (
                    <rect
                      x={pos.x}
                      y={44}
                      width={pos.width}
                      height={98}
                      fill="none"
                      stroke="rgba(15, 23, 42, 0.22)"
                      strokeWidth="1"
                    />
                  )}
                  {isActive && (
                    <rect
                      x={pos.x - 1}
                      y={44}
                      width={pos.width + 2}
                      height={98}
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="2.5"
                    />
                  )}
                </g>
              );
            })}
            {/* Cylindrical lighting overlay */}
            <rect
              x="148"
              y="46"
              width="386"
              height="94"
              fill="url(#bodySheen)"
              pointerEvents="none"
            />
          </g>

          {/* Crisp outer body border re-drawn on top for clean finish */}
          <path
            d="M 176 48 C 194 48, 206 58, 232 58 L 448 58 C 474 58, 486 48, 504 48 C 520 48, 530 62, 530 92 C 530 122, 520 136, 504 136 C 486 136, 474 126, 448 126 L 232 126 C 206 126, 194 136, 176 136 C 160 136, 150 122, 150 92 C 150 62, 160 48, 176 48 Z"
            fill="none"
            stroke={bodyStroke}
            strokeOpacity="0.45"
            strokeWidth="1.5"
            pointerEvents="none"
          />
        </g>

        {/* Non-crossing stepped leader lines & evenly spaced single-row band labels */}
        {bands.map((band, index) => {
          const pos = bandPositions[index];
          if (!pos) return null;
          const bandCx = pos.x + pos.width / 2 + 20;
          const { labelX, bendY } = pos;
          const def = BAND_COLOR_MAP[band.colorId];
          const isActive = activeBandKey === band.key;

          return (
            <g
              key={`label-${band.key}`}
              onClick={() => onSelectBand?.(band.key)}
              className="cursor-pointer"
            >
              <polyline
                points={`${bandCx},134 ${bandCx},${bendY} ${labelX},${bendY} ${labelX},174`}
                fill="none"
                className={
                  isActive
                    ? 'stroke-blue-600 dark:stroke-blue-400'
                    : 'stroke-slate-400/90 dark:stroke-slate-600'
                }
                strokeWidth={isActive ? 2 : 1.25}
                strokeLinejoin="round"
              />
              <circle
                cx={labelX}
                cy={175}
                r={isActive ? 3.5 : 2.5}
                className={
                  isActive
                    ? 'fill-blue-600 dark:fill-blue-400'
                    : 'fill-slate-400 dark:fill-slate-600'
                }
              />
              <text
                x={labelX}
                y={196}
                textAnchor="middle"
                className={`text-[11px] font-medium ${
                  isActive
                    ? 'fill-blue-700 dark:fill-blue-300'
                    : 'fill-slate-600 dark:fill-slate-400'
                }`}
              >
                {band.shortLabel}
              </text>
              <text
                x={labelX}
                y={214}
                textAnchor="middle"
                className="text-[11px] font-mono font-medium fill-slate-900 dark:fill-slate-200"
              >
                {def.nameUk}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
