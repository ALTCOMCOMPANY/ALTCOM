import { useCallback, useState } from "react";
import { Box, Columns2, Image as ImageIcon, Orbit, ScanLine } from "lucide-react";
import { SectionHead, Stage } from "@/components/Motion";
import { SheetPlate } from "@/components/Photos";
import { HardwareViewport } from "@/three/HardwareViewport";
import { VIEWS, VIEW_ORDER, goalFor, type ViewId } from "@/three/views";
import { SUBSYSTEM_BY_ID } from "@/data/subsystems";
import { cn } from "@/utils/cn";

type Mode = "3d" | "sheet" | "split";

const FACTS = [
  ["Top edge · right", "3 black SMA antennas on knurled bases, grouped to the right"],
  ["Front face", "Wide landscape E-Ink display, cross D-pad (left), HOME / MENU / LOGS with LEDs (right)"],
  ["Bottom + right edges", "Two 4-channel gold-plated pogo-pin docks. Speaker perforations and USB Type-C on the bottom"],
  ["Back", "One flat plate. Four corner screws. No rear modules or add-ons"],
];

function Toggle({ on, onClick, label, icon }: { on: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3 py-2 text-[12px] transition-colors",
        on ? "border-cyan-t/60 bg-cyan-t/10 text-starlight" : "border-hairline text-telemetry hover:text-starlight",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className={cn("relative h-4 w-7 rounded-full transition-colors", on ? "bg-cyan-t" : "bg-white/15")}>
        <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-void transition-all", on ? "left-3.5" : "left-0.5")} />
      </span>
    </button>
  );
}

export function Chassis() {
  const [mode, setMode] = useState<Mode>("3d");
  const [xray, setXray] = useState(false);
  const [auto, setAuto] = useState(false);
  const [view, setView] = useState<ViewId | null>("free");
  const [goal, setGoal] = useState(() => goalFor("free"));
  const [selected, setSelected] = useState<string | null>(null);

  const pick = useCallback(
    (id: ViewId) => {
      setView(id);
      setGoal(goalFor(id));
      setAuto(false);
      if (mode === "sheet") setMode("split");
    },
    [mode],
  );

  const tabs: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: "3d", label: "3D Model", icon: <Box size={14} /> },
    { id: "sheet", label: "Reference Sheet", icon: <ImageIcon size={14} /> },
    { id: "split", label: "Compare", icon: <Columns2 size={14} /> },
  ];

  const sel = selected ? SUBSYSTEM_BY_ID[selected] : null;

  return (
    <section id="chassis" className="relative scroll-mt-20 py-24 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <SectionHead
          index="02"
          eyebrow="3D chassis"
          title={
            <>
              Turn it over. <span className="serif-accent text-cyan-t">Every</span> face is accounted for.
            </>
          }
        >
          A real-time model built to the same silhouette as the photographs: brushed anodized aluminium, three SMA whips
          at the top-right, and the I/O on the edges rather than the back. Drag to orbit, scroll to zoom, or let the camera
          fly to a preset.
        </SectionHead>

        <Stage className="mt-14">
          <div className="overflow-hidden rounded-2xl border border-hairline bg-slate-1/80 backdrop-blur-sm">
            {/* toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-3 py-3 sm:px-4">
              <div role="tablist" className="flex rounded-full border border-hairline p-0.5">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={mode === t.id}
                    onClick={() => setMode(t.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] transition-colors",
                      mode === t.id ? "bg-starlight text-void" : "text-telemetry hover:text-starlight",
                    )}
                  >
                    {t.icon}
                    <span className={t.id === "split" ? "" : ""}>{t.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle on={xray} onClick={() => setXray((x) => !x)} label="X-Ray cutaway" icon={<ScanLine size={14} />} />
                <Toggle on={auto} onClick={() => setAuto((x) => !x)} label="Auto-orbit" icon={<Orbit size={14} />} />
              </div>
            </div>

            {/* presets */}
            <div className="thin-scroll flex gap-2 overflow-x-auto border-b border-hairline px-3 py-3 sm:px-4">
              {VIEW_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => pick(id)}
                  className={cn(
                    "mono shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.1em] transition-colors",
                    view === id
                      ? "border-cyan-t bg-cyan-t/10 text-cyan-t"
                      : "border-hairline text-telemetry hover:border-cyan-t/50 hover:text-starlight",
                  )}
                >
                  {VIEWS[id].label}
                </button>
              ))}
            </div>

            {/* stage */}
            <div
              className={cn(
                "relative grid",
                mode === "split" ? "md:grid-cols-[1.25fr_1fr]" : "grid-cols-1",
              )}
              style={{
                background:
                  "radial-gradient(ellipse at 50% 38%, rgba(56,189,248,0.07), transparent 62%), linear-gradient(180deg, #0B0F19, #070A12)",
              }}
            >
              <div className={cn("relative h-[480px] md:h-[680px]", mode === "sheet" && "hidden")}>
                <HardwareViewport
                  className="absolute inset-0"
                  xray={xray}
                  selected={selected}
                  onSelect={setSelected}
                  goal={goal}
                  autoRotate={auto}
                  fallback={
                    <div className="flex h-full items-center justify-center p-6">
                      <div className="w-full max-w-[420px]">
                        <SheetPlate active={null} />
                      </div>
                    </div>
                  }
                />
                <div className="pointer-events-none absolute left-4 top-4 space-y-1">
                  <div className="eyebrow !text-[10px]">Viewport</div>
                  <div className="mono text-[11px] text-starlight">
                    {view ? VIEWS[view].label : "Free orbit"} · {xray ? "X-ray" : "Solid"}
                  </div>
                </div>
                <div className="mono pointer-events-none absolute bottom-4 left-4 text-[10px] uppercase tracking-[0.14em] text-telemetry">
                  Drag · orbit &nbsp;/&nbsp; Scroll · zoom
                </div>
                {sel && xray && (
                  <div className="mono absolute bottom-4 right-4 max-w-[60%] rounded-md border border-cyan-t/40 bg-void/85 px-3 py-2 text-[11px] text-starlight backdrop-blur">
                    <span className="text-cyan-t">{sel.n}</span> {sel.part}
                  </div>
                )}
              </div>

              {mode !== "3d" && (
                <div
                  className={cn(
                    "relative flex items-center justify-center p-4 sm:p-6",
                    mode === "split" ? "border-t border-hairline md:border-l md:border-t-0" : "",
                  )}
                >
                  <div className="w-full" style={{ maxWidth: mode === "split" ? 440 : 520 }}>
                    <SheetPlate active={view === "free" ? null : view} onPick={pick} />
                    <p className="mono mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-telemetry">
                      Click a view to fly the 3D camera to it
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Stage>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-hairline bg-[rgba(148,163,184,0.14)] sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(([k, v]) => (
            <div key={k} className="bg-void/90 p-5">
              <div className="eyebrow !text-[10px] !text-cyan-t">{k}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-starlight/90">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
