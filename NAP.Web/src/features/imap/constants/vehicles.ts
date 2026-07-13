export type ModeType = "Tram"
  | "Subway"
  | "Rail"
  | "Bus"
  | "Ferry"
  | "CableTram"
  | "AerialLift"
  | "Funicular"
  | "Trolleybus"
  | "Night";

const MODE_COLORS_HEX: Record<string | ModeType, string> = {
  Subway: "#005ea5",
  Tram: "#f89927",
  Trolleybus: "#49b0f2",
  Bus: "#bd1616",
  Night: "#000000",
  Rail: "#00418A",
  Other: "#808080",
} as const;

const MODE_BG_COLORS_HEX: Record<string | ModeType, string> = {
  Subway: "#ffffffff",
  Tram: "#f89927",
  Trolleybus: "#49b0f2",
  Bus: "#bd1616",
  Night: "#000000",
  Rail: "#00418A",
  Other: "#808080",
} as const;

const SUBWAY_COLORS_HEX: Record<string, string> = {
  M1: "#EC2029",
  M2: "#1077BC",
  M3: "#3BB44B",
  M4: "#FCD403",
  Other: "#808080",
} as const;

export function getModeColorHex(mode: string | ModeType, number?: string): string {
  switch (mode) {
    case "Subway":
      return number && SUBWAY_COLORS_HEX[number] ? SUBWAY_COLORS_HEX[number] : SUBWAY_COLORS_HEX.Other;
    default:
      return MODE_COLORS_HEX[mode] || MODE_COLORS_HEX.Other;
  }

};

export function getModeBGColorHex(mode: string | ModeType): string {
  return MODE_BG_COLORS_HEX[mode] || MODE_BG_COLORS_HEX.Other;
};

export const STOP_TIMERS: Record<string, number> = {
  FETCH_INTERVAL_MS: 30_000,
  MAX_DURATION_MS: (10 * 60_000),
} as const;

