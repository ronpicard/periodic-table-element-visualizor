import { describe, expect, it } from 'vitest';
import { rampColor, rampInk } from './properties';

const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const parse = (color: string) =>
  color.startsWith('#')
    ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    : color.match(/\d+/g)!.map(Number);

describe('trend colors', () => {
  it('keep tile text at 4.5:1 or better at every value', () => {
    for (let t = 0; t <= 1; t += 0.01) {
      const [low, high] = [rampColor(t), rampInk(t)].map((c) => luminance(parse(c))).sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05), `t=${t.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
