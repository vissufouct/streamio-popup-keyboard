import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadTextFile, getPrimaryExportPayload } from '../lib/pluginGenerator';
import type { ExportTarget, KeyboardConfig } from '../types/keyboard';

interface ExportPanelProps {
  config: KeyboardConfig;
  selectedTarget: ExportTarget;
  onSelectTarget: (target: ExportTarget) => void;
  onNotify: (message: string) => void;
}

const TARGET_INFO: Record<
  ExportTarget,
  {
    title: string;
    subtitle: string;
    recommendedFor: string;
    steps: string[];
  }
> = {
  'stremio-enhanced': {
    title: 'Stremio Enhanced Plugin',
    subtitle: 'stremio-tv-keyboard.plugin.js · Native desktop UI injection',
    recommendedFor: 'Desktop TV setups using Stremio Enhanced',
    steps: [
      'Download stremio-tv-keyboard.plugin.js using the button on the right.',
      'Open Stremio Enhanced, navigate to Settings → Plugins, and open your local plugins folder.',
      'Move the downloaded file into the plugins folder, enable it, and restart Stremio Enhanced. Clicking any search box will now open the TV keyboard.',
    ],
  },
  userscript: {
    title: 'Stremio Web Userscript',
    subtitle: 'stremio-tv-keyboard.user.js · Tampermonkey or Violentmonkey',
    recommendedFor: 'Running web.stremio.com in a TV browser or HTPC kiosk mode',
    steps: [
      'Install Tampermonkey or Violentmonkey in your TV desktop browser (Chrome, Edge, Brave, or Firefox).',
      'Copy or download stremio-tv-keyboard.user.js and add it as a new userscript.',
      'Open web.stremio.com and click the top search bar — the keyboard pops up automatically with full arrow-key D-pad support.',
    ],
  },
  'chrome-extension': {
    title: 'Browser Extension (Manifest V3)',
    subtitle: 'manifest.json + content.js · Unpacked Chrome, Edge, or Brave extension',
    recommendedFor: 'Permanent zero-userscript-manager setup on Chromium TV browsers',
    steps: [
      'Download both manifest.json and content.js into a single folder named stremio-tv-keyboard.',
      'Open chrome://extensions (or edge://extensions), enable Developer Mode, and click Load Unpacked.',
      'Select the stremio-tv-keyboard folder and visit web.stremio.com. Every text box will now trigger the popup keyboard.',
    ],
  },
};

export const ExportPanel: React.FC<ExportPanelProps> = ({
  config,
  selectedTarget,
  onSelectTarget,
  onNotify,
}) => {
  const [extensionFileView, setExtensionFileView] = useState<'content' | 'manifest'>('content');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const payload = useMemo(
    () => getPrimaryExportPayload(selectedTarget, config),
    [selectedTarget, config],
  );

  const activeFilename =
    selectedTarget === 'chrome-extension' && extensionFileView === 'manifest'
      ? payload.secondaryFilename || 'manifest.json'
      : payload.filename;

  const activeCode =
    selectedTarget === 'chrome-extension' && extensionFileView === 'manifest'
      ? payload.secondaryContent || ''
      : payload.content;

  const lineCount = useMemo(() => activeCode.split('\n').length, [activeCode]);
  const sizeKb = useMemo(
    () => (new Blob([activeCode]).size / 1024).toFixed(1),
    [activeCode],
  );

  const info = TARGET_INFO[selectedTarget];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopiedKey(activeFilename);
      onNotify(`Copied ${activeFilename} to clipboard`);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      onNotify('Clipboard access was blocked by the browser');
    }
  };

  const handleDownloadPrimary = () => {
    downloadTextFile(
      payload.filename,
      payload.content,
      payload.filename.endsWith('.json') ? 'application/json' : 'text/javascript',
    );
    if (selectedTarget === 'chrome-extension' && payload.secondaryFilename && payload.secondaryContent) {
      window.setTimeout(() => {
        downloadTextFile(
          payload.secondaryFilename!,
          payload.secondaryContent!,
          'application/json',
        );
      }, 180);
      onNotify('Downloaded content.js and manifest.json');
    } else {
      onNotify(`Downloaded ${payload.filename}`);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Target Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Export Ready-to-Install Plugin
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">
            Every toggle in the sidebar compiles directly into this zero-dependency Shadow DOM script.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#121722] p-1">
          {(
            [
              { id: 'stremio-enhanced', label: 'Stremio Enhanced' },
              { id: 'userscript', label: 'Userscript' },
              { id: 'chrome-extension', label: 'Browser Extension' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTarget(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedTarget === t.id
                  ? 'bg-[#7B5BF5] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Install Guide & Actions */}
      <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <h2 className="text-base font-semibold text-white">{info.title}</h2>
            <p className="mt-0.5 text-xs text-slate-400">{info.subtitle}</p>
            <p className="mt-1.5 text-xs text-slate-300">
              Best for: {info.recommendedFor}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0B0E14] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.06] whitespace-nowrap"
            >
              {copiedKey === activeFilename ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Code
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadPrimary}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7B5BF5] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8E72F8] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {selectedTarget === 'chrome-extension'
                ? 'Download Extension Files'
                : `Download ${payload.filename}`}
            </button>
          </div>
        </div>

        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {info.steps.map((step, idx) => (
            <li key={idx} className="flex flex-col gap-1">
              <span className="font-mono text-xs font-semibold text-[#9F86FF] tabular-nums">
                0{idx + 1}.
              </span>
              <p className="text-xs leading-relaxed text-slate-300">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Live Code Inspector */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121722]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0F131D] px-4 py-2.5">
          <div className="flex items-center gap-3">
            {selectedTarget === 'chrome-extension' ? (
              <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#0B0E14] p-0.5">
                <button
                  type="button"
                  onClick={() => setExtensionFileView('content')}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap ${
                    extensionFileView === 'content'
                      ? 'bg-[#7B5BF5] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  content.js
                </button>
                <button
                  type="button"
                  onClick={() => setExtensionFileView('manifest')}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap ${
                    extensionFileView === 'manifest'
                      ? 'bg-[#7B5BF5] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  manifest.json
                </button>
              </div>
            ) : (
              <span className="font-mono text-xs font-medium text-slate-200">
                {activeFilename}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
            <span>{lineCount} lines</span>
            <span aria-hidden="true">·</span>
            <span>{sizeKb} KB</span>
            <span aria-hidden="true">·</span>
            <span>Zero dependencies</span>
          </div>
        </div>

        <pre className="max-h-[480px] overflow-auto bg-[#0B0E14] p-4 font-mono text-xs leading-relaxed text-slate-300">
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
};
