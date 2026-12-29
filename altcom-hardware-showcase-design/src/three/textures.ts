import * as THREE from "three";
import { ANT_LABELS, ANT_X } from "@/data/antenna";
import { MENU, SPEC_ITEMS } from "@/data/os";

export const W = 3.6;
export const H = 2.6;
export const D = 0.44;

const MONO = `"IBM Plex Mono", ui-monospace, Menlo, monospace`;
const SANS = `"Inter Tight", ui-sans-serif, system-ui, sans-serif`;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function tex(c: HTMLCanvasElement, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Fine horizontal brushing — drives roughness + bump */
export function brushedTexture() {
  const { c, ctx } = canvas(1024, 1024);
  ctx.fillStyle = "#9a9a9a";
  ctx.fillRect(0, 0, 1024, 1024);
  const r = rng(7);
  for (let i = 0; i < 5200; i++) {
    const y = r() * 1024;
    const x = r() * 1024;
    const len = 80 + r() * 520;
    const g = 120 + Math.floor(r() * 110);
    ctx.strokeStyle = `rgba(${g},${g},${g},${0.06 + r() * 0.2})`;
    ctx.lineWidth = 0.5 + r() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (r() - 0.5) * 1.2);
    ctx.stroke();
  }
  const t = tex(c, false, 8);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Monochrome E-Ink main menu: field utilities only */
export function screenTexture() {
  const { c, ctx } = canvas(1280, 536);
  const paper = "#E6E8E3";
  const ink = "#141615";
  const draw = () => {
    ctx.clearRect(0, 0, 1280, 536);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1280, 536);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    // header
    ctx.font = `500 30px ${MONO}`;
    ctx.fillText("Altcom OS v1.2", 24, 33);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(1280, 66);
    ctx.stroke();
    // wifi arcs
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(1130, 44, i * 8, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
    }
    ctx.fillRect(1127, 42, 6, 6);
    // battery
    ctx.strokeRect(1176, 22, 52, 24);
    ctx.fillRect(1180, 26, 32, 16);
    ctx.fillRect(1229, 29, 5, 10);
    // rail
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(84, 66);
    ctx.lineTo(84, 536);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const cy = 118 + i * 86;
      if (i === 1) {
        ctx.fillRect(14, cy - 32, 56, 64);
        ctx.fillStyle = paper;
        ctx.strokeStyle = paper;
      }
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(42, cy, 12, 0, Math.PI * 2);
      ctx.stroke();
      if (i === 1) {
        ctx.fillStyle = ink;
        ctx.strokeStyle = ink;
      }
    }
    // title
    ctx.font = `500 38px ${MONO}`;
    ctx.fillText("MAIN MENU", 108, 104);
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(108, 134);
    ctx.lineTo(808, 134);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // tiles
    const tw = 342;
    const th = 70;
    MENU.forEach((m, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 108 + col * (tw + 16);
      const y = 150 + row * (th + 12);
      const w = i === 6 ? tw * 2 + 16 : tw;
      const sel = i === 0;
      ctx.lineWidth = 2;
      ctx.fillStyle = sel ? ink : paper;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.roundRect(x, y, w, th, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sel ? paper : ink;
      ctx.strokeStyle = sel ? paper : ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 36, y + th / 2, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = `400 30px ${MONO}`;
      ctx.fillText(m.label, x + 66, y + th / 2 + 1);
    });
    // specifications panel
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(832, 84, 424, 432, 10);
    ctx.stroke();
    ctx.font = `500 32px ${MONO}`;
    ctx.fillText("Specifications", 856, 124);
    SPEC_ITEMS.forEach((s, i) => {
      const y = 190 + i * 82;
      ctx.lineWidth = 3;
      ctx.strokeRect(858, y - 14, 36, 28);
      ctx.font = `400 28px ${MONO}`;
      ctx.fillText(s.k, 918, y - 12);
      ctx.globalAlpha = 0.7;
      ctx.fillText(s.v, 918, y + 20);
      ctx.globalAlpha = 1;
    });
  };
  draw();
  const t = tex(c, true, 16);
  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw();
      t.needsUpdate = true;
    });
  }
  return t;
}

/** Transparent faceplate decal: button legends, antenna port legends, wordmark */
export function faceDecalTexture() {
  const PW = 2048;
  const PH = Math.round((PW * H) / W);
  const { c, ctx } = canvas(PW, PH);
  const X = (x: number) => (x / W + 0.5) * PW;
  const Y = (y: number) => (0.5 - y / H) * PH;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#3a3f45";
  ctx.font = `500 34px ${SANS}`;
  [
    [0.74, "HOME"],
    [1.11, "MENU"],
    [1.48, "LOGS"],
  ].forEach(([x, l]) => ctx.fillText(l as string, X(x as number), Y(-0.93)));
  ctx.fillStyle = "#5a6067";
  ctx.font = `500 17px ${MONO}`;
  ANT_X.forEach((x, i) => ctx.fillText(ANT_LABELS[i], X(x), Y(1.255)));
  ctx.fillStyle = "rgba(60,66,72,0.75)";
  ctx.font = `600 20px ${MONO}`;
  if ("letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = "8px";
  ctx.fillText("ALTCOM", X(0.0), Y(-1.13));
  return tex(c);
}

export function iconTexture(kind: "home" | "menu" | "logs") {
  const { c, ctx } = canvas(256, 256);
  ctx.strokeStyle = "#4b5057";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (kind === "home") {
    ctx.beginPath();
    ctx.moveTo(60, 130);
    ctx.lineTo(128, 70);
    ctx.lineTo(196, 130);
    ctx.moveTo(78, 118);
    ctx.lineTo(78, 188);
    ctx.lineTo(178, 188);
    ctx.lineTo(178, 118);
    ctx.stroke();
  } else if (kind === "menu") {
    [90, 128, 166].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(70, y);
      ctx.lineTo(186, y);
      ctx.stroke();
    });
  } else {
    ctx.beginPath();
    ctx.roundRect(82, 62, 92, 132, 12);
    ctx.stroke();
    [102, 128, 154].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(104, y);
      ctx.lineTo(152, y);
      ctx.lineWidth = 8;
      ctx.stroke();
    });
  }
  return tex(c);
}

export function dpadTexture() {
  const { c, ctx } = canvas(512, 512);
  ctx.fillStyle = "#6a7076";
  const tri = (x: number, y: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(18, 14);
    ctx.lineTo(-18, 14);
    ctx.closePath();
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.restore();
  };
  tri(256, 66, 0);
  tri(256, 446, Math.PI);
  tri(66, 256, -Math.PI / 2);
  tri(446, 256, Math.PI / 2);
  const g = ctx.createRadialGradient(240, 240, 8, 256, 256, 54);
  g.addColorStop(0, "rgba(0,0,0,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(256, 256, 56, 0, Math.PI * 2);
  ctx.fill();
  return tex(c);
}

/** Bottom edge: speaker perforations, USB-C aperture, pogo dock housing. +z (front) is canvas top. */
export function bottomEdgeTexture() {
  const PW = 2048;
  const PH = Math.round((PW * D) / W);
  const { c, ctx } = canvas(PW, PH);
  const X = (x: number) => (x / W + 0.5) * PW;
  const Z = (z: number) => (0.5 - z / D) * PH;
  const u = PW / W;
  // perforations
  ctx.fillStyle = "#23262a";
  for (let r = 0; r < 3; r++) {
    for (let cI = 0; cI < 10; cI++) {
      ctx.beginPath();
      ctx.arc(X(-1.1 + (cI - 4.5) * 0.075), Z((r - 1) * 0.085), 0.017 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // USB-C
  ctx.fillStyle = "#08090a";
  ctx.beginPath();
  ctx.roundRect(X(0) - 0.17 * u, Z(0) - 0.058 * u, 0.34 * u, 0.116 * u, 0.058 * u);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#3b3e43";
  ctx.fillRect(X(0) - 0.12 * u, Z(0) - 0.008 * u, 0.24 * u, 0.016 * u);
  // pogo housing
  ctx.fillStyle = "#0b0c0e";
  ctx.beginPath();
  ctx.roundRect(X(0.93) - 0.37 * u, Z(0) - 0.085 * u, 0.74 * u, 0.17 * u, 0.085 * u);
  ctx.fill();
  ctx.strokeStyle = "rgba(210,215,222,0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  return tex(c);
}

/** Right edge: pogo dock housing. canvas x → world -z. */
export function rightEdgeTexture(cy: number) {
  const PW = 256;
  const PH = Math.round((PW * H) / D);
  const { c, ctx } = canvas(PW, PH);
  const u = PW / D;
  const py = (0.5 - cy / H) * PH;
  ctx.fillStyle = "#0b0c0e";
  ctx.beginPath();
  ctx.roundRect(PW / 2 - 0.085 * u, py - 0.46 * u, 0.17 * u, 0.92 * u, 0.085 * u);
  ctx.fill();
  ctx.strokeStyle = "rgba(210,215,222,0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  return tex(c);
}

export function pcbTexture() {
  const PW = 1320;
  const PH = 920;
  const { c, ctx } = canvas(PW, PH);
  const g = ctx.createLinearGradient(0, 0, PW, PH);
  g.addColorStop(0, "#0c3250");
  g.addColorStop(1, "#08243d");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
  const r = rng(21);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < 340; i++) {
    let x = Math.floor(r() * 82) * 16;
    let y = Math.floor(r() * 57) * 16;
    ctx.strokeStyle = `rgba(110,185,235,${0.1 + r() * 0.16})`;
    ctx.lineWidth = 2 + Math.floor(r() * 2);
    ctx.beginPath();
    ctx.moveTo(x, y);
    const segs = 2 + Math.floor(r() * 3);
    for (let s = 0; s < segs; s++) {
      const dx = (r() - 0.5) * 220;
      const dy = (r() - 0.5) * 220;
      if (r() > 0.5) x += dx;
      else y += dy;
      ctx.lineTo(x, y);
      if (r() > 0.6) {
        x += (dx > 0 ? 1 : -1) * 20;
        y += (dy > 0 ? 1 : -1) * 20;
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const x = r() * PW;
    const y = r() * PH;
    ctx.fillStyle = "rgba(190,150,60,0.55)";
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#05131f";
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  [
    [34, 34],
    [PW - 34, 34],
    [34, PH - 34],
    [PW - 34, PH - 34],
  ].forEach(([x, y]) => {
    ctx.fillStyle = "#c9a24a";
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#02060a";
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
  });
  return tex(c);
}

const labelCache = new Map<string, THREE.CanvasTexture>();
export function labelTexture(text: string, bg = "#00000000", fg = "#cfd6de", sub?: string) {
  const key = text + bg + fg + (sub ?? "");
  const hit = labelCache.get(key);
  if (hit) return hit;
  const { c, ctx } = canvas(512, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${text.length > 9 ? 56 : 72}px ${MONO}`;
  ctx.fillText(text, 256, sub ? 108 : 128);
  if (sub) {
    ctx.font = `500 38px ${MONO}`;
    ctx.globalAlpha = 0.7;
    ctx.fillText(sub, 256, 184);
  }
  const t = tex(c);
  labelCache.set(key, t);
  return t;
}
