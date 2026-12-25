import { useCallback, useEffect, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { CompatibilityView } from './components/CompatibilityView';
import { ConfigSidebar } from './components/ConfigSidebar';
import { ExportPanel } from './components/ExportPanel';
import { StremioSimulator } from './components/StremioSimulator';
import { downloadTextFile, getPrimaryExportPayload } from './lib/pluginGenerator';
import {
  DEFAULT_KEYBOARD_CONFIG,
  type ExportTarget,
  type KeyboardConfig,
  type StudioTab,
} from './types/keyboard';

const STORAGE_KEY = 'stremio-tv-keyboard-config-v1';

function loadSavedConfig(): KeyboardConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_KEYBOARD_CONFIG;
    const parsed = JSON.parse(raw) as Partial<KeyboardConfig>;
    return { ...DEFAULT_KEYBOARD_CONFIG, ...parsed };
  } catch {
    return DEFAULT_KEYBOARD_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<KeyboardConfig>(loadSavedConfig);
  const [activeTab, setActiveTab] = useState<StudioTab>('simulator');
  const [exportTarget, setExportTarget] = useState<ExportTarget>('stremio-enhanced');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [config]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateConfig = useCallback((patch: Partial<KeyboardConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_KEYBOARD_CONFIG);
    notify('Restored default keyboard settings');
  }, [notify]);

  const handleQuickDownload = () => {
    const payload = getPrimaryExportPayload(exportTarget, config);
    downloadTextFile(
      payload.filename,
      payload.content,
      payload.filename.endsWith('.json') ? 'application/json' : 'text/javascript',
    );
    if (exportTarget === 'chrome-extension' && payload.secondaryFilename && payload.secondaryContent) {
      window.setTimeout(() => {
        downloadTextFile(payload.secondaryFilename!, payload.secondaryContent!, 'application/json');
      }, 180);
      notify('Downloaded Chrome extension files');
    } else {
      notify(`Downloaded ${payload.filename}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0E14]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus:outline-none"
          >
            Stremio TV Keyboard
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="flex items-center gap-7 text-sm font-medium">
            {(
              [
                { id: 'simulator', label: 'Simulator' },
                { id: 'export', label: 'Export & Setup' },
                { id: 'compatibility', label: 'Compatibility' },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-5 transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#7B5BF5]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleQuickDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-[#7B5BF5] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8E72F8] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download Plugin
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-[1440px] px-6 py-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Persistent Keyboard Customization Sidebar */}
          <ConfigSidebar config={config} onChange={updateConfig} onReset={resetConfig} />

          {/* Main Active Viewport */}
          <section className="min-w-0 flex-1">
            {activeTab === 'simulator' && (
              <StremioSimulator config={config} isActiveTab={activeTab === 'simulator'} />
            )}
            {activeTab === 'export' && (
              <ExportPanel
                config={config}
                selectedTarget={exportTarget}
                onSelectTarget={setExportTarget}
                onNotify={notify}
              />
            )}
            {activeTab === 'compatibility' && (
              <CompatibilityView
                onGoToExport={(target) => {
                  setExportTarget(target);
                  setActiveTab('export');
                }}
              />
            )}
          </section>
        </div>
      </main>

      {/* Subtle Action Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-[#121722] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-xl"
        >
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
