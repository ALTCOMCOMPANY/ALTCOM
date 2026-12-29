/** Shared SMA whip profile (model units). y = 0 at the chassis top edge. */
export const ANT_NUT = { r: 0.09, y0: 0, y1: 0.05 };
export const ANT_KNURL = { r: 0.115, y0: 0.05, y1: 0.35 };

/** [radius, y] from the knurled base up to the rounded tip */
export const ANT_RUBBER: [number, number][] = [
  [0.0, 0.35],
  [0.104, 0.35],
  [0.108, 0.4],
  [0.108, 0.86],
  [0.09, 0.92],
  [0.086, 1.0],
  [0.098, 1.25],
  [0.11, 1.62],
  [0.106, 2.0],
  [0.094, 2.22],
  [0.072, 2.38],
  [0.04, 2.46],
  [0.0, 2.49],
];

export const ANT_TOTAL = 2.49;

/** x positions along the top edge — grouped on the RIGHT, never centered */
export const ANT_X = [0.5, 1.0, 1.5];
export const ANT_LABELS = ["LORA 868", "UHF 400–480", "LTE · GNSS"];
