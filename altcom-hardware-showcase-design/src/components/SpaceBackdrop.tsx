import { useEffect, useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

type Star = { x: number; y: number; z: number; r: number; p: number; hue: number };

/** Fixed starlight dust with 3 parallax depths + faint orbital coordinate rings */
export function SpaceBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll();
  const sp = useSpring(scrollYProgress, { stiffness: 60, damping: 22, mass: 0.5 });
  const rot = useTransform(sp, [0, 1], [0, 140]);
  const rot2 = useTransform(sp, [0, 1], [0, -90]);
  const drift = useTransform(sp, [0, 1], [0, -240]);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    let w = 0;
    let h = 0;
    let raf = 0;
    let stars: Star[] = [];
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      c.style.width = w + "px";
      c.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(260, (w * h) / 6500));
      stars = Array.from({ length: n }, () => {
        const z = [0.25, 0.55, 1][Math.floor(Math.random() * 3)];
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.35 + z * 0.75 * Math.random() + 0.15,
          p: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.9 ? 1 : 0,
        };
      });
    };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / w - 0.5;
      mouse.ty = e.clientY / h - 0.5;
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const sy = window.scrollY;
      for (const s of stars) {
        const y = (((s.y - sy * s.z * 0.16 - mouse.y * 22 * s.z) % h) + h) % h;
        const x = (((s.x - mouse.x * 30 * s.z + t * 0.002 * s.z) % w) + w) % w;
        const tw = reduce ? 0.7 : 0.55 + 0.45 * Math.sin(t * 0.0008 * (0.6 + s.z) + s.p);
        ctx.globalAlpha = (0.18 + 0.55 * s.z) * tw;
        ctx.fillStyle = s.hue ? "#bfe6ff" : "#f3f6fc";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px 700px at 82% -10%, rgba(56,189,248,0.07), transparent 60%), radial-gradient(900px 600px at -5% 55%, rgba(245,158,11,0.035), transparent 60%), #05070C",
        }}
      />
      {/* orbital coordinate rings */}
      <motion.svg
        className="absolute -right-[22vmax] top-[6vh] h-[96vmax] w-[96vmax] max-w-none opacity-[0.55]"
        viewBox="-500 -500 1000 1000"
        style={{ rotate: rot, y: drift }}
      >
        <circle r="480" fill="none" stroke="rgba(148,163,184,0.14)" />
        <circle r="360" fill="none" stroke="rgba(148,163,184,0.1)" strokeDasharray="2 7" />
        <circle r="240" fill="none" stroke="rgba(56,189,248,0.14)" />
        {Array.from({ length: 72 }).map((_, i) => {
          const a = (i * 5 * Math.PI) / 180;
          const l = i % 6 === 0 ? 16 : 7;
          return (
            <line
              key={i}
              x1={Math.cos(a) * 480}
              y1={Math.sin(a) * 480}
              x2={Math.cos(a) * (480 - l)}
              y2={Math.sin(a) * (480 - l)}
              stroke="rgba(148,163,184,0.28)"
            />
          );
        })}
        <circle cx="480" cy="0" r="3.5" fill="#38BDF8" />
      </motion.svg>
      <motion.svg
        className="absolute -left-[30vmax] top-[55vh] h-[70vmax] w-[70vmax] max-w-none opacity-40"
        viewBox="-500 -500 1000 1000"
        style={{ rotate: rot2 }}
      >
        <circle r="470" fill="none" stroke="rgba(148,163,184,0.1)" />
        <circle r="320" fill="none" stroke="rgba(245,158,11,0.1)" strokeDasharray="1 9" />
        <circle cx="-470" cy="0" r="3" fill="#F59E0B" />
      </motion.svg>
      <canvas ref={ref} className="absolute inset-0" />
    </div>
  );
}
