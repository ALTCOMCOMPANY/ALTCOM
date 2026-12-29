export type Subsystem = {
  id: string;
  n: string;
  short: string;
  part: string;
  role: string;
  band: string;
  bus: string;
  power: string;
  notes: string;
  /** hotspot / camera focus position in model space */
  pos: [number, number, number];
};

export const SUBSYSTEMS: Subsystem[] = [
  {
    id: "mcu",
    n: "01",
    short: "MCU",
    part: "ESP32-S3-WROOM-1-N16R8",
    role: "System controller. Runs Altcom OS, drives the E-Ink panel and arbitrates every peripheral bus.",
    band: "2.4 GHz Wi-Fi / BLE (on-module antenna)",
    bus: "SPI · UART · I²S · I²C controller",
    power: "Dual-core 240 MHz. 16 MB flash, 8 MB PSRAM. Light-sleep between display refreshes.",
    notes: "Hosts the UI loop, the Meshtastic stack and the log writer. Peripheral rails are switched from here.",
    pos: [-1.15, 0.78, 0.12],
  },
  {
    id: "lora",
    n: "02",
    short: "LoRa",
    part: "LoRa SX1262 · Ebyte E22-900M22S",
    role: "Decentralised off-grid messaging and geodata over a Meshtastic mesh.",
    band: "868 MHz ISM",
    bus: "SPI + DIO / BUSY / RESET",
    power: "Receive current is low enough to idle the node on-air for long stretches; transmit is the budgeted event.",
    notes: "Feeds SMA ANT-1. Node messages with SNR / RSSI surface in Mesh Chat and Telemetry.",
    pos: [-0.45, 0.55, 0.1],
  },
  {
    id: "uhf",
    n: "03",
    short: "UHF",
    part: "NiceRF SA818S",
    role: "Analog UHF voice transceiver for short-range simplex and repeater work.",
    band: "UHF 400–480 MHz",
    bus: "UART control · analog audio in / out",
    power: "Highest RF transmit draw on the board. Keyed only on demand from the RF Tools screen.",
    notes: "Own whip (ANT-2), separated in layout from the LoRa path and the receiver.",
    pos: [0.35, 0.62, 0.12],
  },
  {
    id: "rx",
    n: "04",
    short: "RX",
    part: "Silicon Labs Si4735-D60",
    role: "Broadcast receiver. Receive-only monitoring of FM, AM and shortwave.",
    band: "FM / AM / SW",
    bus: "I²C control · analog audio out",
    power: "Receive-only, so no transmit burst. Muted and powered down when the tuner is closed.",
    notes: "Audio is routed to the PAM8403 stage. Tuner UI lives under RF Tools.",
    pos: [1.35, 0.8, 0.08],
  },
  {
    id: "cell",
    n: "05",
    short: "LTE",
    part: "SIMCom SIM7600E-H",
    role: "Cellular data and fallback link where a network exists.",
    band: "LTE / GSM · Nano-SIM",
    bus: "UART",
    power: "Transmit bursts need a stiff local rail. The module is held off until the link is requested.",
    notes: "Nano-SIM slot sits beside the module. Cellular and receive paths are kept apart on the board.",
    pos: [0.85, 0.0, 0.12],
  },
  {
    id: "gnss",
    n: "06",
    short: "GNSS",
    part: "AT6558R / u-blox NEO-M9N",
    role: "Multi-constellation satellite positioning for the Map & Geodata screen and mesh position reports.",
    band: "GNSS L1 · ceramic patch",
    bus: "UART · 1PPS",
    power: "Continuous tracking is the largest idle draw; the OS duty-cycles the fix when the map is closed.",
    notes: "Patch antenna sits on the board near the left edge, away from the three radio feedlines.",
    pos: [-1.1, 0.15, 0.1],
  },
  {
    id: "audio",
    n: "07",
    short: "AUDIO",
    part: "PAM8403 + 3W 4Ω speaker",
    role: "Class-D amplifier driving a 3 W, 4 Ω dynamic speaker for UHF voice, receiver audio and alerts.",
    band: "Audio baseband",
    bus: "Analog in · speaker out",
    power: "Class-D keeps amp heat low. Mute line from the MCU removes idle hiss.",
    notes: "Speaker breathes through the perforations on the bottom edge.",
    pos: [-1.05, -0.5, 0.1],
  },
  {
    id: "sd",
    n: "08",
    short: "STORAGE",
    part: "MicroSD TF-Card Shield",
    role: "Offline map tiles, telemetry logs and configuration storage.",
    band: "—",
    bus: "SPI",
    power: "Powered only during reads and writes; logs are buffered in PSRAM and flushed in blocks.",
    notes: "Feeds Map & Geodata and the System Logs view.",
    pos: [1.1, -0.65, 0.1],
  },
  {
    id: "power",
    n: "09",
    short: "POWER",
    part: "Li-Po + USB-C + dual 4-ch pogo docks",
    role: "Single Li-Po cell, USB Type-C charging and two 4-channel gold-plated pogo-pin docks for modular edge expansion.",
    band: "—",
    bus: "Power rail · dock channels",
    power: "USB Type-C on the bottom edge. Docks sit on the bottom and right edges so the back plate stays flat.",
    notes: "Dock channel assignment is defined by the expansion module; the OS auto-detects on attach.",
    pos: [0.0, -0.35, 0.14],
  },
];

export const SUBSYSTEM_BY_ID = Object.fromEntries(SUBSYSTEMS.map((s) => [s.id, s]));
