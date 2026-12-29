import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Keyboard } from "lucide-react";
import { SectionHead, Reveal, Stage } from "@/components/Motion";
import { DeviceFrame, type DpadDir, type HwButton } from "@/components/DeviceFrame";
import { EInkScreen } from "@/components/EInkScreen";
import { MENU, SETTINGS_ROWS, type ScreenId } from "@/data/os";
import { cn } from "@/utils/cn";

const ORDER: ScreenId[] = MENU.map((m) => m.id);

export function OSPreview() {
  const [screen, setScreen] = useState<ScreenId>("home");
  const [sel, setSel] = useState(0);
  const [settings, setSettings] = useState<Record<string, number>>({ refresh: 0, region: 0, dock: 0 });
  const [row, setRow] = useState(0);
  const [flash, setFlash] = useState(0);
  const [focused, setFocused] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const full = settings.refresh === 1;

  const go = useCallback(
    (next: ScreenId) => {
      if (next === screen) return;
      setFlash((n) => n + 1);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setScreen(next), full ? 240 : 120);
    },
    [screen, full],
  );

  const open = useCallback(
    (i: number) => {
      setSel(i);
      go(ORDER[i]);
    },
    [go],
  );

  const toggle = useCallback((id: string) => {
    const r = SETTINGS_ROWS.find((x) => x.id === id);
    if (!r) return;
    setSettings((s) => ({ ...s, [id]: ((s[id] ?? 0) + 1) % r.options.length }));
  }, []);

  const dpad = useCallback(
    (d: DpadDir) => {
      if (screen === "home") {
        if (d === "ok") return open(sel);
        setSel((i) => {
          if (d === "up") return i === 6 ? 4 : Math.max(i - 2, 0);
          if (d === "down") return i >= 4 ? 6 : i + 2;
          if (d === "left") return i % 2 === 1 ? i - 1 : i;
          return i % 2 === 0 && i < 6 ? i + 1 : i;
        });
      } else if (screen === "settings") {
        if (d === "up") setRow((r) => Math.max(0, r - 1));
        else if (d === "down") setRow((r) => Math.min(SETTINGS_ROWS.length - 1, r + 1));
        else if (d === "ok" || d === "left" || d === "right") toggle(SETTINGS_ROWS[row].id);
      } else if (d === "left") {
        go("home");
      }
    },
    [screen, sel, row, open, toggle, go],
  );

  const button = useCallback(
    (b: HwButton) => {
      if (b === "home") go("home");
      else if (b === "logs") go("status");
      else {
        // MENU steps through the sections in order
        const cur = screen === "home" ? sel : ORDER.indexOf(screen);
        open((cur + 1) % ORDER.length);
      }
    },
    [go, open, screen, sel],
  );

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, DpadDir> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      Enter: "ok",
    };
    if (map[e.key]) {
      e.preventDefault();
      dpad(map[e.key]);
    } else if (e.key === "Escape" || e.key === "Backspace") {
      e.preventDefault();
      go("home");
    }
  };

  const screenNode = (
    <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: 3 }}>
      <EInkScreen
        screen={screen}
        selected={sel}
        settings={settings}
        row={row}
        interactive
        onSelect={setSel}
        onOpen={open}
        onGo={go}
        onToggleSetting={(id) => {
          setRow(SETTINGS_ROWS.findIndex((r) => r.id === id));
          toggle(id);
        }}
      />
      {flash > 0 && (
        <div
          key={flash}
          aria-hidden
          className={cn("pointer-events-none absolute inset-0", full ? "eink-flash" : "eink-flash-soft")}
        />
      )}
    </div>
  );

  return (
    <section id="os" className="relative scroll-mt-20 py-24 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <SectionHead
          index="04"
          eyebrow="Altcom OS v1.2"
          title={
            <>
              A screen that holds still, <span className="serif-accent text-cyan-t">and says what it knows</span>.
            </>
          }
        >
          A faithful preview of the E-Ink UI inside the real chassis proportions. Click the screen, press the D-pad and
          HOME / MENU / LOGS, or focus the device and use the arrow keys, Enter and Esc. Each change runs an e-paper
          refresh; switch Settings to Full to see the clearing flash.
        </SectionHead>

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-12">
          <Reveal className="order-2 lg:order-1 lg:col-span-5 lg:pt-10">
            <div className="eyebrow mb-4">Menu map</div>
            <ol className="divide-y divide-[rgba(148,163,184,0.14)] border-y border-hairline">
              {MENU.map((m, i) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      open(i);
                      root.current?.focus({ preventScroll: true });
                    }}
                    className={cn(
                      "group flex w-full items-baseline gap-4 py-3.5 text-left transition-colors",
                      screen === m.id ? "text-starlight" : "text-telemetry hover:text-starlight",
                    )}
                  >
                    <span className={cn("mono text-[11px]", screen === m.id ? "text-cyan-t" : "")}>0{i + 1}</span>
                    <span className="flex-1">
                      <span className="block text-[16px] text-starlight">{m.label}</span>
                      <span className="mono mt-0.5 block text-[11px]">{m.sub}</span>
                    </span>
                    <span
                      className={cn(
                        "mono text-[10px] uppercase tracking-widest transition-opacity",
                        screen === m.id ? "text-cyan-t opacity-100" : "opacity-0 group-hover:opacity-60",
                      )}
                    >
                      Open
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-hairline bg-[rgba(148,163,184,0.14)]">
              {[
                ["D-pad / ↑↓←→", "Move · Enter selects"],
                ["HOME", "Main menu"],
                ["MENU", "Next section"],
                ["LOGS", "System Status + log tail"],
                ["Esc", "Back to menu"],
                ["Refresh", full ? "Full-clear flash" : "Partial update"],
              ].map(([k, v]) => (
                <div key={k} className="bg-void/90 p-3">
                  <div className="mono text-[10.5px] text-cyan-t">{k}</div>
                  <div className="mt-1 text-[12px] leading-snug text-telemetry">{v}</div>
                </div>
              ))}
            </div>
            <p className="mono mt-4 text-[10.5px] leading-relaxed text-telemetry">
              Screen content is simulated preview data. Radios, GNSS and sensors are not connected to this page.
            </p>
          </Reveal>

          <Stage className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative mx-auto w-full max-w-[560px] pt-6">
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[55%] h-[90%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: "radial-gradient(closest-side, rgba(56,189,248,0.10), transparent)" }}
              />
              <div
                ref={root}
                tabIndex={0}
                role="application"
                aria-label="Altcom OS v1.2 interactive device. Use arrow keys, Enter and Escape."
                onKeyDown={onKey}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="relative rounded-3xl outline-none"
              >
                <DeviceFrame screen={screenNode} interactive onDpad={dpad} onButton={button} />
                <div
                  className={cn(
                    "mono absolute -bottom-2 left-1/2 flex -translate-x-1/2 translate-y-full items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors",
                    focused ? "border-cyan-t/60 text-cyan-t" : "border-hairline text-telemetry",
                  )}
                >
                  <Keyboard size={12} />
                  {focused ? "Keyboard active · ↑↓←→ Enter Esc" : "Click the device to enable keys"}
                </div>
              </div>
              <div className="h-14" />
            </div>
          </Stage>
        </div>
      </div>
    </section>
  );
}
