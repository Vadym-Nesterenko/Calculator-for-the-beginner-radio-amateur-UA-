import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  BAND_COLOR_MAP,
  BandColorDef,
  BandColorId,
  decodeBands,
  DIGIT_COLORS,
  FIRST_DIGIT_COLORS,
  formatResistance,
  MULTIPLIER_COLORS,
  POPULAR_RESISTOR_PRESETS,
  resistanceToBands,
  ResistorBandSelection,
  TOLERANCE_COLORS,
} from '../data/electronics';
import { ResistorBandVisual, ResistorSvg } from './ResistorSvg';

interface ColorCodeCalculatorProps {
  selection: ResistorBandSelection;
  onChangeSelection: (next: ResistorBandSelection) => void;
}

interface BandColumnConfig {
  key: keyof Omit<ResistorBandSelection, 'bandCount'>;
  title: string;
  shortLabel: string;
  options: BandColorDef[];
  valueFormatter: (color: BandColorDef) => string;
}

interface BandColorDropdownProps {
  column: BandColumnConfig;
  selectedColorId: BandColorId;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (colorId: BandColorId) => void;
}

function BandColorDropdown({
  column,
  selectedColorId,
  isOpen,
  onToggle,
  onSelect,
}: BandColorDropdownProps) {
  const currentDef = BAND_COLOR_MAP[selectedColorId];

  return (
    <div className="relative">
      <label
        id={`label-${column.key}`}
        className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 truncate"
      >
        {column.title}
      </label>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={`label-${column.key}`}
        onClick={onToggle}
        className={`w-full min-h-[44px] px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isOpen
            ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-600/20 bg-white dark:bg-slate-900'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 hover:border-slate-400 dark:hover:border-slate-600'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-4 h-4 rounded-sm shrink-0 ${
              currentDef.isLight
                ? 'border border-slate-300 dark:border-slate-500'
                : 'border border-black/15'
            }`}
            style={{ backgroundColor: currentDef.hex }}
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
            {currentDef.nameUk}
          </span>
        </span>

        <span className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {column.valueFormatter(currentDef)}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-labelledby={`label-${column.key}`}
          className="absolute z-30 left-0 right-0 mt-1.5 max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161F30] shadow-lg p-1.5 space-y-0.5"
        >
          {column.options.map((color) => {
            const isSelected = selectedColorId === color.id;
            return (
              <li key={color.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => onSelect(color.id)}
                  className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 text-left transition-colors duration-100 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-900 dark:text-blue-100 font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-4 h-4 rounded-sm shrink-0 flex items-center justify-center ${
                        color.isLight
                          ? 'border border-slate-300 dark:border-slate-500'
                          : 'border border-black/15'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    >
                      {isSelected && (
                        <Check
                          className={`w-3 h-3 ${
                            color.isLight ? 'text-slate-900' : 'text-white'
                          }`}
                          strokeWidth={3}
                        />
                      )}
                    </span>
                    <span className="text-xs sm:text-sm truncate">
                      {color.nameUk}
                    </span>
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {column.valueFormatter(color)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ColorCodeCalculator({
  selection,
  onChangeSelection,
}: ColorCodeCalculatorProps) {
  const [openBandKey, setOpenBandKey] = useState<string | null>(null);
  const dropdownsContainerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openBandKey) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownsContainerRef.current &&
        !dropdownsContainerRef.current.contains(event.target as Node)
      ) {
        setOpenBandKey(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenBandKey(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openBandKey]);

  const decoded = useMemo(() => decodeBands(selection), [selection]);
  const formattedMain = formatResistance(decoded.ohms);
  const formattedMin = formatResistance(decoded.minOhms);
  const formattedMax = formatResistance(decoded.maxOhms);

  const handleBandCountChange = (count: 4 | 5) => {
    if (count === selection.bandCount) return;
    const converted = resistanceToBands(decoded.ohms, count);
    onChangeSelection(converted);
    setOpenBandKey(null);
  };

  const handlePresetClick = (ohms: number) => {
    onChangeSelection(resistanceToBands(ohms, selection.bandCount));
    setOpenBandKey(null);
  };

  const handleBandColorChange = (
    key: keyof Omit<ResistorBandSelection, 'bandCount'>,
    colorId: BandColorId,
  ) => {
    onChangeSelection({
      ...selection,
      [key]: colorId,
    });
    setOpenBandKey(null);
  };

  const bandColumns: BandColumnConfig[] = useMemo(() => {
    const base: BandColumnConfig[] = [
      {
        key: 'digit1',
        title: '1-ша смужка (цифра)',
        shortLabel: '1-ша цифра',
        options: FIRST_DIGIT_COLORS,
        valueFormatter: (c) => String(c.digit ?? ''),
      },
      {
        key: 'digit2',
        title: '2-га смужка (цифра)',
        shortLabel: '2-га цифра',
        options: DIGIT_COLORS,
        valueFormatter: (c) => String(c.digit ?? ''),
      },
    ];

    if (selection.bandCount === 5) {
      base.push({
        key: 'digit3',
        title: '3-тя смужка (цифра)',
        shortLabel: '3-тя цифра',
        options: DIGIT_COLORS,
        valueFormatter: (c) => String(c.digit ?? ''),
      });
    }

    base.push(
      {
        key: 'multiplier',
        title: selection.bandCount === 4 ? '3-тя · Множник' : '4-та · Множник',
        shortLabel: 'Множник',
        options: MULTIPLIER_COLORS,
        valueFormatter: (c) => c.multiplierLabel ?? '',
      },
      {
        key: 'tolerance',
        title: selection.bandCount === 4 ? '4-та · Допуск' : '5-та · Допуск',
        shortLabel: 'Допуск',
        options: TOLERANCE_COLORS,
        valueFormatter: (c) => c.toleranceLabel ?? '',
      },
    );

    return base;
  }, [selection.bandCount]);

  const svgBands: ResistorBandVisual[] = bandColumns.map((col) => ({
    key: col.key,
    shortLabel: col.shortLabel,
    colorId: selection[col.key],
  }));

  const multiplierText =
    BAND_COLOR_MAP[selection.multiplier].multiplierLabel ?? '×1 Ом';

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Band Type Switcher & Popular Presets */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Тип маркування:
          </span>
          <div
            className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            role="radiogroup"
            aria-label="Кількість смужок на резисторі"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selection.bandCount === 4}
              onClick={() => handleBandCountChange(4)}
              className={`min-h-[38px] px-4 py-1.5 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                selection.bandCount === 4
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              4 смужки
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={selection.bandCount === 5}
              onClick={() => handleBandCountChange(5)}
              className={`min-h-[38px] px-4 py-1.5 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                selection.bandCount === 5
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              5 смужок
            </button>
          </div>
        </div>

        {/* Quick Popular Values */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
            Популярні:
          </span>
          {POPULAR_RESISTOR_PRESETS.map((preset) => {
            const isMatch =
              Math.abs(decoded.ohms - preset.ohms) / preset.ohms < 0.001;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetClick(preset.ohms)}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-mono font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  isMatch
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focal Anchor: Interactive SVG Resistor + Compact Dropdowns + Large Result Block */}
      <section
        ref={dropdownsContainerRef}
        aria-labelledby="resistor-visual-heading"
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl"
      >
        <h2 id="resistor-visual-heading" className="sr-only">
          Візуалізація резистора та розшифрований номінал
        </h2>

        {/* SVG Stage */}
        <div className="px-4 sm:px-8 pt-6 pb-4 bg-slate-50/60 dark:bg-[#0D1320] rounded-t-xl">
          <ResistorSvg
            bandCount={selection.bandCount}
            bands={svgBands}
            activeBandKey={openBandKey}
            onSelectBand={(key) =>
              setOpenBandKey((prev) => (prev === key ? null : key))
            }
          />
        </div>

        {/* Compact Color Dropdown Selectors Row */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-5 sm:px-8 py-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Вибір кольорів смужок
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Оберіть зі списку або натисніть смужку на малюнку
            </span>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-3.5 ${
              selection.bandCount === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
            }`}
          >
            {bandColumns.map((column) => (
              <BandColorDropdown
                key={column.key}
                column={column}
                selectedColorId={selection[column.key]}
                isOpen={openBandKey === column.key}
                onToggle={() =>
                  setOpenBandKey((prev) =>
                    prev === column.key ? null : column.key,
                  )
                }
                onSelect={(colorId) =>
                  handleBandColorChange(column.key, colorId)
                }
              />
            ))}
          </div>
        </div>

        {/* Large Decoded Result Block directly below */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-5 sm:px-8 py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/40 dark:bg-[#0F1624] rounded-b-xl">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Розшифрований опір резистора
            </p>
            <div className="mt-2 flex items-baseline flex-wrap gap-x-3 gap-y-1">
              <span className="text-4xl sm:text-5xl font-mono font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                {formattedMain.value}
              </span>
              <span className="text-2xl sm:text-3xl font-mono font-semibold text-blue-600 dark:text-blue-400">
                {formattedMain.unit}
              </span>
              <span className="text-2xl sm:text-3xl font-mono font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {decoded.toleranceLabel}
              </span>
            </div>
          </div>

          <div className="md:text-right space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <div className="font-mono tabular-nums text-xs sm:text-sm">
              <span className="text-slate-400 dark:text-slate-500">Формула: </span>
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                {decoded.mantissa} {multiplierText} = {formattedMain.full}
              </span>
            </div>
            <div className="font-mono tabular-nums text-xs sm:text-sm">
              <span className="text-slate-400 dark:text-slate-500">Діапазон: </span>
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                {formattedMin.full} — {formattedMax.full}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
