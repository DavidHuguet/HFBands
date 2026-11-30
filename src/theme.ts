// Charte Hellfest (hellfest.fr)
export const COLORS = {
  rouge: "#E31C23",
  rougeSombre: "#A31621",
  noir: "#0A0A0A",
  blanc: "#F5F5F5",
  orange: "#FF6A13",
};

const PALETTE = [
  "#E31C23", "#C41220", "#A31621", "#7B0F0F", "#5C0A0A",
  "#FF6A13", "#8B0000", "#B03030", "#4A0E0E", "#3D0000",
];

export function colorFor(label: string): string {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export const MAIN_RED = COLORS.rouge;
export const ACCENT_ORANGE = COLORS.orange;
