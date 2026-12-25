import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ExportTarget } from '../types/keyboard';

interface CompatibilityViewProps {
  onGoToExport: (target: ExportTarget) => void;
}

export const CompatibilityView: React.FC<CompatibilityViewProps> = ({ onGoToExport }) => {
  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white">
          Why Stremio Addon SDK Alone Cannot Draw a Keyboard
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-300">
          The official Stremio Addon SDK only exposes HTTP JSON endpoints for catalogs, metadata, streams, and subtitles. Stremio Desktop does not allow third-party addons to inject HTML, CSS, or popup overlays into its interface. To get a true internal keyboard that pops up whenever you click a text box, you inject a lightweight client plugin instead.
        </p>
      </div>

      {/* Clean Comparison Table */}
      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#121722]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#0F131D] text-slate-400">
              <th className="px-4 py-3 font-medium">Approach</th>
              <th className="px-4 py-3 font-medium">Popup on Click</th>
              <th className="px-4 py-3 font-medium">TV Remote D-Pad</th>
              <th className="px-4 py-3 font-medium">Best Setup</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-slate-200">
            <tr className="hover:bg-white/[0.02]">
              <td className="px-4 py-3.5 font-medium text-white">
                Stremio Enhanced Plugin (.plugin.js)
              </td>
              <td className="px-4 py-3.5 text-emerald-400">Yes — Native UI</td>
              <td className="px-4 py-3.5 text-emerald-400">Full Arrow + OK + Back</td>
              <td className="px-4 py-3.5 text-slate-300">
                Desktop HTPC running Stremio Enhanced
              </td>
            </tr>
            <tr className="hover:bg-white/[0.02]">
              <td className="px-4 py-3.5 font-medium text-white">
                Stremio Web + Userscript / Extension
              </td>
              <td className="px-4 py-3.5 text-emerald-400">Yes — Shadow DOM</td>
              <td className="px-4 py-3.5 text-emerald-400">Full Arrow + OK + Back</td>
              <td className="px-4 py-3.5 text-slate-300">
                web.stremio.com in TV browser + local server
              </td>
            </tr>
            <tr className="hover:bg-white/[0.02]">
              <td className="px-4 py-3.5 font-medium text-white">
                Official Stremio Desktop + OS Keyboard
              </td>
              <td className="px-4 py-3.5 text-amber-400">OS-level only</td>
              <td className="px-4 py-3.5 text-slate-400">Varies by OS</td>
              <td className="px-4 py-3.5 text-slate-300">
                Windows Touch Keyboard or Linux Onboard
              </td>
            </tr>
            <tr className="hover:bg-white/[0.02]">
              <td className="px-4 py-3.5 font-medium text-white">
                Stremio Addon SDK (stremio-addon-sdk)
              </td>
              <td className="px-4 py-3.5 text-rose-400">Not supported</td>
              <td className="px-4 py-3.5 text-slate-400">N/A (JSON API only)</td>
              <td className="px-4 py-3.5 text-slate-300">
                Catalogs, metadata, streams, and subtitles only
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* How the Exported Engine Works Technically */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
          <h2 className="text-sm font-semibold text-white">
            01. React-Safe Input Binding
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Stremio’s interface runs on React, which tracks controlled input values internally. Simply setting <code className="text-slate-100">input.value</code> does not trigger Stremio’s live search. The exported plugin writes through <code className="text-slate-100">HTMLInputElement.prototype.value</code> and dispatches bubbling <code className="text-slate-100">input</code>, <code className="text-slate-100">change</code>, and <code className="text-slate-100">Enter</code> events so search results update immediately.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
          <h2 className="text-sm font-semibold text-white">
            02. Shadow DOM Isolation & SPA Resilience
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            The popup keyboard mounts inside an isolated Shadow DOM container with a <code className="text-slate-100">MutationObserver</code> watching Stremio’s single-page navigation. Stremio UI updates never break keyboard styling, and pointer clicks call <code className="text-slate-100">preventDefault()</code> on mousedown so the active search box never loses focus while typing.
          </p>
        </div>
      </div>

      {/* Quick Direct Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => onGoToExport('stremio-enhanced')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7B5BF5] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8E72F8] whitespace-nowrap"
        >
          Export Stremio Enhanced Plugin
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onGoToExport('userscript')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#121722] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.06] whitespace-nowrap"
        >
          Export Stremio Web Userscript
        </button>
      </div>
    </div>
  );
};
