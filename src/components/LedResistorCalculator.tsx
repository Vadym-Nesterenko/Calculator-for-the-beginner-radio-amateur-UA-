import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  OctagonAlert,
} from 'lucide-react';
import {
  cleanNumberString,
  findNearestUpperE24,
  formatResistance,
  LED_PRESETS,
  LedColorId,
  VOLTAGE_PRESETS,
} from '../data/electronics';
import { LedCircuitSvg } from './LedCircuitSvg';

interface LedResistorCalculatorProps {
  onInspectResistorColorCode: (ohms: number) => void;
}

export function LedResistorCalculator({
  onInspectResistorColorCode,
}: LedResistorCalculatorProps) {
  const [supplyInput, setSupplyInput] = useState<string>('5');
  const [selectedLedId, setSelectedLedId] = useState<LedColorId>('red');
  const [ledVoltageInput, setLedVoltageInput] = useState<string>('2.0');
  const [currentInput, setCurrentInput] = useState<string>('15');

  const supplyVoltage = parseFloat(supplyInput.replace(',', '.'));
  const ledVoltage = parseFloat(ledVoltageInput.replace(',', '.'));
  const currentMa = parseFloat(currentInput.replace(',', '.'));

  const activeLedPreset =
    LED_PRESETS.find((item) => item.id === selectedLedId) ?? LED_PRESETS[0];

  const handleSelectLed = (id: LedColorId, typicalVoltage: number) => {
    setSelectedLedId(id);
    setLedVoltageInput(typicalVoltage.toFixed(1));
  };

  const handleSliderChange = (value: number) => {
    setCurrentInput(String(value));
  };

  const calculation = useMemo(() => {
    if (
      !Number.isFinite(supplyVoltage) ||
      !Number.isFinite(ledVoltage) ||
      !Number.isFinite(currentMa)
    ) {
      return {
        status: 'invalid_input' as const,
        message: 'Введіть коректні числові значення для напруги та струму.',
      };
    }

    if (supplyVoltage <= 0) {
      return {
        status: 'invalid_input' as const,
        message: 'Напруга живлення повинна бути більшою за 0 В.',
      };
    }

    if (ledVoltage < 0) {
      return {
        status: 'invalid_input' as const,
        message: 'Падіння напруги на світлодіоді не може бути від’ємним.',
      };
    }

    if (currentMa <= 0) {
      return {
        status: 'invalid_input' as const,
        message: 'Бажаний струм світлодіода повинен бути більшим за 0 мА.',
      };
    }

    if (supplyVoltage <= ledVoltage) {
      return {
        status: 'voltage_too_low' as const,
        message: `Напруга живлення (${cleanNumberString(supplyVoltage, 2)} В) менша або дорівнює напрузі світлодіода (${cleanNumberString(ledVoltage, 2)} В). За таких умов світлодіод не засвітиться — збільште напругу живлення.`,
      };
    }

    const voltageDrop = supplyVoltage - ledVoltage;
    const currentAmps = currentMa / 1000;
    const exactOhms = voltageDrop / currentAmps;
    const e24Ohms = findNearestUpperE24(exactOhms);
    const actualCurrentMa = (voltageDrop / e24Ohms) * 1000;
    const exactPowerMw = voltageDrop * currentMa;
    const actualPowerMw = voltageDrop * actualCurrentMa;

    return {
      status: 'valid' as const,
      voltageDrop,
      exactOhms,
      e24Ohms,
      actualCurrentMa,
      exactPowerMw,
      actualPowerMw,
    };
  }, [supplyVoltage, ledVoltage, currentMa]);

  const sliderCurrentValue = Number.isFinite(currentMa)
    ? Math.min(30, Math.max(1, Math.round(currentMa)))
    : 15;

  const isValid = calculation.status === 'valid';

  // Power safety evaluation against standard 0.25W (250 mW) resistor
  const powerGuidance = useMemo(() => {
    if (!isValid) return null;
    const pMw = calculation.exactPowerMw;
    const pctOfQuarterWatt = Math.min(100, (pMw / 250) * 100);

    if (pMw <= 125) {
      return {
        level: 'safe' as const,
        pctOfQuarterWatt,
        title: 'Звичайного резистора на 0.25 Вт цілком вистачить',
        detail: `Розсіювана потужність становить лише ${cleanNumberString((pMw / 250) * 100, 1)}% від номіналу 250 мВт — є комфортний запас по нагріву.`,
      };
    }

    if (pMw <= 250) {
      return {
        level: 'caution' as const,
        pctOfQuarterWatt,
        title: 'Резистора 0.25 Вт вистачить, але краще взяти 0.5 Вт',
        detail: `Потужність перевищує половину ліміту 250 мВт (${cleanNumberString((pMw / 250) * 100, 0)}%), тому корпус 0.25 Вт помітно грітиметься.`,
      };
    }

    const recommendedWatt =
      pMw <= 400 ? '0.5 Вт' : pMw <= 800 ? '1 Вт' : pMw <= 1600 ? '2 Вт' : '5 Вт';

    return {
      level: 'danger' as const,
      pctOfQuarterWatt: 100,
      title: `Резистора 0.25 Вт недостатньо — потрібен мінімум на ${recommendedWatt}`,
      detail: `Перевищено максимальну потужність 250 мВт. Використання резистора 0.25 Вт призведе до перегріву або виходу з ладу.`,
    };
  }, [isValid, calculation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Panel: Input Controls */}
      <section
        aria-labelledby="led-inputs-heading"
        className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2
            id="led-inputs-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Вхідні параметри кола
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Задайте джерело живлення, тип світлодіода та робочий струм.
          </p>
        </div>

        {/* 1. Supply Voltage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="supply-voltage"
              className="text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Напруга живлення (U<sub className="text-[11px]">жив</sub>)
            </label>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Вольти (В)
            </span>
          </div>

          <div className="relative">
            <input
              id="supply-voltage"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              max="250"
              value={supplyInput}
              onChange={(e) => setSupplyInput(e.target.value)}
              className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 pl-3.5 pr-12 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20 transition-colors"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-medium text-slate-500 dark:text-slate-400">
              В
            </span>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2"
            role="group"
            aria-label="Швидкі пресети напруги живлення"
          >
            {VOLTAGE_PRESETS.map((preset) => {
              const isActive =
                Number.isFinite(supplyVoltage) &&
                Math.abs(supplyVoltage - preset.value) < 0.001;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSupplyInput(String(preset.value))}
                  className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-mono font-medium border transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                      : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. LED Color & Forward Voltage */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Колір світлодіода
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Типове падіння U<sub className="text-[10px]">led</sub>
            </span>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2"
            role="radiogroup"
            aria-label="Колір світлодіода"
          >
            {LED_PRESETS.map((led) => {
              const isSelected = selectedLedId === led.id;
              return (
                <button
                  key={led.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectLed(led.id, led.typicalVoltage)}
                  className={`flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/10 text-slate-900 dark:text-slate-50'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                      led.isLight
                        ? 'border border-slate-300 dark:border-slate-500'
                        : 'border border-black/15'
                    }`}
                    style={{ backgroundColor: led.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold leading-tight truncate">
                      {led.nameUk}
                    </span>
                    <span className="block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                      ~{led.typicalVoltage.toFixed(1)} В
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-1">
            <label
              htmlFor="led-voltage"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Падіння напруги на LED (U<sub className="text-[10px]">led</sub>) — можна змінити вручну
            </label>
            <div className="relative">
              <input
                id="led-voltage"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                max="50"
                value={ledVoltageInput}
                onChange={(e) => setLedVoltageInput(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 pl-3.5 pr-12 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20 transition-colors"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-medium text-slate-500 dark:text-slate-400">
                В
              </span>
            </div>
          </div>
        </div>

        {/* 3. Target Current (mA) */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="led-current"
              className="text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Бажаний струм (I)
            </label>
            <div className="relative w-28">
              <input
                id="led-current"
                type="number"
                inputMode="decimal"
                step="1"
                min="1"
                max="100"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 pl-3 pr-10 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20 transition-colors"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500 dark:text-slate-400">
                мА
              </span>
            </div>
          </div>

          <div className="pt-1">
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={sliderCurrentValue}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              aria-label="Повзунок бажаного струму у міліамперах"
              className="w-full eng-slider"
              style={{
                background: `linear-gradient(to right, #2563eb 0%, #2563eb ${((sliderCurrentValue - 1) / 29) * 100}%, rgba(148,163,184,0.35) ${((sliderCurrentValue - 1) / 29) * 100}%, rgba(148,163,184,0.35) 100%)`,
                height: '6px',
                borderRadius: '9999px',
              }}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-2">
              <span>1 мА</span>
              <span>10 мА</span>
              <span>15 мА</span>
              <span>20 мА</span>
              <span>30 мА</span>
            </div>
          </div>
        </div>
      </section>

      {/* Right Panel: Results & Schematic */}
      <section
        aria-labelledby="led-results-heading"
        className="lg:col-span-7 space-y-5"
      >
        <h2 id="led-results-heading" className="sr-only">
          Результати розрахунку резистора
        </h2>

        {/* Validation Warning when supply <= LED voltage or invalid inputs */}
        {!isValid ? (
          <div
            role="alert"
            className="bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800/80 rounded-xl p-6"
          >
            <div className="flex items-start gap-3.5">
              <AlertTriangle
                className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-amber-950 dark:text-amber-200">
                  {calculation.status === 'voltage_too_low'
                    ? 'Напруга живлення занадто низька'
                    : 'Перевірте введені дані'}
                </h3>
                <p className="text-sm text-amber-900/90 dark:text-amber-200/85 leading-relaxed">
                  {calculation.message}
                </p>
                {calculation.status === 'voltage_too_low' && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSupplyInput('5')}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer"
                    >
                      Встановити 5V (Arduino)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Top 2 Result Cards: Exact Ohm's Law & E24 Recommended */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Calculated Resistance */}
              <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Розрахунковий опір (за законом Ома)
                  </p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-50 tracking-tight">
                      {formatResistance(calculation.exactOhms).value}
                    </span>
                    <span className="text-base font-mono font-medium text-slate-500 dark:text-slate-400">
                      {formatResistance(calculation.exactOhms).unit}
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  R = ({cleanNumberString(supplyVoltage, 2)} −{' '}
                  {cleanNumberString(ledVoltage, 2)}) /{' '}
                  {cleanNumberString(currentMa / 1000, 4)} А
                </div>
              </article>

              {/* Card 2: Recommended Standard E24 Value */}
              <article className="bg-white dark:bg-[#111827] border border-blue-200 dark:border-blue-900/70 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    Рекомендований номінал (ряд E24)
                  </p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400 tracking-tight">
                      {formatResistance(calculation.e24Ohms).value}
                    </span>
                    <span className="text-base font-mono font-medium text-blue-600/80 dark:text-blue-400/80">
                      {formatResistance(calculation.e24Ohms).unit}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Найближчий більший стандарт · Струм{' '}
                    <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                      ≈ {cleanNumberString(calculation.actualCurrentMa, 1)} мА
                    </span>
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      onInspectResistorColorCode(calculation.e24Ohms)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    <span>Показати кольорове маркування</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>

            {/* Card 3: Power Dissipation */}
            {powerGuidance && (
              <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Потужність, що розсіюється на резисторі
                    </p>
                    <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-3xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-50 tracking-tight">
                        {cleanNumberString(calculation.exactPowerMw, 1)}
                      </span>
                      <span className="text-base font-mono font-medium text-slate-500 dark:text-slate-400">
                        мВт
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                        ({cleanNumberString(calculation.exactPowerMw / 1000, 3)} Вт)
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    З номіналом E24: {cleanNumberString(calculation.actualPowerMw, 1)} мВт
                  </div>
                </div>

                {/* Thermal load bar relative to 0.25W (250 mW) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>Навантаження на стандартний резистор 0.25 Вт</span>
                    <span className="tabular-nums">
                      {cleanNumberString(calculation.exactPowerMw, 1)} / 250 мВт
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        powerGuidance.level === 'safe'
                          ? 'bg-emerald-500'
                          : powerGuidance.level === 'caution'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{
                        width: `${Math.max(4, powerGuidance.pctOfQuarterWatt)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Explicit non-hue-only text + icon safety guidance */}
                <div
                  className={`flex items-start gap-3 rounded-lg p-3.5 border text-sm ${
                    powerGuidance.level === 'safe'
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70 text-emerald-950 dark:text-emerald-200'
                      : powerGuidance.level === 'caution'
                        ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/70 text-amber-950 dark:text-amber-200'
                        : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/70 text-rose-950 dark:text-rose-200'
                  }`}
                >
                  {powerGuidance.level === 'safe' && (
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  {powerGuidance.level === 'caution' && (
                    <AlertTriangle
                      className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  {powerGuidance.level === 'danger' && (
                    <OctagonAlert
                      className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-0.5">
                    <p className="font-semibold leading-snug">
                      {powerGuidance.title}
                    </p>
                    <p className="text-xs opacity-85 leading-relaxed">
                      {powerGuidance.detail}
                    </p>
                  </div>
                </div>
              </article>
            )}
          </>
        )}

        {/* Live Circuit Schematic Card */}
        <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Схема підключення
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Послідовне коло · Анод (+) → Катод (−)
            </span>
          </div>
          <LedCircuitSvg
            supplyVoltage={Number.isFinite(supplyVoltage) ? supplyVoltage : 0}
            ledVoltage={Number.isFinite(ledVoltage) ? ledVoltage : 0}
            ledPreset={activeLedPreset}
            e24Resistance={isValid ? calculation.e24Ohms : null}
            actualCurrentMa={isValid ? calculation.actualCurrentMa : null}
            isValid={isValid}
          />
        </article>
      </section>
    </div>
  );
}
