import { describe, expect, it } from 'vitest';
import { getFoldedSections, getWideCells, moveFocus } from './table-layout';

const wide = getWideCells();

describe('table layout', () => {
  it('gives every element its own square in both layouts', () => {
    expect(new Set(wide.map((c) => `${c.row},${c.column}`)).size).toBe(118);
    const folded = getFoldedSections();
    expect(folded.flatMap((s) => s.cells)).toHaveLength(118);
    for (const section of folded) {
      expect(new Set(section.cells.map((c) => `${c.row},${c.column}`)).size).toBe(section.cells.length);
      for (const cell of section.cells) expect(cell.column).toBeLessThanOrEqual(section.columns);
    }
  });

  it('moves with the arrow keys', () => {
    expect(moveFocus(wide, 1, 'down')).toBe(3);
    expect(moveFocus(wide, 1, 'left')).toBe(1);
    expect(moveFocus(wide, 26, 'down')).toBe(44);
    expect(moveFocus(wide, 118, 'right')).toBe(118);
    expect(moveFocus(wide, 104, 'down')).toBe(58);
    expect(moveFocus(wide, 58, 'down')).toBe(90);
  });
});
