import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/utils/cn";

export function Reveal({
  children,
  delay = 0,
  className,
  y = 28,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-linked "camera dolly": panel scales/settles as it enters the frame */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const scale = useTransform(p, [0, 1], [0.94, 1]);
  const y = useTransform(p, [0, 1], [70, 0]);
  const opacity = useTransform(p, [0, 0.55], [0.15, 1]);
  return (
    <motion.div ref={ref} style={{ scale, y, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

export function SectionHead({
  id,
  index,
  eyebrow,
  title,
  children,
  className,
}: {
  id?: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div id={id} className={cn("scroll-mt-24", className)}>
      <Reveal>
        <div className="mb-6 flex items-center gap-4">
          <span className="mono text-[11px] text-cyan-t">{index}</span>
          <span className="h-px w-12 bg-hairline" style={{ background: "rgba(148,163,184,0.3)" }} />
          <span className="eyebrow">{eyebrow}</span>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="max-w-4xl text-[clamp(34px,5vw,68px)] font-light leading-[1] tracking-[-0.025em] text-starlight">
          {title}
        </h2>
      </Reveal>
      {children && (
        <Reveal delay={0.16}>
          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-telemetry">{children}</p>
        </Reveal>
      )}
    </div>
  );
}
