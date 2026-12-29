import type { CSSProperties, ReactNode } from "react";
import {
  Activity,
  Battery,
  Gauge,
  HardDrive,
  Map as MapIcon,
  Network,
  Radio,
  ScrollText,
  Satellite,
  Settings as SettingsIcon,
  Users,
  Wifi,
} from "lucide-react";
import {
  BUS_HEALTH,
  MENU,
  MESH_MSGS,
  SETTINGS_ROWS,
  SPEC_ITEMS,
  type ScreenId,
} from "@/data/os";
import { cn } from "@/utils/cn";

const ICONS = {
  mesh: Users,
  rf: Radio,
  map: MapIcon,
  telemetry: Activity,
  sensors: Gauge,
  settings: SettingsIcon,
  status: HardDrive,
} as const;

const RAIL: { id: ScreenId; Icon: typeof Radio }[] = [
  { id: "rf", Icon: Radio },
  { id: "mesh", Icon: Users },
  { id: "map", Icon: MapIcon },
  { id: "telemetry", Icon: Activity },
  { id: "settings", Icon: SettingsIcon },
];

const q = (v: number): CSSProperties => ({ width: `${v}cqw`, height: `${v}cqw` });

type Props = {
  screen: ScreenId;
  selected: number;
  settings?: Record<string, number>;
  interactive?: boolean;
  onSelect?: (i: number) => void;
  onOpen?: (i: number) => void;
  onGo?: (s: ScreenId) => void;
  onToggleSetting?: (id: string) => void;
  /** focused row on the Settings screen */
  row?: number;
};

const TITLES: Record<ScreenId, string> = {
  home: "MAIN MENU",
  mesh: "MESH CHAT",
  rf: "RF TOOLS",
  map: "MAP & GEODATA",
  telemetry: "TELEMETRY",
  sensors: "SENSORS",
  settings: "SETTINGS",
  status: "SYSTEM STATUS",
};

export function EInkScreen({
  screen,
  selected,
  settings = { refresh: 0, region: 0, dock: 0 },
  interactive = false,
  onSelect,
  onOpen,
  onGo,
  onToggleSetting,
  row = -1,
}: Props) {
  const clickable = interactive ? "cursor-pointer" : "";
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-paper font-mono text-ink select-none"
      style={{ containerType: "inline-size", aspectRatio: "2.39 / 1" }}
    >
      {/* header */}
      <div
        className="flex items-center justify-between border-b border-ink/80"
        style={{ height: "6.4cqw", padding: "0 1.8cqw", fontSize: "2.5cqw" }}
      >
        <span className="tracking-tight">Altcom OS v1.2</span>
        <span className="flex items-center" style={{ gap: "1.2cqw" }}>
          <Wifi style={q(2.8)} strokeWidth={1.8} />
          <Battery style={q(3.2)} strokeWidth={1.8} />
        </span>
      </div>

      <div className="flex" style={{ height: "calc(100% - 6.4cqw)" }}>
        {/* rail */}
        <div
          className="flex flex-col items-center justify-around border-r border-ink/25"
          style={{ width: "6.6cqw", padding: "1cqw 0" }}
        >
          {RAIL.map(({ id, Icon }) => {
            const active = screen === id;
            return (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                aria-label={TITLES[id]}
                onClick={() => interactive && onGo?.(id)}
                className={cn(
                  "flex items-center justify-center rounded-[0.6cqw]",
                  active ? "bg-ink text-paper" : "text-ink/80",
                  clickable,
                )}
                style={{ width: "4.6cqw", height: "4.6cqw" }}
              >
                <Icon style={q(2.7)} strokeWidth={1.7} />
              </button>
            );
          })}
        </div>

        {/* main */}
        <div className="flex min-w-0 flex-1 flex-col" style={{ padding: "1.2cqw 1.6cqw 1cqw" }}>
          <div
            className="flex items-baseline justify-between border-b border-ink/25"
            style={{ fontSize: "3.1cqw", paddingBottom: "0.6cqw", marginBottom: "1cqw" }}
          >
            <span className="font-medium tracking-wide">{TITLES[screen]}</span>
            {screen !== "home" && (
              <span style={{ fontSize: "1.8cqw" }} className="text-ink/60">
                ESC · home
              </span>
            )}
          </div>

          <div className="min-h-0 flex-1" style={{ fontSize: "2.3cqw" }}>
            {screen === "home" && (
              <div
                className="grid h-full grid-cols-2 grid-rows-4"
                style={{ gap: "0.9cqw" }}
              >
                {MENU.map((m, i) => {
                  const Icon = ICONS[m.id];
                  const sel = i === selected;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      tabIndex={-1}
                      onMouseEnter={() => interactive && onSelect?.(i)}
                      onClick={() => interactive && onOpen?.(i)}
                      className={cn(
                        "flex items-center border border-ink/70 text-left",
                        i === 6 && "col-span-2",
                        sel ? "bg-ink text-paper" : "bg-paper text-ink",
                        clickable,
                      )}
                      style={{ padding: "0 1.2cqw", gap: "1.2cqw", borderRadius: "0.5cqw" }}
                    >
                      <Icon style={q(2.9)} strokeWidth={1.6} />
                      <span className="truncate">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {screen === "mesh" && (
              <div className="flex h-full flex-col" style={{ gap: "1cqw" }}>
                {MESH_MSGS.map((m) => (
                  <div
                    key={m.from}
                    className="flex items-start justify-between border border-ink/60"
                    style={{ padding: "0.9cqw 1.2cqw", borderRadius: "0.5cqw" }}
                  >
                    <div className="min-w-0">
                      <div style={{ fontSize: "1.8cqw" }} className="text-ink/70">
                        {m.from}
                      </div>
                      <div className="truncate">{m.text}</div>
                    </div>
                    <div className="text-right text-ink/75" style={{ fontSize: "1.7cqw", lineHeight: 1.35 }}>
                      <div>SNR {m.snr}</div>
                      <div>RSSI {m.rssi}</div>
                    </div>
                  </div>
                ))}
                <div className="mt-auto text-ink/65" style={{ fontSize: "1.8cqw" }}>
                  CH 0 · 868 MHz · 14 nodes heard · preview data
                </div>
              </div>
            )}

            {screen === "rf" && (
              <div className="flex h-full flex-col" style={{ gap: "1cqw" }}>
                {[
                  ["LoRa SX1262", "868 MHz", "RX idle"],
                  ["UHF SA818S", "433.500 MHz", "SQL open"],
                ].map(([a, b, c]) => (
                  <div
                    key={a}
                    className="flex items-center justify-between border border-ink/60"
                    style={{ padding: "0.9cqw 1.2cqw", borderRadius: "0.5cqw" }}
                  >
                    <span>{a}</span>
                    <span>{b}</span>
                    <span className="text-ink/65" style={{ fontSize: "1.8cqw" }}>
                      {c}
                    </span>
                  </div>
                ))}
                <div
                  className="border border-ink/60"
                  style={{ padding: "0.9cqw 1.2cqw", borderRadius: "0.5cqw" }}
                >
                  <div className="flex justify-between">
                    <span>Si4735 · FM</span>
                    <span>98.40 MHz</span>
                  </div>
                  <div
                    className="relative flex items-end justify-between"
                    style={{ height: "4cqw", marginTop: "0.8cqw" }}
                  >
                    {Array.from({ length: 41 }).map((_, i) => (
                      <span
                        key={i}
                        className="block bg-ink"
                        style={{ width: "0.18cqw", height: i % 5 === 0 ? "2.6cqw" : "1.3cqw" }}
                      />
                    ))}
                    <span
                      className="absolute bottom-0 bg-ink"
                      style={{ left: "41%", width: "0.45cqw", height: "4cqw" }}
                    />
                  </div>
                  <div className="flex justify-between text-ink/60" style={{ fontSize: "1.5cqw" }}>
                    <span>FM</span>
                    <span>AM</span>
                    <span>SW</span>
                  </div>
                </div>
              </div>
            )}

            {screen === "map" && (
              <div className="flex h-full" style={{ gap: "1.2cqw" }}>
                <div
                  className="relative flex-1 border border-ink/60"
                  style={{ borderRadius: "0.5cqw", overflow: "hidden" }}
                >
                  <svg viewBox="0 0 200 80" className="h-full w-full" preserveAspectRatio="none">
                    {[20, 40, 60].map((y) => (
                      <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="#141615" strokeOpacity=".18" />
                    ))}
                    {[50, 100, 150].map((x) => (
                      <line key={x} y1="0" y2="80" x1={x} x2={x} stroke="#141615" strokeOpacity=".18" />
                    ))}
                    <path d="M0 62 C30 40 55 66 90 44 S150 20 200 36" fill="none" stroke="#141615" strokeWidth="1.2" />
                    <path d="M0 70 C40 52 60 74 100 54 S160 34 200 50" fill="none" stroke="#141615" strokeOpacity=".5" />
                    <path d="M0 52 C28 30 50 56 86 34 S146 10 200 26" fill="none" stroke="#141615" strokeOpacity=".5" />
                    <circle cx="104" cy="42" r="5" fill="none" stroke="#141615" strokeWidth="1.4" />
                    <circle cx="104" cy="42" r="1.8" fill="#141615" />
                  </svg>
                </div>
                <div className="flex flex-col justify-center text-ink/85" style={{ width: "21cqw", fontSize: "1.9cqw", lineHeight: 1.5 }}>
                  <div>GNSS 3D FIX</div>
                  <div className="text-ink/60">AT6558R / NEO-M9N</div>
                  <div style={{ marginTop: "0.8cqw" }}>46.8182 N</div>
                  <div>8.2275 E</div>
                  <div className="text-ink/60" style={{ marginTop: "0.8cqw" }}>
                    Tiles · microSD
                  </div>
                </div>
              </div>
            )}

            {screen === "telemetry" && (
              <div className="flex h-full flex-col" style={{ gap: "1cqw" }}>
                <div className="flex justify-between" style={{ fontSize: "2cqw" }}>
                  <span>RSSI −92 dBm</span>
                  <span>SNR +7.5 dB</span>
                  <span>Nodes 14</span>
                </div>
                <div
                  className="flex flex-1 items-end border border-ink/60"
                  style={{ padding: "1cqw 1.2cqw", gap: "0.5cqw", borderRadius: "0.5cqw" }}
                >
                  {[3, 5, 2, 7, 4, 9, 6, 3, 8, 5, 2, 4, 6, 10, 7, 4, 3, 5, 8, 6, 4, 2, 5, 3].map((h, i) => (
                    <span key={i} className="block flex-1 bg-ink" style={{ height: `${h * 8}%` }} />
                  ))}
                </div>
                <div className="text-ink/65" style={{ fontSize: "1.8cqw" }}>
                  Channel activity · last window · preview data
                </div>
              </div>
            )}

            {screen === "sensors" && (
              <div className="grid h-full grid-cols-2 grid-rows-2" style={{ gap: "1cqw" }}>
                {[
                  ["Battery rail", "3.92 V"],
                  ["Li-Po charge", "64 %"],
                  ["Board temp", "21.4 °C"],
                  ["USB-C input", "Idle"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-col justify-center border border-ink/60"
                    style={{ padding: "0 1.4cqw", borderRadius: "0.5cqw" }}
                  >
                    <span className="text-ink/65" style={{ fontSize: "1.8cqw" }}>
                      {k}
                    </span>
                    <span style={{ fontSize: "3.4cqw" }}>{v}</span>
                  </div>
                ))}
              </div>
            )}

            {screen === "settings" && (
              <div className="flex h-full flex-col" style={{ gap: "1cqw" }}>
                {SETTINGS_ROWS.map((r, ri) => {
                  const idx = settings[r.id] ?? 0;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => interactive && onToggleSetting?.(r.id)}
                      className={cn(
                        "flex flex-1 items-center justify-between border text-left",
                        ri === row ? "border-ink bg-ink/10 outline outline-[0.35cqw] outline-ink -outline-offset-[0.35cqw]" : "border-ink/60",
                        clickable,
                      )}
                      style={{ padding: "0 1.4cqw", borderRadius: "0.5cqw" }}
                    >
                      <span>{r.label}</span>
                      <span className="flex" style={{ gap: "0.6cqw" }}>
                        {r.options.map((o, oi) => (
                          <span
                            key={o}
                            className={cn(
                              "border border-ink/70",
                              oi === idx ? "bg-ink text-paper" : "text-ink/70",
                            )}
                            style={{ padding: "0.3cqw 1cqw", borderRadius: "0.4cqw", fontSize: "1.9cqw" }}
                          >
                            {o}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {screen === "status" && (
              <div className="flex h-full flex-col" style={{ gap: "0.9cqw" }}>
                <div className="grid grid-cols-2" style={{ gap: "0.5cqw 2cqw", fontSize: "2cqw" }}>
                  {BUS_HEALTH.map((b) => (
                    <div key={b.k} className="flex justify-between border-b border-dotted border-ink/40">
                      <span>{b.k}</span>
                      <span>{b.v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto text-ink/70" style={{ fontSize: "1.7cqw", lineHeight: 1.45 }}>
                  <div>&gt; 00:00:02 bus scan complete</div>
                  <div>&gt; 00:00:03 gnss fix 3D</div>
                  <div>&gt; 00:00:05 mesh: 14 nodes heard</div>
                </div>
              </div>
            )}
          </div>

          {screen === "home" && (
            <div className="truncate text-ink/65" style={{ fontSize: "1.8cqw", paddingTop: "0.7cqw" }}>
              › {MENU[selected]?.sub}
            </div>
          )}
        </div>

        {/* specifications */}
        <div style={{ width: "26cqw", padding: "1.2cqw 1.4cqw 1.2cqw 0" }}>
          <div
            className="flex h-full flex-col border border-ink/70"
            style={{ padding: "1cqw 1.3cqw", borderRadius: "0.6cqw" }}
          >
            <div style={{ fontSize: "2.4cqw", marginBottom: "0.8cqw" }} className="font-medium">
              Specifications
            </div>
            <div className="flex flex-1 flex-col justify-between" style={{ fontSize: "2cqw", lineHeight: 1.2 }}>
              {SPEC_ITEMS.map((s, i) => {
                const Ic: ReactNode = [
                  <Battery key="b" style={q(3)} strokeWidth={1.7} />,
                  <Satellite key="s" style={q(3)} strokeWidth={1.7} />,
                  <Network key="n" style={q(3)} strokeWidth={1.7} />,
                  <ScrollText key="l" style={q(3)} strokeWidth={1.7} />,
                ][i];
                return (
                  <div key={s.k} className="flex items-center" style={{ gap: "1cqw" }}>
                    {Ic}
                    <div>
                      <div>{s.k}</div>
                      <div className="text-ink/70">{s.v}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
