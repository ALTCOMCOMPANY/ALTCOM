import { useState } from "react";
import { EInkScreen } from "./EInkScreen";
import { DeviceFrame } from "./DeviceFrame";
import { SheetFallback } from "./SheetFallback";
import type { ViewId } from "@/three/views";
import { cn } from "@/utils/cn";

/**
 * Regions (percent of the 896×1200 reference frames) covering the black bezel + E-Ink area.
 * The raw photos still carry an old menu; we overpaint that region with the compliant
 * OS v1.2 screen so no unsupported menu text is ever rendered.
 */
export const HERO_SCREEN = { left: 12.05, top: 46.5, width: 75.8, height: 24.75 };
export const SHEET_SCREEN = { left: 27.7, top: 29.8, width: 44.6, height: 14.75 };

export const HERO_SRC = "./hero.jpg";
export const SHEET_SRC = "./sides.jpg";

type Region = { left: number; top: number; width: number; height: number };

function ScreenPatch({ region }: { region: Region }) {
  return (
    <div
      className="absolute bg-[#07090a]"
      style={{
        left: `${region.left}%`,
        top: `${region.top}%`,
        width: `${region.width}%`,
        height: `${region.height}%`,
        containerType: "inline-size",
        borderRadius: "1.6cqw",
        padding: "2.1cqw 2.9cqw",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)",
      }}
    >
      <EInkScreen screen="home" selected={0} />
    </div>
  );
}

/* ------------------------------ HERO ------------------------------ */
export function HeroPlate({ className }: { className?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  const ok = state === "ok";
  // antenna tip x positions (percent of plate) differ between photo and vector fallback
  const ax = ok ? [50, 64.7, 79.2] : [61.1, 72.2, 83.2];
  const pills = [
    { t: "868 MHz LORA", h: 92 },
    { t: "UHF 400–480 MHz", h: 62 },
    { t: "LTE / GNSS", h: 32 },
  ];

  return (
    <div className={cn("relative", className)} style={{ aspectRatio: "896 / 1200" }}>
      <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-[#dfe2e4] hairline shadow-[0_40px_120px_-30px_rgba(56,189,248,0.25)]">
        {state !== "failed" && (
          <img
            src={HERO_SRC}
            alt="Altcom handheld field communicator, front view, three SMA antennas on the top right"
            className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", ok ? "opacity-100" : "opacity-0")}
            onLoad={() => setState("ok")}
            onError={() => setState("failed")}
            draggable={false}
          />
        )}
        {ok && <ScreenPatch region={HERO_SCREEN} />}
        {state === "failed" && (
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at 50% 35%, #eef0f1 0%, #d8dbdd 100%)" }}
          >
            <div className="absolute" style={{ left: "10.3%", top: "5%", width: "79.5%" }}>
              <DeviceFrame screen={<EInkScreen screen="home" selected={0} />} />
            </div>
          </div>
        )}
        {/* soft studio vignette */}
        <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 90px rgba(5,7,12,0.18)" }} />
        {/* registration ticks */}
        {[
          "left-3 top-3 border-l border-t",
          "right-3 top-3 border-r border-t",
          "left-3 bottom-3 border-l border-b",
          "right-3 bottom-3 border-r border-b",
        ].map((c) => (
          <span key={c} className={cn("pointer-events-none absolute h-3 w-3 border-black/40", c)} />
        ))}
      </div>

      {/* telemetry markers */}
      {pills.map((p, i) => (
        <div key={p.t} className="pointer-events-none absolute" style={{ left: `${ax[i]}%`, top: "5%", transition: "left .6s" }}>
          <span className="absolute bottom-0 block w-px -translate-x-1/2 bg-[#38BDF8]/70" style={{ height: p.h }} />
          <span
            className="mono absolute -translate-x-1/2 whitespace-nowrap rounded-sm border border-[#38BDF8]/40 bg-[#05070C]/85 px-1.5 py-[3px] text-[8.5px] tracking-[0.12em] text-[#cfe9fb] backdrop-blur sm:text-[10px]"
            style={{ bottom: p.h }}
          >
            {p.t}
          </span>
          <span className="absolute bottom-0 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#38BDF8]" />
        </div>
      ))}
      <div className="pointer-events-none absolute" style={{ left: "13%", top: "38%" }}>
        <span className="mono absolute left-0 top-0 whitespace-nowrap rounded-sm border border-[#F59E0B]/45 bg-[#05070C]/85 px-1.5 py-[3px] text-[8.5px] tracking-[0.12em] text-[#fde7bf] backdrop-blur sm:text-[10px]">
          E-INK DISPLAY
        </span>
        <span className="absolute left-3 top-[22px] block w-px bg-[#F59E0B]/70" style={{ height: "7.6%", minHeight: 20 }} />
      </div>
    </div>
  );
}

/* ---------------------------- SHEET (5-angle) ---------------------------- */
const SHEET_REGIONS: { id: ViewId; label: string; r: Region }[] = [
  { id: "left", label: "Left Side", r: { left: 8.6, top: 3.3, width: 9, height: 50.8 } },
  { id: "front", label: "Front View", r: { left: 25.6, top: 3.3, width: 48.8, height: 50.8 } },
  { id: "right", label: "Right Side", r: { left: 82.4, top: 3.3, width: 8.8, height: 50.8 } },
  { id: "bottom", label: "Bottom Side", r: { left: 25.6, top: 58.8, width: 48.8, height: 6.2 } },
  { id: "back", label: "Back Side", r: { left: 25.6, top: 70, width: 48.8, height: 25 } },
];

export function SheetPlate({
  active,
  onPick,
  className,
}: {
  active: ViewId | null;
  onPick?: (v: ViewId) => void;
  className?: string;
}) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  return (
    <div className={cn("relative mx-auto", className)} style={{ aspectRatio: "896 / 1200" }}>
      <div className="absolute inset-0 overflow-hidden rounded-xl bg-[#dfe2e4] hairline">
        {state !== "failed" ? (
          <img
            src={SHEET_SRC}
            alt="Altcom five-view reference sheet: front, left, right, bottom and back"
            className="absolute inset-0 h-full w-full object-cover"
            onLoad={() => setState("ok")}
            onError={() => setState("failed")}
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0">
            <SheetFallback />
          </div>
        )}
        {state === "ok" && <ScreenPatch region={SHEET_SCREEN} />}
      </div>
      {SHEET_REGIONS.map(({ id, label, r }) => {
        const on = active === id;
        return (
          <button
            key={id}
            type="button"
            aria-label={`Show ${label} in the 3D viewport`}
            onClick={() => onPick?.(id)}
            className={cn(
              "group absolute rounded-md border transition-colors",
              on ? "border-[#38BDF8] bg-[#38BDF8]/10" : "border-transparent hover:border-[#38BDF8]/60 hover:bg-[#38BDF8]/5",
            )}
            style={{ left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%` }}
          >
            <span
              className={cn(
                "mono absolute -top-2.5 left-1 rounded-sm bg-[#05070C] px-1 text-[8.5px] uppercase tracking-widest text-[#38BDF8] transition-opacity",
                on ? "opacity-100" : "opacity-0 group-hover:opacity-100",
              )}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
