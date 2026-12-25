import React from 'react';
import { getThemeTokens } from '../lib/keyboardLayouts';
import type { CursorPos, KeyboardConfig, KeyDef } from '../types/keyboard';

interface PopupKeyboardProps {
  isOpen: boolean;
  config: KeyboardConfig;
  rows: KeyDef[][];
  cursor: CursorPos;
  previewText: string;
  inputLabel: string;
  isPassword?: boolean;
  onKeyPress: (keyDef: KeyDef) => void;
  onCursorHover: (pos: CursorPos) => void;
}

export const PopupKeyboard: React.FC<PopupKeyboardProps> = ({
  isOpen,
  config,
  rows,
  cursor,
  previewText,
  inputLabel,
  isPassword = false,
  onKeyPress,
  onCursorHover,
}) => {
  const theme = getThemeTokens(config.theme);

  const scaleConfig =
    config.scale === 'compact'
      ? { keyHeight: 'h-9', textSize: 'text-xs', mutedSize: 'text-[11px]', pad: 'p-2.5', gap: 'gap-1.5', maxW: 'max-w-[540px]' }
      : config.scale === 'tv-large'
        ? { keyHeight: 'h-12', textSize: 'text-base', mutedSize: 'text-xs', pad: 'p-4', gap: 'gap-2', maxW: 'max-w-[740px]' }
        : { keyHeight: 'h-10', textSize: 'text-sm', mutedSize: 'text-xs', pad: 'p-3.5', gap: 'gap-1.5', maxW: 'max-w-[650px]' };

  const displayPreview = previewText
    ? isPassword
      ? '•'.repeat(previewText.length)
      : previewText
    : inputLabel;

  const positionClass =
    config.position === 'floating'
      ? 'top-[92px] bottom-auto'
      : 'bottom-4 top-auto';

  return (
    <div
      aria-hidden={!isOpen}
      className={`osk-transition absolute left-1/2 z-30 w-[94%] -translate-x-1/2 rounded-2xl shadow-2xl backdrop-blur-xl ${scaleConfig.maxW} ${scaleConfig.pad} ${positionClass} ${
        isOpen
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
      style={{
        backgroundColor: theme.panelBg,
        border: `1px solid ${theme.panelBorder}`,
      }}
    >
      {/* Top Preview & Shortcut Bar */}
      <div
        className="mb-2.5 flex items-center justify-between gap-4 border-b pb-2"
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="min-w-0 flex-1 truncate text-xs font-medium" style={{ color: previewText ? theme.keyText : '#94A3B8' }}>
          {displayPreview}
          {previewText && (
            <span
              className="ml-0.5 inline-block h-3.5 w-0.5 align-middle"
              style={{ backgroundColor: theme.focusRing }}
            />
          )}
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 text-[11px] text-slate-400 sm:flex">
          <span>Arrows: Move</span>
          <span aria-hidden="true">·</span>
          <span>Enter: Type</span>
          <span aria-hidden="true">·</span>
          <span>Esc: Close</span>
        </div>
      </div>

      {/* Key Rows */}
      <div className={`flex flex-col ${scaleConfig.gap}`}>
        {rows.map((row, rIdx) => (
          <div key={rIdx} className={`flex ${scaleConfig.gap}`}>
            {row.map((keyDef, cIdx) => {
              const isFocused = cursor.row === rIdx && cursor.col === cIdx;
              const isAccent = keyDef.tone === 'accent';
              const isMuted = keyDef.tone === 'muted';

              return (
                <button
                  key={keyDef.id}
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onCursorHover({ row: rIdx, col: cIdx });
                    onKeyPress(keyDef);
                  }}
                  onMouseEnter={() => onCursorHover({ row: rIdx, col: cIdx })}
                  className={`flex items-center justify-center rounded-lg font-semibold select-none whitespace-nowrap transition-transform duration-100 ${scaleConfig.keyHeight} ${
                    isMuted ? scaleConfig.mutedSize : scaleConfig.textSize
                  }`}
                  style={{
                    flexGrow: keyDef.span ?? 1,
                    flexBasis: 0,
                    backgroundColor: isAccent
                      ? theme.accentBg
                      : isMuted
                        ? theme.keyMutedBg
                        : theme.keyBg,
                    color: isAccent ? theme.accentText : theme.keyText,
                    border: isAccent ? '1px solid transparent' : `1px solid ${theme.keyBorder}`,
                    transform: isFocused ? 'scale(1.045)' : 'scale(1)',
                    boxShadow: isFocused
                      ? `0 0 0 2.5px ${theme.focusRing}, 0 8px 18px rgba(0, 0, 0, 0.45)`
                      : 'none',
                    zIndex: isFocused ? 2 : 1,
                  }}
                >
                  {keyDef.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
