import {
  defaultPageLayout,
  type LabPageId,
  type PageLayoutConfig,
  VIEWPORT_PRESETS,
  type ViewportPresetId,
} from "./lab-types.js";

const STORAGE_KEY = "wh-devvit-ui-lab-layout-v1";

export type LabLayoutStore = Record<LabPageId, PageLayoutConfig>;

const PAGES: LabPageId[] = ["splash", "arrival", "lobby", "match"];

function freshStore(): LabLayoutStore {
  return {
    splash: defaultPageLayout("splash"),
    arrival: defaultPageLayout("arrival"),
    lobby: defaultPageLayout("lobby"),
    match: defaultPageLayout("match"),
  };
}

export function loadLabLayout(): LabLayoutStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshStore();
    const parsed = JSON.parse(raw) as Partial<LabLayoutStore>;
    const base = freshStore();
    for (const id of PAGES) {
      if (parsed[id]) base[id] = { ...base[id], ...parsed[id], pieces: { ...base[id].pieces, ...parsed[id]?.pieces } };
    }
    return base;
  } catch {
    return freshStore();
  }
}

export function saveLabLayout(store: LabLayoutStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* quota / private mode */
  }
}

export function applyViewportPreset(
  config: PageLayoutConfig,
  preset: ViewportPresetId
): PageLayoutConfig {
  if (preset === "custom") return { ...config, viewport: "custom" };
  const dims = VIEWPORT_PRESETS[preset];
  return {
    ...config,
    viewport: preset,
    widthPx: dims.widthPx,
    heightPx: dims.heightPx,
  };
}

export function resetPageLayout(page: LabPageId): PageLayoutConfig {
  return defaultPageLayout(page);
}

export function exportLabLayoutJson(store: LabLayoutStore): string {
  return JSON.stringify(store, null, 2);
}