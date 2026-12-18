export type LabPageId = "splash" | "arrival" | "lobby" | "match";

export type ViewportPresetId = "reddit-inline" | "reddit-expanded" | "custom";

export type LabBackgroundMode = "devvit-flat" | "web-attic" | "transparent";

/** Toggleable layers — web kit vs Devvit chrome (lab-only; prod Devvit stays flat unless you port choices). */
export type LabPieces = {
  webAtticBackdrop: boolean;
  webLogo: boolean;
  webTitlePlaque: boolean;
  devvitFlowHeader: boolean;
  devvitFlatFill: boolean;
};

export type PageLayoutConfig = {
  viewport: ViewportPresetId;
  widthPx: number;
  heightPx: number;
  paddingPx: number;
  contentMaxRem: number;
  uiScale: number;
  background: LabBackgroundMode;
  backdropDim: number;
  pieces: LabPieces;
};

export const VIEWPORT_PRESETS: Record<
  Exclude<ViewportPresetId, "custom">,
  { label: string; widthPx: number; heightPx: number; hint: string }
> = {
  "reddit-inline": {
    label: "Reddit inline (fun-sized)",
    widthPx: 320,
    heightPx: 288,
    hint: "~splash card in feed",
  },
  "reddit-expanded": {
    label: "Reddit expanded WebView",
    widthPx: 390,
    heightPx: 720,
    hint: "after Enter the circle",
  },
};

export const DEFAULT_PIECES: LabPieces = {
  webAtticBackdrop: false,
  webLogo: false,
  webTitlePlaque: false,
  devvitFlowHeader: true,
  devvitFlatFill: true,
};

export function defaultPageLayout(page: LabPageId): PageLayoutConfig {
  const preset = page === "splash" ? VIEWPORT_PRESETS["reddit-inline"] : VIEWPORT_PRESETS["reddit-expanded"];
  return {
    viewport: page === "splash" ? "reddit-inline" : "reddit-expanded",
    widthPx: preset.widthPx,
    heightPx: preset.heightPx,
    paddingPx: page === "match" ? 8 : 12,
    contentMaxRem: page === "match" ? 22 : 24,
    uiScale: 1,
    background: "devvit-flat",
    backdropDim: 0.45,
    pieces: {
      ...DEFAULT_PIECES,
      webLogo: page === "splash",
      devvitFlowHeader: page !== "splash",
    },
  };
}