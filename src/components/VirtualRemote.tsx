import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardPaste,
  CornerDownLeft,
  Delete,
  Search,
  Space,
  X,
} from 'lucide-react';
import type { CursorPos, KeyDef } from '../types/keyboard';

interface VirtualRemoteProps {
  isKeyboardOpen: boolean;
  cursor: CursorPos;
  focusedKey: KeyDef | undefined;
  onMove: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onOk: () => void;
  onBack: () => void;
  onQuickPaste: () => void;
  onQuickBackspace: () => void;
  onQuickSpace: () => void;
  onQuickSubmit: () => void;
  onOpenSearch: () => void;
}

export const VirtualRemote: React.FC<VirtualRemoteProps> = ({
  isKeyboardOpen,
  cursor,
  focusedKey,
  onMove,
  onOk,
  onBack,
  onQuickPaste,
  onQuickBackspace,
  onQuickSpace,
  onQuickSubmit,
  onOpenSearch,
}) => {
  const preventFocusLoss = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#121722] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-100">TV Remote Simulator</h3>
        <span className="font-mono text-xs text-slate-400 tabular-nums">
          {isKeyboardOpen ? `R${cursor.row + 1} · C${cursor.col + 1}` : 'Idle'}
        </span>
      </div>

      {/* Physical Remote Casing */}
      <div className="mx-auto flex w-full max-w-[236px] flex-col items-center rounded-2xl border border-white/[0.08] bg-[#0B0E14] px-4 py-5">
        {/* Top Row: Open Search & Back */}
        <div className="mb-4 flex w-full items-center justify-between gap-2">
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onOpenSearch}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151B28] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#1E2638] whitespace-nowrap"
          >
            <Search className="h-3.5 w-3.5 text-[#9F86FF]" />
            Focus Input
          </button>
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onBack}
            disabled={!isKeyboardOpen}
            className="flex h-9 items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-[#151B28] px-3 text-xs font-medium text-slate-300 transition-colors hover:bg-[#1E2638] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" />
            Back
          </button>
        </div>

        {/* Circular D-Pad */}
        <div className="relative my-1 grid h-[168px] w-[168px] grid-cols-3 grid-rows-3 place-items-center rounded-full border border-white/[0.09] bg-[#141A26] p-2">
          <div />
          <button
            type="button"
            aria-label="Remote Up"
            onMouseDown={preventFocusLoss}
            onClick={() => onMove('up')}
            disabled={!isKeyboardOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/[0.08] active:scale-95 disabled:opacity-35"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div />

          <button
            type="button"
            aria-label="Remote Left"
            onMouseDown={preventFocusLoss}
            onClick={() => onMove('left')}
            disabled={!isKeyboardOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/[0.08] active:scale-95 disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Remote OK"
            onMouseDown={preventFocusLoss}
            onClick={onOk}
            disabled={!isKeyboardOpen}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7B5BF5] text-xs font-bold tracking-wide text-white shadow-md transition-transform hover:bg-[#8E72F8] active:scale-95 disabled:bg-slate-700 disabled:text-slate-400"
          >
            OK
          </button>

          <button
            type="button"
            aria-label="Remote Right"
            onMouseDown={preventFocusLoss}
            onClick={() => onMove('right')}
            disabled={!isKeyboardOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/[0.08] active:scale-95 disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div />
          <button
            type="button"
            aria-label="Remote Down"
            onMouseDown={preventFocusLoss}
            onClick={() => onMove('down')}
            disabled={!isKeyboardOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/[0.08] active:scale-95 disabled:opacity-35"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div />
        </div>

        {/* Dedicated Quick Media/Text Buttons */}
        <div className="mt-4 grid w-full grid-cols-2 gap-1.5">
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onQuickPaste}
            disabled={!isKeyboardOpen}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151B28] text-[11px] font-medium text-slate-200 transition-colors hover:bg-[#1E2638] disabled:opacity-40 whitespace-nowrap"
          >
            <ClipboardPaste className="h-3.5 w-3.5 text-[#9F86FF]" />
            Paste
          </button>
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onQuickSpace}
            disabled={!isKeyboardOpen}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151B28] text-[11px] font-medium text-slate-300 transition-colors hover:bg-[#1E2638] disabled:opacity-40 whitespace-nowrap"
          >
            <Space className="h-3.5 w-3.5" />
            Space
          </button>
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onQuickBackspace}
            disabled={!isKeyboardOpen}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151B28] text-[11px] font-medium text-slate-300 transition-colors hover:bg-[#1E2638] disabled:opacity-40 whitespace-nowrap"
          >
            <Delete className="h-3.5 w-3.5" />
            Delete
          </button>
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onClick={onQuickSubmit}
            disabled={!isKeyboardOpen}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151B28] text-[11px] font-medium text-slate-200 transition-colors hover:bg-[#1E2638] disabled:opacity-40 whitespace-nowrap"
          >
            <CornerDownLeft className="h-3.5 w-3.5 text-[#9F86FF]" />
            Search
          </button>
        </div>
      </div>

      {/* Focused Key Readout */}
      <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
        <span className="text-slate-400">Active Keycap</span>
        <span className="font-mono font-medium text-slate-100">
          {isKeyboardOpen && focusedKey ? focusedKey.label : 'None'}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        Click any text box on the TV screen, then drive the keyboard with your physical arrow keys or the remote above.
      </p>
    </div>
  );
};
