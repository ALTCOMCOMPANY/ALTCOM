import type { Subsystem } from "@/data/subsystems";

export type V3 = [number, number, number];
export type ViewId = "free" | "front" | "right" | "bottom" | "left" | "back" | "antennas";

export type Goal = { pos: V3; target: V3; nonce: number };

export const VIEWS: Record<ViewId, { label: string; pos: V3; target: V3 }> = {
  free: { label: "Three-quarter", pos: [5.4, 2.8, 9.4], target: [0, 1.15, 0] },
  front: { label: "Front", pos: [0, 1.15, 11.2], target: [0, 1.15, 0] },
  right: { label: "Right Pogo Dock", pos: [6.2, -0.1, 1.9], target: [1.8, -0.1, 0] },
  bottom: { label: "Bottom I/O", pos: [0.8, -6.2, 3.0], target: [0.3, -1.3, 0] },
  left: { label: "Left Profile", pos: [-7.2, 0.9, 2.2], target: [-1.8, 0.9, 0] },
  back: { label: "Clean Back", pos: [0, 1.15, -11.2], target: [0, 1.15, 0] },
  antennas: { label: "Top-Right Antennas", pos: [4.8, 4.4, 4.6], target: [1.0, 2.6, 0] },
};

export const VIEW_ORDER: ViewId[] = ["front", "right", "bottom", "left", "back", "antennas"];

let nonce = 0;
export const goalFor = (id: ViewId): Goal => ({ ...VIEWS[id], nonce: ++nonce });

export const focusGoal = (s: Subsystem): Goal => {
  const [x, y] = s.pos;
  const tx = x * 0.55;
  const ty = y * 0.55 + 0.1;
  return { pos: [tx + 1.6, ty + 0.9, 6.6], target: [tx, ty, 0], nonce: ++nonce };
};

export const xrayHome = (): Goal => ({ pos: [2.6, 1.8, 7.6], target: [0, 0.2, 0], nonce: ++nonce });
