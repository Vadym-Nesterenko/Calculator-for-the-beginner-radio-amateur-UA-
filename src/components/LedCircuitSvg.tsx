import { cleanNumberString, formatResistance, LedPreset } from '../data/electronics';

interface LedCircuitSvgProps {
  supplyVoltage: number;
  ledVoltage: number;
  ledPreset: LedPreset;
  e24Resistance: number | null;
  actualCurrentMa: number | null;
  isValid: boolean;
}

export function LedCircuitSvg({
  supplyVoltage,
  ledVoltage,
  ledPreset,
  e24Resistance,
  actualCurrentMa,
  isValid,
}: LedCircuitSvgProps) {
  const resistorLabel =
    isValid && e24Resistance !== null
      ? formatResistance(e24Resistance).full
      : '—';
  const currentLabel =
    isValid && actualCurrentMa !== null
      ? `${cleanNumberString(actualCurrentMa, 1)} мА`
      : '0 мА';

  const ledFill = isValid ? ledPreset.swatchHex : '#94A3B8';
  const ledGlow = isValid ? ledPreset.glowHex : 'transparent';

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 540 160"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Схема послідовного підключення резистора та світлодіода"
      >
        <defs>
          <radialGradient id="ledHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={ledGlow} stopOpacity="0.45" />
            <stop offset="100%" stopColor={ledGlow} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Main closed schematic loop */}
        <path
          d="M 64 46 L 172 46 M 260 46 L 366 46 M 414 46 L 474 46 L 474 122 L 64 122 L 64 96"
          fill="none"
          className="stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Voltage source symbol (DC Battery / Supply) on the left */}
        <line
          x1="44"
          y1="64"
          x2="84"
          y2="64"
          className="stroke-slate-800 dark:stroke-slate-200"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="54"
          y1="78"
          x2="74"
          y2="78"
          className="stroke-slate-800 dark:stroke-slate-200"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="64"
          y1="46"
          x2="64"
          y2="64"
          className="stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="2"
        />
        <line
          x1="64"
          y1="78"
          x2="64"
          y2="96"
          className="stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="2"
        />
        <text
          x="36"
          y="58"
          className="fill-blue-600 dark:fill-blue-400 text-[13px] font-mono font-bold"
        >
          +
        </text>
        <text
          x="36"
          y="92"
          className="fill-slate-500 dark:fill-slate-400 text-[13px] font-mono font-bold"
        >
          −
        </text>
        <text
          x="64"
          y="146"
          textAnchor="middle"
          className="fill-slate-700 dark:fill-slate-300 text-[12px] font-mono font-medium"
        >
          U = {cleanNumberString(supplyVoltage, 1)} В
        </text>

        {/* Current direction arrow on top wire */}
        <polygon
          points="134,41 144,46 134,51"
          className={
            isValid
              ? 'fill-blue-600 dark:fill-blue-400'
              : 'fill-slate-400 dark:fill-slate-600'
          }
        />
        <text
          x="130"
          y="31"
          textAnchor="middle"
          className={
            isValid
              ? 'fill-blue-600 dark:fill-blue-400 text-[11px] font-mono font-semibold'
              : 'fill-slate-500 dark:fill-slate-500 text-[11px] font-mono'
          }
        >
          I ≈ {currentLabel}
        </text>

        {/* IEC Rectangular Resistor Symbol */}
        <rect
          x="172"
          y="33"
          width="88"
          height="26"
          rx="3"
          className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
          strokeWidth="2"
        />
        <text
          x="216"
          y="23"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
        >
          Резистор (E24)
        </text>
        <text
          x="216"
          y="50"
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-100 text-[12px] font-mono font-semibold"
        >
          {resistorLabel}
        </text>

        {/* LED Soft Halo when active */}
        {isValid && (
          <circle cx="390" cy="46" r="34" fill="url(#ledHalo)" />
        )}

        {/* LED Diode Symbol */}
        <polygon
          points="366,30 366,62 406,46"
          fill={ledFill}
          className="stroke-slate-800 dark:stroke-slate-200"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line
          x1="406"
          y1="30"
          x2="406"
          y2="62"
          className="stroke-slate-800 dark:stroke-slate-200"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Emission arrows (active when valid) */}
        <g
          className={
            isValid
              ? 'stroke-amber-500 dark:stroke-amber-400'
              : 'stroke-slate-300 dark:stroke-slate-700'
          }
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <line x1="392" y1="24" x2="404" y2="12" />
          <polyline points="398,12 404,12 404,18" fill="none" />
          <line x1="406" y1="28" x2="418" y2="16" />
          <polyline points="412,16 418,16 418,22" fill="none" />
        </g>

        <text
          x="390"
          y="85"
          textAnchor="middle"
          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-mono font-medium"
        >
          LED ({cleanNumberString(ledVoltage, 1)} В)
        </text>

        {/* Ground node indicator at bottom right */}
        <text
          x="270"
          y="146"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
        >
          GND (0 В)
        </text>
      </svg>
    </div>
  );
}
