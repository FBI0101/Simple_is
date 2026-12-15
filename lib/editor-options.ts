export const ASPECT_PRESETS = [
  { id: "9:16", label: "9:16", detail: "Reels · Shorts", width: 9, height: 16 },
  { id: "1:1", label: "1:1", detail: "Quadrado", width: 1, height: 1 },
  { id: "4:5", label: "4:5", detail: "Feed", width: 4, height: 5 },
  { id: "16:9", label: "16:9", detail: "Paisagem", width: 16, height: 9 },
] as const;

export type AspectPresetId = (typeof ASPECT_PRESETS)[number]["id"];
export type CropMode = "fill" | "fit" | "stretch";

export const CROP_PRESETS: { id: CropMode; label: string; detail: string }[] = [
  { id: "fill", label: "Preencher", detail: "Corta o excesso" },
  { id: "fit", label: "Ajustar", detail: "Mantém o vídeo inteiro" },
  { id: "stretch", label: "Esticar", detail: "Preenche sem bordas" },
];

export const BACKGROUND_COLORS = [
  { name: "Papel", value: "#F4F2EE" },
  { name: "Ardósia", value: "#25364A" },
  { name: "Branco", value: "#FFFFFF" },
  { name: "Coral", value: "#E98263" },
  { name: "Sálvia", value: "#AFC2B4" },
  { name: "Lavanda", value: "#B9ADD7" },
  { name: "Preto", value: "#101114" },
] as const;

export interface EditorSettings {
  aspectPreset: AspectPresetId;
  cropMode: CropMode;
  backgroundColor: string;
}

export function getAspectRatio(id: AspectPresetId): number {
  const preset = ASPECT_PRESETS.find((item) => item.id === id);
  if (!preset) return 9 / 16;
  return preset.width / preset.height;
}

export function getAspectPreset(id: AspectPresetId) {
  return ASPECT_PRESETS.find((item) => item.id === id) ?? ASPECT_PRESETS[0];
}

export function isHexColor(value: string): boolean {
  return /^#(?:[0-9a-fA-F]{6})$/.test(value.trim());
}

export function normalizeHexColor(value: string): string | null {
  return isHexColor(value) ? value.trim().toUpperCase() : null;
}
