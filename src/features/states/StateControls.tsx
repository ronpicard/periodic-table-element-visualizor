import { useEffect, useRef, useState } from 'react';
import { ELEMENTS } from '@/shared/data/elements';
import { Icon } from '@/shared/components/Icon';
import {
  kelvinToSlider,
  MAX_TEMPERATURE,
  phaseAt,
  sliderToKelvin,
  toCelsius,
  toFahrenheit,
  type Phase,
} from '@/shared/lib/phase';
import { PHASES } from '@/features/periodic-table';

const PRESETS = [
  { label: 'Liquid nitrogen', kelvin: 77 },
  { label: 'Room', kelvin: 298 },
  { label: 'Hot oven', kelvin: 525 },
  { label: 'Lava', kelvin: 1450 },
  { label: 'Sun’s surface', kelvin: 5772 },
];

interface StateControlsProps {
  kelvin: number;
  onChange: (kelvin: number) => void;
}

const degrees = (value: number) => Math.round(value).toLocaleString('en-US').replace('-', '−');

export function StateControls({ kelvin, onChange }: StateControlsProps) {
  const [sweeping, setSweeping] = useState(false);
  const latest = useRef({ kelvin, onChange });
  useEffect(() => {
    latest.current = { kelvin, onChange };
  });

  useEffect(() => {
    if (!sweeping) return;
    let position = kelvinToSlider(latest.current.kelvin);
    if (position > 940) position = 0;
    // About 20 seconds from absolute zero to the top.
    const timer = setInterval(() => {
      position = Math.min(1000, position + 4);
      latest.current.onChange(sliderToKelvin(position));
      if (position === 1000) setSweeping(false);
    }, 80);
    return () => clearInterval(timer);
  }, [sweeping]);

  const set = (next: number) => {
    setSweeping(false);
    onChange(next);
  };

  const counts: Record<Phase, number> = { solid: 0, liquid: 0, gas: 0, unknown: 0 };
  for (const element of ELEMENTS) counts[phaseAt(element, kelvin).phase] += 1;

  return (
    <div className="controls">
      <div className="thermo">
        <button
          type="button"
          className="icon-button"
          aria-label={sweeping ? 'Stop warming' : 'Warm everything up'}
          onClick={() => setSweeping(!sweeping)}
        >
          <Icon name={sweeping ? 'pause' : 'play'} />
        </button>
        <p className="thermo__reading">
          <strong>{kelvin.toLocaleString('en-US')} K</strong>
          <span>
            {degrees(toCelsius(kelvin))} °C, {degrees(toFahrenheit(kelvin))} °F
          </span>
        </p>
        <input
          type="range"
          min={0}
          max={1000}
          value={kelvinToSlider(kelvin)}
          aria-label="Temperature"
          aria-valuetext={`${kelvin} kelvin, ${degrees(toCelsius(kelvin))} degrees Celsius`}
          onChange={(event) => set(Math.min(MAX_TEMPERATURE, sliderToKelvin(Number(event.target.value))))}
        />
      </div>
      <div className="chips" role="group" aria-label="Temperatures to try">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            aria-pressed={kelvin === preset.kelvin}
            onClick={() => set(preset.kelvin)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <ul className="phase-key">
        {(Object.keys(PHASES) as Phase[]).map((phase) => (
          <li key={phase}>
            <span style={{ background: PHASES[phase].color, color: PHASES[phase].ink }}>
              {PHASES[phase].mark}
            </span>
            {PHASES[phase].label} <strong>{counts[phase]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
