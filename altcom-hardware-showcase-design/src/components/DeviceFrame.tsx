import type { ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, FileText, House, Menu } from "lucide-react";
import { ANT_KNURL, ANT_LABELS, ANT_NUT, ANT_RUBBER, ANT_TOTAL, ANT_X } from "@/data/antenna";
import { cn } from "@/utils/cn";

export type DpadDir = "up" | "down" | "left" | "right" | "ok";
export type HwButton = "home" | "menu" | "logs";

/** SVG whip antenna generated from the same profile as the 3D lathe */
export function AntennaSVG({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const W = 26;
  const cx = W / 2;
  const S = 100;
  const H = ANT_TOTAL * S + 2;
  const Y = (y: number) => H - y * S;
  const right = ANT_RUBBER.slice(1).map(([r, y]) => `L${cx + r * S},${Y(y)}`).join(" ");
  const left = [...ANT_RUBBER].slice(1).reverse().map(([r, y]) => `L${cx - r * S},${Y(y)}`).join(" ");
  const d = `M${cx},${Y(0.35)} ${right} ${left} Z`;
  const gid = "antg" + Math.round(Math.random() * 1e6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} style={style} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#050607" />
          <stop offset="0.3" stopColor="#2b2e31" />
          <stop offset="0.5" stopColor="#3a3e42" />
          <stop offset="0.75" stopColor="#15171a" />
          <stop offset="1" stopColor="#060708" />
        </linearGradient>
        <pattern id={gid + "k"} width="2.2" height="4" patternUnits="userSpaceOnUse">
          <rect width="2.2" height="4" fill="#111315" />
          <rect width="1" height="4" fill="#25282b" />
        </pattern>
      </defs>
      <path d={d} fill={`url(#${gid})`} />
      <rect
        x={cx - ANT_KNURL.r * S}
        y={Y(ANT_KNURL.y1)}
        width={ANT_KNURL.r * 2 * S}
        height={(ANT_KNURL.y1 - ANT_KNURL.y0) * S}
        fill={`url(#${gid}k)`}
      />
      <rect
        x={cx - ANT_NUT.r * S}
        y={Y(ANT_NUT.y1)}
        width={ANT_NUT.r * 2 * S}
        height={(ANT_NUT.y1 - ANT_NUT.y0) * S + 1}
        fill="#b99a52"
      />
    </svg>
  );
}

type Props = {
  screen: ReactNode;
  onDpad?: (d: DpadDir) => void;
  onButton?: (b: HwButton) => void;
  interactive?: boolean;
  className?: string;
  /** cap the antenna height to keep compact layouts */
  showLabels?: boolean;
};

const BODY_H = 72.2; // cqw

export function DeviceFrame({ screen, onDpad, onButton, interactive = false, className, showLabels = true }: Props) {
  const press = interactive ? "cursor-pointer active:brightness-90 active:translate-y-[0.15cqw]" : "";
  const btn = (b: HwButton, left: number, label: string, Icon: typeof House) => (
    <div key={b} className="absolute" style={{ left: `${left}%`, top: "76.5%", width: 0, height: 0 }}>
      <i
        className="absolute rounded-full"
        style={{
          width: "0.9cqw",
          height: "0.9cqw",
          left: "-0.45cqw",
          top: "-9.2cqw",
          background: "#f6fbff",
          boxShadow: "0 0 1.2cqw rgba(190,235,255,.9)",
        }}
      />
      <button
        type="button"
        aria-label={label}
        tabIndex={-1}
        onClick={() => interactive && onButton?.(b)}
        className={cn("absolute flex items-center justify-center rounded-full text-[#4b5057] transition-transform", press)}
        style={{
          width: "10.2cqw",
          height: "10.2cqw",
          left: "-5.1cqw",
          top: "-5.1cqw",
          background: "radial-gradient(circle at 35% 28%, #e3e5e8, #b4b8bd 70%, #a3a7ac)",
          boxShadow:
            "inset 0 0.25cqw 0.2cqw rgba(255,255,255,.8), inset 0 -0.3cqw 0.4cqw rgba(0,0,0,.18), 0 0.2cqw 0 rgba(0,0,0,.25), 0 0 0 0.45cqw #a2a6ab, 0 0 0 0.55cqw rgba(0,0,0,.18)",
        }}
      >
        <Icon style={{ width: "4.2cqw", height: "4.2cqw" }} strokeWidth={1.5} />
      </button>
      <span
        className="absolute whitespace-nowrap font-sans text-[#3c4147]"
        style={{ top: "6.6cqw", left: 0, transform: "translateX(-50%)", fontSize: "1.9cqw", letterSpacing: "0.04em" }}
      >
        {label}
      </span>
    </div>
  );

  const arm = (dir: DpadDir, style: React.CSSProperties, Icon?: typeof ChevronUp) => (
    <button
      key={dir}
      type="button"
      tabIndex={-1}
      aria-label={`D-pad ${dir}`}
      onClick={() => interactive && onDpad?.(dir)}
      className={cn("absolute flex items-center justify-center text-[#6a7076]", press)}
      style={style}
    >
      {Icon && <Icon style={{ width: "3.2cqw", height: "3.2cqw" }} strokeWidth={1.4} />}
    </button>
  );

  return (
    <div className={cn("w-full", className)} style={{ containerType: "inline-size" }}>
      <div className="relative" style={{ height: `${BODY_H + 70}cqw` }}>
        {/* antennas — grouped top-right */}
        {ANT_X.map((x, i) => {
          const pct = ((1.8 + x) / 3.6) * 100;
          return (
            <div
              key={i}
              className="absolute"
              style={{ left: `${pct}%`, bottom: `${BODY_H - 0.4}cqw`, transform: "translateX(-50%)" }}
            >
              <AntennaSVG className="block" style={{ width: "7.2cqw", height: "70cqw" }} />
            </div>
          );
        })}

        {/* chassis */}
        <div
          className="absolute bottom-0 left-0 right-0 overflow-hidden"
          style={{
            height: `${BODY_H}cqw`,
            borderRadius: "3cqw",
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 0.18cqw, rgba(0,0,0,.025) 0.18cqw 0.36cqw), linear-gradient(150deg,#d6d9dc 0%, #aeb2b7 55%, #bdc0c4 100%)",
            boxShadow:
              "inset 0 0.35cqw 0.25cqw rgba(255,255,255,.75), inset 0 -0.5cqw 0.7cqw rgba(0,0,0,.2), inset 0.3cqw 0 0.3cqw rgba(255,255,255,.25), 0 4cqw 8cqw rgba(0,0,0,.5)",
          }}
        >
          {showLabels &&
            ANT_LABELS.map((l, i) => (
              <span
                key={l}
                className="absolute font-mono text-[#5a6067]"
                style={{
                  left: `${((1.8 + ANT_X[i]) / 3.6) * 100}%`,
                  top: "0.8cqw",
                  transform: "translateX(-50%)",
                  fontSize: "1.2cqw",
                  letterSpacing: "0.08em",
                  whiteSpace: "nowrap",
                }}
              >
                {l}
              </span>
            ))}

          {/* bezel + screen */}
          <div
            className="absolute"
            style={{
              left: "3.6%",
              top: "4.6%",
              width: "92.8%",
              height: "57.7%",
              background: "linear-gradient(180deg,#0c0e10,#050607)",
              borderRadius: "1.6cqw",
              padding: "2.8cqw 3.3cqw",
              boxShadow: "inset 0 0 0 0.2cqw rgba(255,255,255,.04), 0 0.3cqw 0.4cqw rgba(255,255,255,.5)",
            }}
          >
            {screen}
          </div>

          {/* D-pad */}
          <div
            className="absolute"
            style={{ left: "17.5%", top: "80.8%", width: 0, height: 0 }}
          >
            <div
              className="absolute rounded-full"
              style={{
                width: "26cqw",
                height: "26cqw",
                left: "-13cqw",
                top: "-13cqw",
                background: "radial-gradient(circle, rgba(0,0,0,.14), rgba(0,0,0,0) 68%)",
              }}
            />
            <div className="absolute" style={{ width: "20cqw", height: "20cqw", left: "-10cqw", top: "-10cqw" }}>
              <div
                className="absolute"
                style={{
                  left: "33%",
                  top: 0,
                  width: "34%",
                  height: "100%",
                  borderRadius: "2.2cqw",
                  background: "linear-gradient(90deg,#c4c7cb,#dfe1e4 45%,#b3b7bc)",
                  boxShadow: "inset 0 0.25cqw 0.2cqw rgba(255,255,255,.8), 0 0.4cqw 0.6cqw rgba(0,0,0,.3)",
                }}
              />
              <div
                className="absolute"
                style={{
                  top: "33%",
                  left: 0,
                  height: "34%",
                  width: "100%",
                  borderRadius: "2.2cqw",
                  background: "linear-gradient(180deg,#e0e2e5,#c2c5c9 55%,#b0b4b9)",
                  boxShadow: "inset 0 0.25cqw 0.2cqw rgba(255,255,255,.8), 0 0.4cqw 0.6cqw rgba(0,0,0,.3)",
                }}
              />
              <div
                className="absolute rounded-full"
                style={{
                  left: "38%",
                  top: "38%",
                  width: "24%",
                  height: "24%",
                  background: "radial-gradient(circle at 40% 35%, #b7bbc0, #d5d8db)",
                  boxShadow: "inset 0 0.2cqw 0.3cqw rgba(0,0,0,.25)",
                }}
              />
              {arm("up", { left: "33%", top: 0, width: "34%", height: "33%" }, ChevronUp)}
              {arm("down", { left: "33%", bottom: 0, width: "34%", height: "33%" }, ChevronDown)}
              {arm("left", { left: 0, top: "33%", width: "33%", height: "34%" }, ChevronLeft)}
              {arm("right", { right: 0, top: "33%", width: "33%", height: "34%" }, ChevronRight)}
              {arm("ok", { left: "38%", top: "38%", width: "24%", height: "24%", borderRadius: "50%" })}
            </div>
          </div>

          {btn("home", 70.6, "HOME", House)}
          {btn("menu", 80.8, "MENU", Menu)}
          {btn("logs", 91.1, "LOGS", FileText)}
        </div>
      </div>
    </div>
  );
}
