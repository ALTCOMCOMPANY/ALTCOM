import { NAV_LINKS } from "@/data/os";

export function Footer() {
  return (
    <footer className="relative border-t border-hairline">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <div className="mono text-[13px] tracking-[0.2em] text-starlight">ALTCOM // OS v1.2</div>
            <p className="mono mt-4 max-w-2xl text-[11.5px] leading-relaxed text-telemetry">
              ESP32-S3-N16R8 · LoRa SX1262 · SA818S · Si4735-D60 · SIM7600E-H · GNSS · E-Ink
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="text-[13px] text-telemetry transition-colors hover:text-starlight">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mono mt-12 flex flex-col justify-between gap-2 border-t border-hairline pt-6 text-[10px] uppercase tracking-[0.16em] text-telemetry sm:flex-row">
          <span>Modular field communicator</span>
          <span>3 × SMA · top right · flat back</span>
        </div>
      </div>
    </footer>
  );
}
