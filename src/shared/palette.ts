import type { LocalizedText } from './i18n';

/**
 * Colors of the lines. Both screens use them.
 * A table runs from 0 to 1 along what the preset colors by: the trunk to the twigs, or the start to the end of one curve.
 * This file does not import three; each screen turns the table into vertex or instance colors.
 */
export type Palette = 'plant' | 'aurora' | 'ember' | 'mono';

/** Colors from 0 to 1. sRGB, 0–255 */
const STOPS: Record<Palette, [number, [number, number, number]][]> = {
  // Brown trunk, then green leaves at the twigs
  plant: [
    [0, [112, 74, 44]],
    [0.45, [150, 150, 60]],
    [0.75, [90, 200, 80]],
    [1, [170, 255, 130]],
  ],
  // Cyan to violet to pink: a line that changes color along its length shows the order it was drawn in
  aurora: [
    [0, [60, 230, 255]],
    [0.5, [140, 100, 255]],
    [1, [255, 90, 190]],
  ],
  // Embers: deep red, orange, then pale yellow
  ember: [
    [0, [150, 24, 30]],
    [0.5, [255, 130, 24]],
    [1, [255, 240, 170]],
  ],
  mono: [
    [0, [150, 150, 160]],
    [1, [255, 255, 255]],
  ],
};

/** Palettes in the menu */
export const PALETTES: { id: Palette; name: LocalizedText }[] = [
  { id: 'plant', name: { ja: '植物', en: 'Plant' } },
  { id: 'aurora', name: { ja: 'オーロラ', en: 'Aurora' } },
  { id: 'ember', name: { ja: '熾火', en: 'Ember' } },
  { id: 'mono', name: { ja: '白黒', en: 'Black and white' } },
];

/** Number of entries in a table */
export const TABLE_SIZE = 128;

/**
 * Makes a table of colors from 0 to 1.
 *
 * @param palette Which colors
 * @returns r, g, b (0–255, sRGB) for entry 0 … TABLE_SIZE − 1, side by side
 */
export function paletteTable(palette: Palette): Uint8Array {
  const stops = STOPS[palette];
  const table = new Uint8Array(TABLE_SIZE * 3);
  for (let i = 0; i < TABLE_SIZE; i++) {
    const t = i / (TABLE_SIZE - 1);
    const upper = stops.findIndex(([at]) => at >= t);
    const [toAt, to] = stops[upper];
    const [fromAt, from] = stops[Math.max(upper - 1, 0)];
    const mix = toAt === fromAt ? 1 : (t - fromAt) / (toAt - fromAt);
    for (let c = 0; c < 3; c++) {
      table[i * 3 + c] = Math.round(from[c] + (to[c] - from[c]) * mix);
    }
  }
  return table;
}

/**
 * Which table entry a value from 0 to 1 uses.
 *
 * @param t Position from 0 to 1
 */
export function tableIndex(t: number): number {
  return Math.max(0, Math.min(TABLE_SIZE - 1, Math.round(t * (TABLE_SIZE - 1))));
}
