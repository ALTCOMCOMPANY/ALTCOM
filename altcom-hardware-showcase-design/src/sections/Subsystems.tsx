import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, ScanLine } from "lucide-react";
import { SectionHead, Stage, Reveal } from "@/components/Motion";
import { HardwareViewport } from "@/three/HardwareViewport";
import { focusGoal, goalFor, xrayHome } from "@/three/views";
import { SUBSYSTEMS, SUBSYSTEM_BY_ID } from "@/data/subsystems";
import { cn } from "@/utils/cn";

const NODES: { id: string; bus: string }[] = [
  { id: "lora", bus: "SPI" },
  { id: "uhf", bus: "UART · AUDIO" },
  { id: "rx", bus: "I²C · AUDIO" },
  { id: "cell", bus: "UART" },
  { id: "gnss", bus: "UART · 1PPS" },
  { id: "audio", bus: "ANALOG · SPK" },
  { id: "sd", bus: "SPI" },
];

function Schematic({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const mcu = selected === "mcu";
  const pw = selected === "power";
  return (
    <svg viewBox="0 0 760 300" className="h-auto w-full" role="group" aria-label="Subsystem block schematic">
      <g fontFamily="IBM Plex Mono, monospace">
        {/* trunk */}
        <line x1={250} x2={250} y1={26} y2={266} stroke="rgba(148,163,184,0.35)" strokeWidth={1.5} />
        <line x1={200} x2={250} y1={150} y2={150} stroke={mcu ? "#38BDF8" : "rgba(148,163,184,0.35)"} strokeWidth={1.5} />

        {NODES.map((n, i) => {
          const s = SUBSYSTEM_BY_ID[n.id];
          const y = 10 + i * 40;
          const on = selected === n.id;
          return (
            <g key={n.id} onClick={() => onSelect(n.id)} className="cursor-pointer" role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(n.id)}>
              <line x1={250} x2={330} y1={y + 16} y2={y + 16} stroke={on ? "#38BDF8" : "rgba(148,163,184,0.35)"} strokeWidth={on ? 1.8 : 1.2}
                strokeDasharray={on ? "4 4" : undefined}>
                {on && <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.8s" repeatCount="indefinite" />}
              </line>
              <circle cx={250} cy={y + 16} r={3} fill={on ? "#38BDF8" : "#556075"} />
              <rect x={330} y={y} width={400} height={32} rx={4} fill={on ? "rgba(56,189,248,0.1)" : "rgba(17,23,38,0.8)"}
                stroke={on ? "#38BDF8" : "rgba(148,163,184,0.22)"} />
              <text x={344} y={y + 20} fontSize={11} fill={on ? "#38BDF8" : "#8E9BB0"}>{s.n}</text>
              <text x={376} y={y + 20} fontSize={12} fill="#F3F6FC">{s.part.length > 34 ? s.part.slice(0, 33) + "…" : s.part}</text>
              <text x={716} y={y + 20} fontSize={10} textAnchor="end" fill="#8E9BB0" letterSpacing="0.08em">{n.bus}</text>
            </g>
          );
        })}

        {/* MCU */}
        <g onClick={() => onSelect("mcu")} className="cursor-pointer" role="button" tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect("mcu")}>
          <rect x={30} y={96} width={170} height={108} rx={6} fill={mcu ? "rgba(56,189,248,0.1)" : "rgba(17,23,38,0.9)"}
            stroke={mcu ? "#38BDF8" : "rgba(148,163,184,0.3)"} />
          <text x={44} y={120} fontSize={11} fill={mcu ? "#38BDF8" : "#8E9BB0"}>01 · MCU</text>
          <text x={44} y={146} fontSize={14} fill="#F3F6FC">ESP32-S3</text>
          <text x={44} y={166} fontSize={10} fill="#8E9BB0">WROOM-1 · N16R8</text>
          <text x={44} y={184} fontSize={10} fill="#8E9BB0">240 MHz · 16 MB · 8 MB</text>
        </g>

        {/* power */}
        <line x1={115} x2={115} y1={204} y2={236} stroke={pw ? "#F59E0B" : "rgba(245,158,11,0.45)"} strokeWidth={1.5} strokeDasharray="3 3" />
        <g onClick={() => onSelect("power")} className="cursor-pointer" role="button" tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect("power")}>
          <rect x={30} y={236} width={170} height={50} rx={6} fill={pw ? "rgba(245,158,11,0.1)" : "rgba(17,23,38,0.9)"}
            stroke={pw ? "#F59E0B" : "rgba(245,158,11,0.35)"} />
          <text x={44} y={256} fontSize={11} fill="#F59E0B">09 · POWER</text>
          <text x={44} y={274} fontSize={10} fill="#8E9BB0">Li-Po · USB-C · 2 docks</text>
        </g>
        <text x={124} y={224} fontSize={9} fill="#8E9BB0" letterSpacing="0.1em">RAIL</text>
        <text x={256} y={292} fontSize={9} fill="#556075" letterSpacing="0.12em">CONTROLLER BUS TRUNK</text>
      </g>
    </svg>
  );
}

export function Subsystems() {
  const [selected, setSelected] = useState("mcu");
  const [xray, setXray] = useState(true);
  const [goal, setGoal] = useState(() => xrayHome());

  const select = useCallback((id: string) => {
    setSelected(id);
    setGoal(focusGoal(SUBSYSTEM_BY_ID[id]));
  }, []);

  const s = SUBSYSTEM_BY_ID[selected];

  return (
    <section id="subsystems" className="relative scroll-mt-20 py-24 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <SectionHead
          index="03"
          eyebrow="RF & compute architecture"
          title={
            <>
              Nine subsystems, one <span className="serif-accent text-cyan-t">cutaway</span>.
            </>
          }
        >
          The chassis fades to a wireframe and the board underneath comes up. Select any module in the model, the list or
          the schematic to fly to it and read its band, bus and power notes.
        </SectionHead>

        <Stage className="mt-14">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* viewport */}
            <div
              className="relative overflow-hidden rounded-2xl border border-hairline lg:col-span-7"
              style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(56,189,248,0.08), transparent 65%), #080B14" }}
            >
              <div className="relative h-[460px] sm:h-[600px] lg:h-[680px]">
                <HardwareViewport
                  className="absolute inset-0"
                  xray={xray}
                  selected={selected}
                  onSelect={select}
                  goal={goal}
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-2 sm:left-4 sm:top-4">
                  <button
                    type="button"
                    onClick={() => setXray((x) => !x)}
                    aria-pressed={xray}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-2 text-[12px] backdrop-blur transition-colors",
                      xray ? "border-cyan-t/60 bg-cyan-t/15 text-starlight" : "border-hairline bg-void/70 text-telemetry hover:text-starlight",
                    )}
                  >
                    <ScanLine size={14} />
                    {xray ? "X-Ray: on" : "X-Ray: off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoal(goalFor("front"))}
                    className="flex items-center gap-2 rounded-full border border-hairline bg-void/70 px-3 py-2 text-[12px] text-telemetry backdrop-blur transition-colors hover:text-starlight"
                  >
                    <RotateCcw size={13} /> Reset view
                  </button>
                </div>
                <div className="mono pointer-events-none absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.14em] text-telemetry">
                  Click a numbered marker or the module
                </div>
              </div>
            </div>

            {/* readout */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-hairline bg-slate-1/85 p-6 sm:p-7">
                <div className="mono mb-5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-telemetry">
                  <span>Technical readout</span>
                  <span className="text-cyan-t">
                    {s.n} / 09
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                  >
                    <h3 className="text-[26px] font-light leading-tight tracking-tight text-starlight sm:text-[30px]">{s.part}</h3>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-telemetry">{s.role}</p>
                    <dl className="mt-6 divide-y divide-[rgba(148,163,184,0.14)] border-y border-hairline">
                      {[
                        ["Band", s.band],
                        ["Bus interface", s.bus],
                        ["Power notes", s.power],
                        ["Placement", s.notes],
                      ].map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[104px_1fr] gap-4 py-3">
                          <dt className="eyebrow !text-[10px] pt-0.5">{k}</dt>
                          <dd className="mono text-[12px] leading-relaxed text-starlight/95">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-hairline bg-[rgba(148,163,184,0.14)]">
                {SUBSYSTEMS.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => select(x.id)}
                    className={cn(
                      "flex items-baseline gap-2 px-3 py-3 text-left transition-colors",
                      selected === x.id ? "bg-cyan-t/10" : "bg-void/90 hover:bg-slate-2",
                    )}
                  >
                    <span className={cn("mono text-[10px]", selected === x.id ? "text-cyan-t" : "text-telemetry")}>{x.n}</span>
                    <span className={cn("mono text-[11px] uppercase tracking-wider", selected === x.id ? "text-starlight" : "text-starlight/75")}>
                      {x.short}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Stage>

        <Reveal className="mt-4">
          <div className="rounded-2xl border border-hairline bg-slate-1/70 p-5 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow">Block schematic · controller bus</span>
              <span className="mono text-[10px] text-telemetry">Selection is shared with the 3D cutaway</span>
            </div>
            <div className="thin-scroll overflow-x-auto">
              <div className="min-w-[620px]">
                <Schematic selected={selected} onSelect={select} />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
