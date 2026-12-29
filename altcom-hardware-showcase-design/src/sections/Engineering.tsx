import type { ReactNode } from "react";
import { Reveal, SectionHead } from "@/components/Motion";

const mono = "IBM Plex Mono, monospace";

function RefreshDiagram() {
  const rows = [
    { y: 36, label: "STANDBY", note: "image held, drive stopped", pulses: [] as [number, number][] },
    { y: 92, label: "PARTIAL", note: "region update, brief", pulses: [[70, 14], [150, 14], [230, 14]] as [number, number][] },
    { y: 148, label: "FULL CLEAR", note: "flash cycle, resets ghosting", pulses: [[250, 44]] as [number, number][] },
  ];
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="Qualitative refresh activity: standby is flat, partial refresh is short, full clear is long">
      <g fontFamily={mono} fontSize={9}>
        {rows.map((r) => (
          <g key={r.label}>
            <text x={0} y={r.y - 12} fill="#8E9BB0" letterSpacing="0.12em">{r.label}</text>
            <text x={360} y={r.y - 12} fill="#556075" textAnchor="end">{r.note}</text>
            <line x1={0} x2={360} y1={r.y + 18} y2={r.y + 18} stroke="rgba(148,163,184,0.25)" />
            {r.pulses.map(([x, w], i) => (
              <rect key={i} x={x} y={r.y + 18 - (r.label === "FULL CLEAR" ? 20 : 14)} width={w} height={r.label === "FULL CLEAR" ? 20 : 14}
                fill={r.label === "FULL CLEAR" ? "#F59E0B" : "#38BDF8"} opacity={0.85} />
            ))}
          </g>
        ))}
        <text x={0} y={186} fill="#556075">Illustrative shape only — not measured data</text>
      </g>
    </svg>
  );
}

function RfDiagram() {
  const ants = [
    { x: 196, t: "ANT-1", s: "LoRa 868 MHz" },
    { x: 246, t: "ANT-2", s: "UHF 400–480" },
    { x: 296, t: "ANT-3", s: "LTE · receive" },
  ];
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="Top edge with three antennas grouped at the right, grip zone bottom-left">
      <g fontFamily={mono} fontSize={9}>
        <rect x={20} y={92} width={320} height={90} rx={8} fill="rgba(17,23,38,0.9)" stroke="rgba(148,163,184,0.3)" />
        <rect x={32} y={102} width={296} height={46} rx={3} fill="none" stroke="rgba(148,163,184,0.25)" />
        <text x={180} y={129} fill="#556075" textAnchor="middle" letterSpacing="0.14em">E-INK</text>
        {ants.map((a) => (
          <g key={a.t}>
            <rect x={a.x - 5} y={22} width={10} height={70} rx={5} fill="#0b0c0e" stroke="rgba(148,163,184,0.5)" />
            <circle cx={a.x} cy={92} r={3} fill="#c8a24a" />
            <text x={a.x} y={14} fill="#F3F6FC" textAnchor="middle" fontSize={8.5}>{a.t}</text>
          </g>
        ))}
        {ants.map((a) => (
          <text key={a.t + "s"} x={a.x} y={162} fill="#38BDF8" textAnchor="middle" fontSize={8}>{a.s.split(" ")[0]}</text>
        ))}
        <ellipse cx={72} cy={164} rx={34} ry={12} fill="none" stroke="#F59E0B" strokeDasharray="3 3" />
        <text x={72} y={167} fill="#F59E0B" textAnchor="middle" fontSize={8}>GRIP · D-PAD</text>
        <path d="M52 62 H150" stroke="rgba(148,163,184,0.3)" strokeDasharray="2 4" />
        <text x={100} y={56} fill="#556075" textAnchor="middle">RF-quiet side</text>
      </g>
    </svg>
  );
}

function EdgeDiagram() {
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="Two pogo docks on the bottom and right edges; back plate flat">
      <g fontFamily={mono} fontSize={9}>
        {/* front-ish body */}
        <rect x={30} y={20} width={210} height={130} rx={9} fill="rgba(17,23,38,0.9)" stroke="rgba(148,163,184,0.3)" />
        {/* right edge dock */}
        <rect x={236} y={64} width={8} height={44} rx={4} fill="#0b0c0e" stroke="#d2d6da" />
        {[72, 82, 92, 102].map((y) => <circle key={y} cx={244} cy={y} r={2.2} fill="#dcae3c" />)}
        <path d="M244 86 H300" stroke="#F59E0B" strokeWidth={1} />
        <text x={304} y={89} fill="#F59E0B">RIGHT DOCK</text>
        <text x={304} y={101} fill="#8E9BB0">4-ch · Au</text>
        {/* bottom edge dock */}
        <rect x={130} y={146} width={56} height={8} rx={4} fill="#0b0c0e" stroke="#d2d6da" />
        {[142, 152, 162, 172].map((x) => <circle key={x} cx={x + 3} cy={150} r={2.2} fill="#dcae3c" />)}
        <path d="M158 154 V174" stroke="#F59E0B" strokeWidth={1} />
        <text x={158} y={186} fill="#F59E0B" textAnchor="middle">BOTTOM DOCK · USB-C</text>
        <text x={135} y={90} fill="#556075" textAnchor="middle" letterSpacing="0.14em">BACK: FLAT</text>
        {[[44, 34], [226, 34], [44, 136], [226, 136]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3} fill="none" stroke="#8E9BB0" />)}
      </g>
    </svg>
  );
}

function Card({
  n,
  title,
  diagram,
  children,
  bullets,
  delay,
}: {
  n: string;
  title: string;
  diagram: ReactNode;
  children: ReactNode;
  bullets: string[];
  delay: number;
}) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="flex h-full flex-col rounded-2xl border border-hairline bg-slate-1/75 p-6 sm:p-7">
        <div className="mono mb-5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-telemetry">
          <span className="text-cyan-t">{n}</span>
          <span>Engineering note</span>
        </div>
        <div className="mb-6 rounded-lg border border-hairline bg-void/60 p-4">{diagram}</div>
        <h3 className="text-[22px] font-light leading-snug tracking-tight text-starlight">{title}</h3>
        <p className="mt-3 text-[14.5px] leading-relaxed text-telemetry">{children}</p>
        <ul className="mt-5 space-y-2.5 border-t border-hairline pt-5">
          {bullets.map((b) => (
            <li key={b} className="mono flex gap-3 text-[11.5px] leading-relaxed text-starlight/90">
              <span className="mt-[7px] h-px w-3 shrink-0 bg-cyan-t" />
              {b}
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  );
}

export function Engineering() {
  return (
    <section id="architecture" className="relative scroll-mt-20 py-24 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <SectionHead
          index="05"
          eyebrow="Orbital field architecture"
          title={
            <>
              Three decisions that shape the <span className="serif-accent text-cyan-t">whole</span> device.
            </>
          }
        >
          Power, RF and expansion are settled at the chassis level, not patched in later. These are the reasons the
          deck looks the way it does.
        </SectionHead>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          <Card
            n="A"
            title="E-Ink power & refresh budget"
            diagram={<RefreshDiagram />}
            delay={0}
            bullets={[
              "Standby: zero static draw — the panel holds the image with the drive off.",
              "Partial refresh for menu moves; full-clear cycle on a schedule to reset ghosting.",
              "Mode is a Settings choice in OS v1.2: Partial or Full.",
            ]}
          >
            An electrophoretic panel only costs energy when it changes. The firmware treats every refresh as a budgeted
            event and lets the ESP32-S3 sleep between them.
          </Card>
          <Card
            n="B"
            title="Multi-band RF coexistence"
            diagram={<RfDiagram />}
            delay={0.08}
            bullets={[
              "Triple SMA on the top-right edge: ANT-1 LoRa 868, ANT-2 UHF 400–480, ANT-3 cellular / receive.",
              "Whips sit away from the grip, so the antennas stay clear of your hand.",
              "Separate whips keep the LoRa, UHF and receiver paths isolated, with no shared antenna.",
            ]}
          >
            Four radios share one slab. Keeping the antennas together on one edge keeps feedlines short; keeping them
            apart on the board is how a transmitter stays out of a receiver.
          </Card>
          <Card
            n="C"
            title="Modular edge expansion"
            diagram={<EdgeDiagram />}
            delay={0.16}
            bullets={[
              "Dual 4-channel gold-plated pogo-pin docks: one on the bottom edge, one on the right.",
              "USB Type-C sits beside the bottom dock; the speaker breathes through the same edge.",
              "Back plate stays completely flat — four corner screws, nothing else.",
            ]}
          >
            Add-ons attach at the edges, so the back never grows a bump. The OS detects a module when it docks and
            can be told to ignore it in Settings.
          </Card>
        </div>
      </div>
    </section>
  );
}
