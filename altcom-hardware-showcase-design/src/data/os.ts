export type ScreenId =
  | "home"
  | "mesh"
  | "rf"
  | "map"
  | "telemetry"
  | "sensors"
  | "settings"
  | "status";

export type MenuItem = {
  id: Exclude<ScreenId, "home">;
  label: string;
  sub: string;
};

export const MENU: MenuItem[] = [
  { id: "mesh", label: "Mesh Chat", sub: "868 MHz LoRa · Meshtastic" },
  { id: "rf", label: "RF Tools", sub: "LoRa · UHF · FM/AM/SW" },
  { id: "map", label: "Map & Geodata", sub: "GNSS fix · microSD tiles" },
  { id: "telemetry", label: "Telemetry", sub: "Link budget · channels" },
  { id: "sensors", label: "Sensors", sub: "Environment · battery rail" },
  { id: "settings", label: "Settings", sub: "Refresh · region · docks" },
  { id: "status", label: "System Status", sub: "Bus health · logs" },
];

export const SPEC_ITEMS = [
  { k: "Battery", v: "64%" },
  { k: "GNSS Fix", v: "3D" },
  { k: "Network", v: "14" },
  { k: "System Logs", v: "Ready" },
] as const;

export const BUS_HEALTH = [
  { k: "ESP32-S3", v: "OK" },
  { k: "SX1262", v: "OK" },
  { k: "SA818S", v: "OK" },
  { k: "Si4735", v: "OK" },
  { k: "SIM7600E-H", v: "OK" },
  { k: "GNSS", v: "3D FIX" },
  { k: "microSD", v: "OK" },
  { k: "Li-Po", v: "64%" },
];

export const MESH_MSGS = [
  { from: "RIDGE-02", text: "Col reached. Clear to proceed.", snr: "+7.5", rssi: "-92" },
  { from: "BASE", text: "Copy. Next check-in 16:00.", snr: "+5.0", rssi: "-101" },
  { from: "WADI-11", text: "Position posted.", snr: "+2.25", rssi: "-108" },
];

export const SETTINGS_ROWS = [
  { id: "refresh", label: "E-Ink refresh", options: ["Partial", "Full"] },
  { id: "region", label: "LoRa region", options: ["EU868", "EU868 · alt"] },
  { id: "dock", label: "Pogo-dock auto-detect", options: ["On", "Off"] },
] as const;

export const NAV_LINKS = [
  { id: "overview", label: "Overview" },
  { id: "chassis", label: "3D Chassis" },
  { id: "subsystems", label: "Subsystems" },
  { id: "os", label: "OS v1.2" },
  { id: "architecture", label: "Architecture" },
];
