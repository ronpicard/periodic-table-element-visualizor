import type { Element } from '@/shared/types/element';
import { ELEMENTS } from '@/shared/data/elements';

export interface Cell {
  element: Element;
  row: number;
  column: number;
}

export interface TableSection {
  id: string;
  title: string;
  columns: number;
  /** Group numbers across the top; empty for the f-block. */
  groups: number[];
  /** Label for each row, usually the period. */
  rows: Array<{ row: number; label: string }>;
  cells: Cell[];
}

const FIRST_LANTHANIDE = 58;
const FIRST_ACTINIDE = 90;

/** The standard 18-column table with the f-block set below. */
export function getWideCells(): Cell[] {
  return ELEMENTS.map((element) => {
    if (element.group !== null) {
      return { element, row: element.period, column: element.group };
    }
    return element.period === 6
      ? { element, row: 8, column: element.z - FIRST_LANTHANIDE + 4 }
      : { element, row: 9, column: element.z - FIRST_ACTINIDE + 4 };
  });
}

/**
 * The phone table: 18 columns fold into three blocks, each narrow enough to
 * show full-size tiles without scrolling sideways.
 */
export function getFoldedSections(): TableSection[] {
  const inGroups = (test: (group: number) => boolean) =>
    ELEMENTS.filter((element) => element.group !== null && test(element.group));
  const periodRows = (first: number) =>
    Array.from({ length: 8 - first }, (_, i) => ({ row: i + 1, label: String(first + i) }));

  return [
    {
      id: 'main',
      title: 'Main groups',
      columns: 8,
      groups: [1, 2, 13, 14, 15, 16, 17, 18],
      rows: periodRows(1),
      cells: inGroups((group) => group <= 2 || group >= 13).map((element) => ({
        element,
        row: element.period,
        column: element.group! <= 2 ? element.group! : element.group! - 10,
      })),
    },
    {
      id: 'transition',
      title: 'Transition metals',
      columns: 10,
      groups: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      rows: periodRows(4),
      cells: inGroups((group) => group >= 3 && group <= 12).map((element) => ({
        element,
        row: element.period - 3,
        column: element.group! - 2,
      })),
    },
    {
      id: 'inner',
      title: 'Lanthanides and actinides',
      columns: 7,
      groups: [],
      rows: [
        { row: 1, label: '6' },
        { row: 3, label: '7' },
      ],
      cells: ELEMENTS.filter((element) => element.group === null).map((element) => {
        const lanthanide = element.period === 6;
        const index = element.z - (lanthanide ? FIRST_LANTHANIDE : FIRST_ACTINIDE);
        return {
          element,
          row: (lanthanide ? 1 : 3) + Math.floor(index / 7),
          column: (index % 7) + 1,
        };
      }),
    },
  ];
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** Which element an arrow key moves to. */
export function moveFocus(cells: Cell[], from: number, direction: Direction): number {
  const start = cells.find((cell) => cell.element.z === from)!;
  if (direction === 'left' || direction === 'right') {
    const next = from + (direction === 'left' ? -1 : 1);
    return cells.some((cell) => cell.element.z === next) ? next : from;
  }
  const sign = direction === 'down' ? 1 : -1;
  const ahead = cells.filter((cell) => (cell.row - start.row) * sign > 0);
  if (ahead.length === 0) return from;
  const cost = (cell: Cell) =>
    Math.abs(cell.row - start.row) * 100 + Math.abs(cell.column - start.column);
  return ahead.reduce((best, cell) => (cost(cell) < cost(best) ? cell : best)).element.z;
}
