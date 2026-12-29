/** Vector stand-in for sides.jpg — same 896×1200 layout, same hardware geometry. */
const body = "url(#metal)";

function Ant({ x, y0, y1, w = 30 }: { x: number; y0: number; y1: number; w?: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y0} width={w} height={y1 - y0 - 12} rx={w / 2} fill="url(#rubber)" />
      <rect x={x - w / 2 - 1} y={y1 - 46} width={w + 2} height={34} fill="#17191b" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={x - w / 2 + 2 + i * ((w - 4) / 8)} y={y1 - 44} width={1.4} height={30} fill="#2e3236" />
      ))}
      <rect x={x - 11} y={y1 - 12} width={22} height={12} fill="#b99a52" />
    </g>
  );
}

export function SheetFallback() {
  const tiles = ["Mesh Chat", "RF Tools", "Map & Geodata", "Telemetry", "Sensors", "Settings"];
  return (
    <svg viewBox="0 0 896 1200" className="h-full w-full" role="img" aria-label="Altcom five-view reference sheet (vector)">
      <defs>
        <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9dcdf" />
          <stop offset="0.55" stopColor="#b3b7bc" />
          <stop offset="1" stopColor="#c2c5c9" />
        </linearGradient>
        <linearGradient id="rubber" x1="0" x2="1">
          <stop offset="0" stopColor="#060708" />
          <stop offset="0.4" stopColor="#32363a" />
          <stop offset="1" stopColor="#0a0b0c" />
        </linearGradient>
        <radialGradient id="bg" cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#eceeef" />
          <stop offset="1" stopColor="#d9dcde" />
        </radialGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect width="896" height="1200" fill="url(#bg)" />

      {/* LEFT */}
      <Ant x={117} y0={48} y1={347} w={30} />
      <rect x={85} y={347} width={63} height={293} rx={9} fill={body} filter="url(#sh)" />
      <rect x={144} y={548} width={7} height={22} rx={2} fill="#9a9ea4" />
      <rect x={144} y={578} width={7} height={22} rx={2} fill="#9a9ea4" />

      {/* FRONT — antennas grouped top-right */}
      {[506, 565, 623].map((x) => (
        <Ant key={x} x={x} y0={52} y1={350} w={30} />
      ))}
      <rect x={238} y={348} width={420} height={292} rx={14} fill={body} filter="url(#sh)" />
      <rect x={248} y={358} width={400} height={177} rx={8} fill="#08090a" />
      <rect x={262} y={368} width={372} height={158} fill="#E6E8E3" />
      <g fontFamily="IBM Plex Mono, monospace" fill="#141615">
        <text x={268} y={382} fontSize={10}>Altcom OS v1.2</text>
        <line x1={262} x2={634} y1={388} y2={388} stroke="#141615" strokeOpacity={0.7} />
        <text x={292} y={408} fontSize={13}>MAIN MENU</text>
        {tiles.map((t, i) => {
          const x = 292 + (i % 2) * 118;
          const y = 416 + Math.floor(i / 2) * 25;
          return (
            <g key={t}>
              <rect x={x} y={y} width={113} height={21} rx={3} fill={i === 0 ? "#141615" : "none"} stroke="#141615" />
              <text x={x + 10} y={y + 14} fontSize={9} fill={i === 0 ? "#E6E8E3" : "#141615"}>{t}</text>
            </g>
          );
        })}
        <rect x={292} y={491} width={231} height={21} rx={3} fill="none" stroke="#141615" />
        <text x={302} y={505} fontSize={9}>System Status</text>
        <rect x={534} y={394} width={96} height={124} rx={4} fill="none" stroke="#141615" />
        <text x={541} y={410} fontSize={9}>Specifications</text>
        {["Battery 64%", "GNSS Fix 3D", "Network 14", "System Logs Ready"].map((l, i) => (
          <text key={l} x={541} y={436 + i * 25} fontSize={8}>{l}</text>
        ))}
      </g>
      {/* d-pad */}
      <g transform="translate(311 584)" fill="#c9ccd0" stroke="#9da1a6">
        <rect x={-14} y={-40} width={28} height={80} rx={9} />
        <rect x={-40} y={-14} width={80} height={28} rx={9} />
      </g>
      {[534, 577.5, 620.7].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={554} r={2} fill="#fff" />
          <circle cx={x} cy={583} r={19} fill="#c4c7cb" stroke="#9da1a6" />
          <text x={x} y={620} textAnchor="middle" fontSize={9} fontFamily="Inter Tight, sans-serif" fill="#3c4147">
            {["HOME", "MENU", "LOGS"][i]}
          </text>
        </g>
      ))}

      {/* RIGHT */}
      <Ant x={779} y0={48} y1={347} w={30} />
      <rect x={748} y={347} width={62} height={293} rx={9} fill={body} filter="url(#sh)" />
      <rect x={768} y={450} width={22} height={86} rx={11} fill="#0b0c0e" stroke="#c9ccd0" />
      {[468, 483, 498, 513].map((y) => (
        <circle key={y} cx={779} cy={y} r={4.5} fill="#dcae3c" />
      ))}

      {/* BOTTOM */}
      <rect x={238} y={715} width={420} height={57} rx={8} fill={body} filter="url(#sh)" />
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={299 + (i % 10) * 7.5} cy={738 + Math.floor(i / 10) * 7} r={1.6} fill="#2a2d31" />
      ))}
      <rect x={430} y={735} width={34} height={14} rx={7} fill="#0a0b0c" />
      <rect x={516} y={728} width={90} height={26} rx={13} fill="#0b0c0e" stroke="#d2d6da" />
      {[532, 551, 570, 590].map((x) => (
        <circle key={x} cx={x} cy={741} r={4.5} fill="#dcae3c" />
      ))}

      {/* BACK — flat plate, corner screws only */}
      <rect x={238} y={848} width={420} height={277} rx={14} fill={body} filter="url(#sh)" />
      {[
        [258, 868],
        [638, 868],
        [258, 1105],
        [638, 1105],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={8} fill="#8b9097" stroke="#6c7076" />
          <path d={`M${x - 4} ${y} H${x + 4} M${x} ${y - 4} V${y + 4}`} stroke="#3a3e43" strokeWidth={1.4} />
        </g>
      ))}

      <g fontFamily="Inter Tight, sans-serif" fontSize={22} fill="#1f2326" textAnchor="middle">
        <text x={117} y={678}>Left Side</text>
        <text x={448} y={678}>Front View</text>
        <text x={779} y={678}>Right Side</text>
        <text x={448} y={812}>Bottom Side</text>
        <text x={448} y={1160}>Back Side</text>
      </g>
    </svg>
  );
}
