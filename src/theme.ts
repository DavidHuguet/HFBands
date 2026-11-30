// Charte Archi-Volt (bleu #294EAA base)
export const COLORS = {
  bleu: "#294EAA",
  bleuClair: "#3A61D2",
  bleuFonce: "#1A367A",
  bleuTresClair: "#4F77E0",
  bleuTresFonce: "#0A205A",
  noir: "#0A0A0A",
  blanc: "#F5F5F5",
};

const PALETTE = [
  "#294EAA", "#3A61D2", "#1A367A", "#4F77E0", "#0A205A",
  "#5D7CF0", "#6A8BE8", "#25418F", "#7B9CE8", "#152E6F",
];

export function colorFor(label: string): string {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export const MAIN_BLUE = COLORS.bleu;
export const ACCENT_LIGHT = COLORS.bleuClair;
