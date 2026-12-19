export type LedColorId = 'red' | 'yellow' | 'green' | 'blue' | 'white';

export interface VoltagePreset {
  label: string;
  value: number;
}

export interface LedPreset {
  id: LedColorId;
  nameUk: string;
  typicalVoltage: number;
  swatchHex: string;
  glowHex: string;
  isLight?: boolean;
}

export const VOLTAGE_PRESETS: VoltagePreset[] = [
  { label: '3.3V', value: 3.3 },
  { label: '5V (Arduino)', value: 5 },
  { label: '9V', value: 9 },
  { label: '12V', value: 12 },
];

export const LED_PRESETS: LedPreset[] = [
  {
    id: 'red',
    nameUk: 'Червоний',
    typicalVoltage: 2.0,
    swatchHex: '#EF4444',
    glowHex: '#F87171',
  },
  {
    id: 'yellow',
    nameUk: 'Жовтий',
    typicalVoltage: 2.1,
    swatchHex: '#EAB308',
    glowHex: '#FACC15',
  },
  {
    id: 'green',
    nameUk: 'Зелений',
    typicalVoltage: 2.2,
    swatchHex: '#22C55E',
    glowHex: '#4ADE80',
  },
  {
    id: 'blue',
    nameUk: 'Синій',
    typicalVoltage: 3.2,
    swatchHex: '#3B82F6',
    glowHex: '#60A5FA',
  },
  {
    id: 'white',
    nameUk: 'Білий',
    typicalVoltage: 3.2,
    swatchHex: '#F8FAFC',
    glowHex: '#E2E8F0',
    isLight: true,
  },
];

// Standard E24 decade series (5% tolerance standard values)
const E24_BASE = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9,
  4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

const E24_VALUES: number[] = (() => {
  const list: number[] = [];
  for (let exp = -1; exp <= 7; exp++) {
    const mult = Math.pow(10, exp);
    for (const base of E24_BASE) {
      list.push(Number((base * mult).toPrecision(3)));
    }
  }
  return list;
})();

/**
 * Finds the nearest standard E24 resistor value that is >= required resistance
 * for safe current limiting.
 */
export function findNearestUpperE24(ohms: number): number {
  if (!Number.isFinite(ohms) || ohms <= 0) return 1;
  const epsilon = ohms * 1e-9;
  for (const val of E24_VALUES) {
    if (val + epsilon >= ohms) {
      return val;
    }
  }
  return E24_VALUES[E24_VALUES.length - 1];
}

export interface FormattedResistance {
  value: string;
  unit: string;
  full: string;
}

export function cleanNumberString(val: number, maxDecimals = 2): string {
  if (!Number.isFinite(val)) return '0';
  const rounded = Number(val.toFixed(maxDecimals));
  return rounded.toString();
}

export function formatResistance(ohms: number): FormattedResistance {
  if (!Number.isFinite(ohms) || ohms < 0) {
    return { value: '0', unit: 'Ом', full: '0 Ом' };
  }
  if (ohms >= 1_000_000_000) {
    const v = cleanNumberString(ohms / 1_000_000_000, 2);
    return { value: v, unit: 'ГОм', full: `${v} ГОм` };
  }
  if (ohms >= 1_000_000) {
    const v = cleanNumberString(ohms / 1_000_000, 2);
    return { value: v, unit: 'МОм', full: `${v} МОм` };
  }
  if (ohms >= 1_000) {
    const v = cleanNumberString(ohms / 1_000, 2);
    return { value: v, unit: 'кОм', full: `${v} кОм` };
  }
  const v = cleanNumberString(ohms, ohms < 10 ? 2 : 1);
  return { value: v, unit: 'Ом', full: `${v} Ом` };
}

export type BandColorId =
  | 'black'
  | 'brown'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'violet'
  | 'grey'
  | 'white'
  | 'gold'
  | 'silver';

export interface BandColorDef {
  id: BandColorId;
  nameUk: string;
  hex: string;
  highlightHex: string;
  shadowHex: string;
  digit?: number;
  multiplier?: number;
  multiplierLabel?: string;
  tolerance?: number;
  toleranceLabel?: string;
  isLight?: boolean;
}

export const BAND_COLORS: BandColorDef[] = [
  {
    id: 'black',
    nameUk: 'Чорний',
    hex: '#1C1917',
    highlightHex: '#44403C',
    shadowHex: '#09090B',
    digit: 0,
    multiplier: 1,
    multiplierLabel: '×1 Ом',
  },
  {
    id: 'brown',
    nameUk: 'Коричневий',
    hex: '#8B4513',
    highlightHex: '#B4622A',
    shadowHex: '#5A2B0A',
    digit: 1,
    multiplier: 10,
    multiplierLabel: '×10 Ом',
    tolerance: 1,
    toleranceLabel: '±1%',
  },
  {
    id: 'red',
    nameUk: 'Червоний',
    hex: '#DC2626',
    highlightHex: '#F87171',
    shadowHex: '#991B1B',
    digit: 2,
    multiplier: 100,
    multiplierLabel: '×100 Ом',
    tolerance: 2,
    toleranceLabel: '±2%',
  },
  {
    id: 'orange',
    nameUk: 'Помаранчевий',
    hex: '#F97316',
    highlightHex: '#FDBA74',
    shadowHex: '#C2410C',
    digit: 3,
    multiplier: 1_000,
    multiplierLabel: '×1 кОм',
  },
  {
    id: 'yellow',
    nameUk: 'Жовтий',
    hex: '#FACC15',
    highlightHex: '#FEF08A',
    shadowHex: '#CA8A04',
    digit: 4,
    multiplier: 10_000,
    multiplierLabel: '×10 кОм',
    isLight: true,
  },
  {
    id: 'green',
    nameUk: 'Зелений',
    hex: '#16A34A',
    highlightHex: '#4ADE80',
    shadowHex: '#15803D',
    digit: 5,
    multiplier: 100_000,
    multiplierLabel: '×100 кОм',
    tolerance: 0.5,
    toleranceLabel: '±0.5%',
  },
  {
    id: 'blue',
    nameUk: 'Синій',
    hex: '#2563EB',
    highlightHex: '#60A5FA',
    shadowHex: '#1D4ED8',
    digit: 6,
    multiplier: 1_000_000,
    multiplierLabel: '×1 МОм',
    tolerance: 0.25,
    toleranceLabel: '±0.25%',
  },
  {
    id: 'violet',
    nameUk: 'Фіолетовий',
    hex: '#7C3AED',
    highlightHex: '#A78BFA',
    shadowHex: '#5B21B6',
    digit: 7,
    multiplier: 10_000_000,
    multiplierLabel: '×10 МОм',
    tolerance: 0.1,
    toleranceLabel: '±0.1%',
  },
  {
    id: 'grey',
    nameUk: 'Сірий',
    hex: '#64748B',
    highlightHex: '#94A3B8',
    shadowHex: '#475569',
    digit: 8,
    multiplier: 100_000_000,
    multiplierLabel: '×100 МОм',
    tolerance: 0.05,
    toleranceLabel: '±0.05%',
  },
  {
    id: 'white',
    nameUk: 'Білий',
    hex: '#F8FAFC',
    highlightHex: '#FFFFFF',
    shadowHex: '#CBD5E1',
    digit: 9,
    multiplier: 1_000_000_000,
    multiplierLabel: '×1 ГОм',
    isLight: true,
  },
  {
    id: 'gold',
    nameUk: 'Золотий',
    hex: '#D4AF37',
    highlightHex: '#F3DF8B',
    shadowHex: '#9A7611',
    multiplier: 0.1,
    multiplierLabel: '×0.1 Ом',
    tolerance: 5,
    toleranceLabel: '±5%',
    isLight: true,
  },
  {
    id: 'silver',
    nameUk: 'Срібний',
    hex: '#B4BCC6',
    highlightHex: '#E5E9EF',
    shadowHex: '#7D8794',
    multiplier: 0.01,
    multiplierLabel: '×0.01 Ом',
    tolerance: 10,
    toleranceLabel: '±10%',
    isLight: true,
  },
];

export const BAND_COLOR_MAP: Record<BandColorId, BandColorDef> =
  BAND_COLORS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<BandColorId, BandColorDef>,
  );

export const FIRST_DIGIT_COLORS = BAND_COLORS.filter(
  (c) => c.digit !== undefined && c.digit >= 1,
);
export const DIGIT_COLORS = BAND_COLORS.filter((c) => c.digit !== undefined);
export const MULTIPLIER_COLORS = BAND_COLORS.filter(
  (c) => c.multiplier !== undefined,
);
export const TOLERANCE_COLORS = BAND_COLORS.filter(
  (c) => c.tolerance !== undefined,
);

export interface ResistorBandSelection {
  bandCount: 4 | 5;
  digit1: BandColorId;
  digit2: BandColorId;
  digit3: BandColorId;
  multiplier: BandColorId;
  tolerance: BandColorId;
}

const DIGIT_TO_COLOR: BandColorId[] = [
  'black',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'violet',
  'grey',
  'white',
];

const EXP_TO_MULTIPLIER_COLOR: Record<number, BandColorId> = {
  [-2]: 'silver',
  [-1]: 'gold',
  0: 'black',
  1: 'brown',
  2: 'red',
  3: 'orange',
  4: 'yellow',
  5: 'green',
  6: 'blue',
  7: 'violet',
  8: 'grey',
  9: 'white',
};

/**
 * Converts a resistance in Ohms to a valid 4-band or 5-band color selection.
 */
export function resistanceToBands(
  ohms: number,
  bandCount: 4 | 5 = 4,
): ResistorBandSelection {
  const safeOhms = Math.max(0.1, Math.min(ohms, 999_000_000_000));
  const sigCount = bandCount === 4 ? 2 : 3;

  // Determine exponent so mantissa is in [10^(sigCount-1), 10^sigCount)
  const rawExp = Math.floor(Math.log10(safeOhms)) - (sigCount - 1);
  let exp = Math.max(-2, Math.min(9, rawExp));
  let mantissa = Math.round(safeOhms / Math.pow(10, exp));

  const maxMantissa = Math.pow(10, sigCount) - 1;
  const minMantissa = Math.pow(10, sigCount - 1);

  if (mantissa > maxMantissa && exp < 9) {
    mantissa = Math.round(mantissa / 10);
    exp += 1;
  } else if (mantissa < minMantissa && exp > -2) {
    mantissa = Math.round(mantissa * 10);
    exp -= 1;
  }

  mantissa = Math.max(minMantissa, Math.min(maxMantissa, mantissa));
  const digits = mantissa.toString().padStart(sigCount, '0').split('').map(Number);

  return {
    bandCount,
    digit1: DIGIT_TO_COLOR[digits[0]] ?? 'brown',
    digit2: DIGIT_TO_COLOR[digits[1]] ?? 'black',
    digit3: bandCount === 5 ? (DIGIT_TO_COLOR[digits[2]] ?? 'black') : 'black',
    multiplier: EXP_TO_MULTIPLIER_COLOR[exp] ?? 'black',
    tolerance: bandCount === 4 ? 'gold' : 'brown',
  };
}

export function decodeBands(selection: ResistorBandSelection): {
  ohms: number;
  mantissa: number;
  multiplier: number;
  tolerance: number;
  toleranceLabel: string;
  minOhms: number;
  maxOhms: number;
} {
  const d1 = BAND_COLOR_MAP[selection.digit1].digit ?? 1;
  const d2 = BAND_COLOR_MAP[selection.digit2].digit ?? 0;
  const d3 = BAND_COLOR_MAP[selection.digit3].digit ?? 0;
  const mult = BAND_COLOR_MAP[selection.multiplier].multiplier ?? 1;
  const tol = BAND_COLOR_MAP[selection.tolerance].tolerance ?? 5;
  const tolLabel = BAND_COLOR_MAP[selection.tolerance].toleranceLabel ?? '±5%';

  const mantissa =
    selection.bandCount === 4 ? d1 * 10 + d2 : d1 * 100 + d2 * 10 + d3;
  const ohms = mantissa * mult;
  const delta = ohms * (tol / 100);

  return {
    ohms,
    mantissa,
    multiplier: mult,
    tolerance: tol,
    toleranceLabel: tolLabel,
    minOhms: Math.max(0, ohms - delta),
    maxOhms: ohms + delta,
  };
}

export const POPULAR_RESISTOR_PRESETS: Array<{ label: string; ohms: number }> = [
  { label: '220 Ом', ohms: 220 },
  { label: '330 Ом', ohms: 330 },
  { label: '470 Ом', ohms: 470 },
  { label: '1 кОм', ohms: 1_000 },
  { label: '4.7 кОм', ohms: 4_700 },
  { label: '10 кОм', ohms: 10_000 },
  { label: '100 кОм', ohms: 100_000 },
];
