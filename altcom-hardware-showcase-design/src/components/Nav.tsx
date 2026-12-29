import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/data/os";
import { cn } from "@/utils/cn";

export function Nav() {
  const [active, setActive] = useState("overview");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      let cur = NAV_LINKS[0].id;
      for (const l of NAV_LINKS) {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = l.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
        scrolled || open ? "border-b border-hairline bg-void/70 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <a href="#overview" className="flex items-center gap-3" aria-label="Altcom — top">
          <span className="text-[15px] font-semibold tracking-[0.34em] text-starlight">ALTCOM</span>
          <span className="mono hidden rounded-full border border-hairline bg-slate-1/70 px-2.5 py-[3px] text-[10px] uppercase tracking-[0.14em] text-telemetry sm:inline-flex items-center gap-1.5">
            <i className="h-1.5 w-1.5 rounded-full bg-cyan-t shadow-[0_0_8px_#38BDF8]" />
            OS v1.2
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[13px] transition-colors",
                  active === l.id ? "text-starlight" : "text-telemetry hover:text-starlight",
                )}
              >
                {l.label}
                {active === l.id && <span className="absolute inset-x-3.5 -bottom-[1px] h-px bg-cyan-t" />}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-starlight md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {open && (
        <ul className="border-t border-hairline px-5 pb-4 pt-2 md:hidden">
          {NAV_LINKS.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-hairline py-3 text-[15px] text-starlight"
              >
                <span>{l.label}</span>
                <span className="mono text-[11px] text-telemetry">0{i + 1}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
