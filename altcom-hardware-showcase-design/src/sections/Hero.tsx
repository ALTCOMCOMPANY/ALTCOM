import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { HeroPlate } from "@/components/Photos";

const BANDS = [
  ["LoRa", "868 MHz"],
  ["UHF", "400–480 MHz"],
  ["Receive", "FM / AM / SW"],
  ["Cellular", "LTE / GSM"],
  ["GNSS", "Multi-constellation"],
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.5 });
  const plateY = useTransform(p, [0, 1], [0, 140]);
  const plateScale = useTransform(p, [0, 1], [1, 0.86]);
  const plateRot = useTransform(p, [0, 1], [0, -2.2]);
  const textY = useTransform(p, [0, 1], [0, -90]);
  const textOpacity = useTransform(p, [0, 0.8], [1, 0.1]);
  const reticleRot = useTransform(p, [0, 1], [0, 80]);
  const reticleScale = useTransform(p, [0, 1], [1, 1.25]);

  return (
    <section id="overview" ref={ref} className="relative min-h-[100svh] scroll-mt-0 overflow-x-clip pb-24 pt-28 lg:pb-32">
      <div className="mx-auto grid max-w-[1440px] items-center gap-x-10 gap-y-10 px-5 sm:px-8 lg:grid-cols-12">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="lg:col-span-7 lg:pr-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <span className="eyebrow">Modular field communicator</span>
            <span className="h-px w-10 bg-[rgba(148,163,184,0.3)]" />
            <span className="mono text-[11px] text-cyan-t">Altcom OS v1.2</span>
          </motion.div>

          <h1 className="text-[clamp(46px,8.2vw,124px)] font-light leading-[0.93] tracking-[-0.035em] text-starlight">
            {["Radio for", "where the"].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-[0.1em]">
              <motion.span
                className="block"
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="serif-accent text-[1.06em] text-cyan-t">grid</span> ends.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7 }}
            className="mt-9 max-w-xl text-[17px] leading-relaxed text-telemetry"
          >
            Altcom is a handheld deck in a single anodized aluminium shell. LoRa mesh, UHF voice, broadcast receive,
            cellular and GNSS sit behind a monochrome E-Ink display, run by an ESP32-S3 under Altcom OS v1.2. Three SMA
            whips on the top-right edge. A flat back. Expansion happens at the edges.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.82 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <a
              href="#chassis"
              className="group inline-flex items-center gap-2.5 rounded-full bg-starlight px-6 py-3.5 text-[14px] font-medium text-void transition-transform hover:-translate-y-0.5"
            >
              Inspect 3D Chassis
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#subsystems"
              className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(148,163,184,0.3)] px-6 py-3.5 text-[14px] text-starlight transition-colors hover:border-cyan-t/70 hover:bg-cyan-t/5"
            >
              Explore Subsystems
            </a>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.05 }}
            className="mt-14 grid max-w-2xl grid-cols-2 gap-x-6 border-t border-hairline sm:grid-cols-5"
          >
            {BANDS.map(([k, v]) => (
              <div key={k} className="border-b border-hairline py-3 sm:border-b-0">
                <dt className="eyebrow !text-[10px]">{k}</dt>
                <dd className="mono mt-1 text-[11.5px] leading-snug text-starlight">{v}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* plate */}
        <div className="relative mx-auto mt-24 w-full max-w-[470px] lg:col-span-5 lg:mt-28 lg:max-w-[500px]">
          <motion.svg
            aria-hidden
            viewBox="-300 -300 600 600"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[135%] w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2"
            style={{ rotate: reticleRot, scale: reticleScale }}
          >
            <circle r="290" fill="none" stroke="rgba(148,163,184,0.16)" />
            <circle r="236" fill="none" stroke="rgba(56,189,248,0.2)" strokeDasharray="1 6" />
            <line x1="-300" x2="-250" y1="0" y2="0" stroke="rgba(148,163,184,0.4)" />
            <line x1="250" x2="300" y1="0" y2="0" stroke="rgba(148,163,184,0.4)" />
            <line y1="-300" y2="-250" x1="0" x2="0" stroke="rgba(148,163,184,0.4)" />
            <line y1="250" y2="300" x1="0" x2="0" stroke="rgba(148,163,184,0.4)" />
            <circle cx="205" cy="-205" r="3.5" fill="#F59E0B" />
          </motion.svg>

          <motion.div
            style={{ y: plateY, scale: plateScale, rotate: plateRot }}
            initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.3, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <HeroPlate />
            <div className="mono mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-telemetry">
              <span>Fig. 01 — Front</span>
              <span>3 × SMA · top right</span>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#chassis"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="mono absolute bottom-6 left-5 hidden items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-telemetry hover:text-starlight sm:left-8 sm:flex"
      >
        Scroll <ArrowDownRight size={14} />
      </motion.a>
    </section>
  );
}
