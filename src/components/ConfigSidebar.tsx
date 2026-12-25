import React from 'react';
import { RotateCcw } from 'lucide-react';
import type {
  AccentPreset,
  BaseLayout,
  DockPosition,
  KeyboardConfig,
  KeyboardScale,
  KeyboardTheme,
  TriggerMode,
} from '../types/keyboard';

interface ConfigSidebarProps {
  config: KeyboardConfig;
  onChange: (next: Partial<KeyboardConfig>) => void;
  onReset: () => void;
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onSelect: (val: T) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-medium text-slate-300">{label}</div>
      <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#7B5BF5] text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-200">{label}</div>
        <div className="text-[11px] text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onToggle(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#7B5BF5]' : 'bg-slate-700'
        }`}
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export const ConfigSidebar: React.FC<ConfigSidebarProps> = ({ config, onChange, onReset }) => {
  const layoutOptions: SegmentedOption<BaseLayout>[] = [
    { value: 'qwerty', label: 'QWERTY' },
    { value: 'abc', label: 'ABC Grid' },
  ];

  const accentOptions: SegmentedOption<AccentPreset>[] = [
    { value: 'none', label: 'Off' },
    { value: 'pt-es', label: 'PT / ES' },
    { value: 'fr-de', label: 'FR / DE' },
  ];

  const triggerOptions: SegmentedOption<TriggerMode>[] = [
    { value: 'focus-or-click', label: 'Focus & Click' },
    { value: 'click-only', label: 'Click Only' },
  ];

  const positionOptions: SegmentedOption<DockPosition>[] = [
    { value: 'bottom-dock', label: 'Bottom Dock' },
    { value: 'floating', label: 'Floating' },
  ];

  const scaleOptions: SegmentedOption<KeyboardScale>[] = [
    { value: 'compact', label: 'Compact' },
    { value: 'tv-standard', label: '10-ft TV' },
    { value: 'tv-large', label: 'Large' },
  ];

  const themeOptions: SegmentedOption<KeyboardTheme>[] = [
    { value: 'stremio-violet', label: 'Violet' },
    { value: 'obsidian-cinema', label: 'Obsidian' },
    { value: 'high-contrast', label: 'Contrast' },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col rounded-xl border border-white/[0.08] bg-[#121722] p-4 lg:w-[276px]">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <h2 className="text-sm font-semibold text-white">Keyboard Settings</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-white whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <SegmentedControl
          label="Key Layout"
          value={config.layout}
          options={layoutOptions}
          onSelect={(layout) => onChange({ layout })}
        />

        <SegmentedControl
          label="International Accents"
          value={config.accentPreset}
          options={accentOptions}
          onSelect={(accentPreset) => onChange({ accentPreset })}
        />

        <SegmentedControl
          label="Popup Trigger"
          value={config.triggerMode}
          options={triggerOptions}
          onSelect={(triggerMode) => onChange({ triggerMode })}
        />

        <SegmentedControl
          label="Screen Placement"
          value={config.position}
          options={positionOptions}
          onSelect={(position) => onChange({ position })}
        />

        <SegmentedControl
          label="Key Scale"
          value={config.scale}
          options={scaleOptions}
          onSelect={(scale) => onChange({ scale })}
        />

        <SegmentedControl
          label="Visual Theme"
          value={config.theme}
          options={themeOptions}
          onSelect={(theme) => onChange({ theme })}
        />

        <div className="divide-y divide-white/[0.06] border-t border-white/[0.07] pt-2">
          <ToggleRow
            label="Wrap D-Pad Edges"
            description="Loop focus across opposite sides"
            checked={config.wrapNavigation}
            onToggle={(wrapNavigation) => onChange({ wrapNavigation })}
          />
          <ToggleRow
            label="Auto-Hide on Search"
            description="Close keyboard after Enter"
            checked={config.autoHideOnSubmit}
            onToggle={(autoHideOnSubmit) => onChange({ autoHideOnSubmit })}
          />
          <ToggleRow
            label="Key Click Sound"
            description="Subtle audio tick on press"
            checked={config.soundEnabled}
            onToggle={(soundEnabled) => onChange({ soundEnabled })}
          />
          <ToggleRow
            label="Quick Action Row"
            description="Paste, Clear, Space, Delete, Hide"
            checked={config.showQuickRow}
            onToggle={(showQuickRow) => onChange({ showQuickRow })}
          />
        </div>
      </div>
    </aside>
  );
};
