export type BaseLayout = 'qwerty' | 'abc';
export type KeyboardLayer = 'lower' | 'upper' | 'symbols' | 'accents';
export type AccentPreset = 'none' | 'pt-es' | 'fr-de';
export type TriggerMode = 'focus-or-click' | 'click-only';
export type DockPosition = 'bottom-dock' | 'floating';
export type KeyboardScale = 'compact' | 'tv-standard' | 'tv-large';
export type KeyboardTheme = 'stremio-violet' | 'obsidian-cinema' | 'high-contrast';

export type ExportTarget = 'stremio-enhanced' | 'userscript' | 'chrome-extension';
export type StudioTab = 'simulator' | 'export' | 'compatibility';
export type SimulatorInputId = 'search' | 'addon-url' | 'profile-email';

export interface KeyboardConfig {
  layout: BaseLayout;
  accentPreset: AccentPreset;
  triggerMode: TriggerMode;
  position: DockPosition;
  scale: KeyboardScale;
  theme: KeyboardTheme;
  wrapNavigation: boolean;
  autoHideOnSubmit: boolean;
  soundEnabled: boolean;
  showQuickRow: boolean;
}

export const DEFAULT_KEYBOARD_CONFIG: KeyboardConfig = {
  layout: 'qwerty',
  accentPreset: 'pt-es',
  triggerMode: 'focus-or-click',
  position: 'bottom-dock',
  scale: 'tv-standard',
  theme: 'stremio-violet',
  wrapNavigation: true,
  autoHideOnSubmit: true,
  soundEnabled: true,
  showQuickRow: true,
};

export type KeyAction =
  | 'char'
  | 'shift'
  | 'backspace'
  | 'space'
  | 'paste'
  | 'clear'
  | 'symbols'
  | 'accents'
  | 'abc'
  | 'submit'
  | 'hide';

export interface KeyDef {
  id: string;
  label: string;
  value?: string;
  action: KeyAction;
  span?: number;
  tone?: 'default' | 'muted' | 'accent';
}

export interface CursorPos {
  row: number;
  col: number;
}

export interface SampleMediaItem {
  id: string;
  title: string;
  year: number;
  type: 'Movie' | 'Series';
  genre: string;
  rating: string;
  poster?: string;
  fallbackGradient: string;
  subtitle: string;
}
