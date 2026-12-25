import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Film, KeyRound, Puzzle, Search, Tv, User, X } from 'lucide-react';
import { SAMPLE_MEDIA } from '../data/sampleMedia';
import {
  buildKeyboardRows,
  clampCursor,
  moveCursor,
  playKeyTick,
  setNativeInputValue,
} from '../lib/keyboardLayouts';
import type {
  CursorPos,
  KeyboardConfig,
  KeyboardLayer,
  KeyDef,
  SampleMediaItem,
  SimulatorInputId,
} from '../types/keyboard';
import { PopupKeyboard } from './PopupKeyboard';
import { VirtualRemote } from './VirtualRemote';

interface StremioSimulatorProps {
  config: KeyboardConfig;
  isActiveTab: boolean;
}

type MockScreen = 'board' | 'addons' | 'account';

export const StremioSimulator: React.FC<StremioSimulatorProps> = ({ config, isActiveTab }) => {
  const [mockScreen, setMockScreen] = useState<MockScreen>('board');
  const [activeInputId, setActiveInputId] = useState<SimulatorInputId | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [layer, setLayer] = useState<KeyboardLayer>('lower');
  const [cursor, setCursor] = useState<CursorPos>({ row: 1, col: 0 });
  const [selectedTitle, setSelectedTitle] = useState<SampleMediaItem | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [values, setValues] = useState<Record<SimulatorInputId, string>>({
    search: '',
    'addon-url': '',
    'profile-email': '',
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const addonInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const getInputEl = useCallback((id: SimulatorInputId | null): HTMLInputElement | null => {
    if (id === 'search') return searchInputRef.current;
    if (id === 'addon-url') return addonInputRef.current;
    if (id === 'profile-email') return emailInputRef.current;
    return null;
  }, []);

  const rows = useMemo(
    () => buildKeyboardRows(config.layout, layer, config.accentPreset, config.showQuickRow),
    [config.layout, layer, config.accentPreset, config.showQuickRow],
  );

  const safeCursor = useMemo(() => clampCursor(rows, cursor), [rows, cursor]);
  const focusedKey = rows[safeCursor.row]?.[safeCursor.col];

  // Reset accent layer if user disables accents while viewing them
  useEffect(() => {
    if (config.accentPreset === 'none' && layer === 'accents') {
      setLayer('lower');
    }
  }, [config.accentPreset, layer]);

  const showNotice = useCallback((msg: string) => {
    setSubmittedNotice(msg);
  }, []);

  useEffect(() => {
    if (!submittedNotice) return;
    const t = window.setTimeout(() => setSubmittedNotice(null), 3000);
    return () => window.clearTimeout(t);
  }, [submittedNotice]);

  const openForInput = useCallback((id: SimulatorInputId) => {
    setActiveInputId(id);
    setIsKeyboardOpen(true);
    setLayer((prev) => (id === 'addon-url' && prev === 'lower' ? 'lower' : prev));
  }, []);

  const closeKeyboard = useCallback(() => {
    if (config.soundEnabled && isKeyboardOpen) {
      playKeyTick('dismiss');
    }
    setIsKeyboardOpen(false);
  }, [config.soundEnabled, isKeyboardOpen]);

  const handleMove = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (!isKeyboardOpen) return;
      setCursor((prev) => moveCursor(rows, prev, dir, config.wrapNavigation));
      if (config.soundEnabled) playKeyTick('nav');
    },
    [isKeyboardOpen, rows, config.wrapNavigation, config.soundEnabled],
  );

  const applyKeyAction = useCallback(
    (keyDef: KeyDef | undefined) => {
      if (!keyDef) return;

      if (keyDef.action === 'hide') {
        closeKeyboard();
        return;
      }
      if (keyDef.action === 'shift') {
        setLayer((prev) => (prev === 'upper' ? 'lower' : 'upper'));
        if (config.soundEnabled) playKeyTick('nav');
        return;
      }
      if (keyDef.action === 'symbols') {
        setLayer('symbols');
        if (config.soundEnabled) playKeyTick('nav');
        return;
      }
      if (keyDef.action === 'accents') {
        setLayer('accents');
        if (config.soundEnabled) playKeyTick('nav');
        return;
      }
      if (keyDef.action === 'abc') {
        setLayer('lower');
        if (config.soundEnabled) playKeyTick('nav');
        return;
      }

      if (!activeInputId) return;
      const inputEl = getInputEl(activeInputId);
      const currentVal = values[activeInputId] ?? '';

      const start =
        inputEl && typeof inputEl.selectionStart === 'number'
          ? inputEl.selectionStart
          : currentVal.length;
      const end =
        inputEl && typeof inputEl.selectionEnd === 'number'
          ? inputEl.selectionEnd
          : currentVal.length;

      if (keyDef.action === 'char' || keyDef.action === 'space') {
        const text = keyDef.value ?? ' ';
        const next = currentVal.slice(0, start) + text + currentVal.slice(end);
        const caret = start + text.length;
        if (inputEl) {
          setNativeInputValue(inputEl, next, caret);
        } else {
          setValues((prev) => ({ ...prev, [activeInputId]: next }));
        }
        if (config.soundEnabled) playKeyTick('type');
        return;
      }

      if (keyDef.action === 'backspace') {
        let next = currentVal;
        let caret = start;
        if (start !== end) {
          next = currentVal.slice(0, start) + currentVal.slice(end);
          caret = start;
        } else if (start > 0) {
          next = currentVal.slice(0, start - 1) + currentVal.slice(start);
          caret = start - 1;
        }
        if (inputEl) {
          setNativeInputValue(inputEl, next, caret);
        } else {
          setValues((prev) => ({ ...prev, [activeInputId]: next }));
        }
        if (config.soundEnabled) playKeyTick('type');
        return;
      }

      if (keyDef.action === 'paste') {
        const insertClipboardText = (text: string) => {
          if (!text) {
            showNotice('Clipboard is empty');
            return;
          }
          const latestVal = inputEl ? inputEl.value : currentVal;
          const s =
            inputEl && typeof inputEl.selectionStart === 'number'
              ? inputEl.selectionStart
              : latestVal.length;
          const e =
            inputEl && typeof inputEl.selectionEnd === 'number'
              ? inputEl.selectionEnd
              : latestVal.length;
          const next = latestVal.slice(0, s) + text + latestVal.slice(e);
          const caret = s + text.length;
          if (inputEl) {
            setNativeInputValue(inputEl, next, caret);
          } else {
            setValues((prev) => ({ ...prev, [activeInputId]: next }));
          }
          if (config.soundEnabled) playKeyTick('type');
          showNotice('Pasted from clipboard');
        };

        if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
          navigator.clipboard
            .readText()
            .then((clip) => insertClipboardText(clip))
            .catch(() => {
              showNotice('Clipboard read blocked in browser preview — allow clipboard access or press Ctrl+V');
            });
        } else {
          showNotice('Clipboard API unavailable in this browser — press Ctrl+V');
        }
        return;
      }

      if (keyDef.action === 'clear') {
        if (inputEl) {
          setNativeInputValue(inputEl, '', 0);
        } else {
          setValues((prev) => ({ ...prev, [activeInputId]: '' }));
        }
        if (config.soundEnabled) playKeyTick('type');
        return;
      }

      if (keyDef.action === 'submit') {
        if (config.soundEnabled) playKeyTick('submit');
        if (activeInputId === 'search') {
          showNotice(
            currentVal.trim()
              ? `Submitted Stremio search: "${currentVal.trim()}"`
              : 'Submitted empty search query',
          );
        } else if (activeInputId === 'addon-url') {
          showNotice(
            currentVal.trim()
              ? `Dispatched Enter on Addon URL: "${currentVal.trim()}"`
              : 'Enter an addon manifest URL to test',
          );
        } else {
          showNotice(
            currentVal.trim()
              ? `Dispatched Enter on Account field: "${currentVal.trim()}"`
              : 'Enter an account email to test',
          );
        }
        if (config.autoHideOnSubmit) {
          setIsKeyboardOpen(false);
        }
      }
    },
    [
      activeInputId,
      closeKeyboard,
      config.autoHideOnSubmit,
      config.soundEnabled,
      getInputEl,
      showNotice,
      values,
    ],
  );

  // Listen for physical keyboard Arrow / Enter / Escape keys while simulator keyboard is open
  useEffect(() => {
    if (!isActiveTab || !isKeyboardOpen) return;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        handleMove('up');
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        handleMove('down');
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        handleMove('left');
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        handleMove('right');
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        applyKeyAction(focusedKey);
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        closeKeyboard();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isActiveTab, isKeyboardOpen, handleMove, applyKeyAction, focusedKey, closeKeyboard]);

  const filteredMedia = useMemo(() => {
    const q = values.search.trim().toLowerCase();
    if (!q) return SAMPLE_MEDIA;
    return SAMPLE_MEDIA.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        String(item.year).includes(q),
    );
  }, [values.search]);

  const inputMeta: Record<SimulatorInputId, { label: string; isPassword?: boolean }> = {
    search: { label: 'Search movies, series, or genres' },
    'addon-url': { label: 'Paste addon manifest URL (https://...)' },
    'profile-email': { label: 'Stremio account email' },
  };

  const handleScreenSwitch = (next: MockScreen) => {
    setMockScreen(next);
    setIsKeyboardOpen(false);
    setSelectedTitle(null);
  };

  const focusPrimaryInputForScreen = () => {
    const targetId: SimulatorInputId =
      mockScreen === 'board'
        ? 'search'
        : mockScreen === 'addons'
          ? 'addon-url'
          : 'profile-email';
    const el = getInputEl(targetId);
    el?.focus();
    openForInput(targetId);
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_272px] xl:items-start">
      {/* Main 10-Foot Simulated Stremio Desktop Viewport */}
      <div className="flex flex-col">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Live Stremio TV Simulator
            </h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Click any text input below to trigger the internal popup keyboard and test TV remote navigation.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{config.layout === 'qwerty' ? 'QWERTY' : 'ABC TV Grid'}</span>
            <span aria-hidden="true">·</span>
            <span>{config.position === 'bottom-dock' ? 'Bottom Dock' : 'Floating'}</span>
            <span aria-hidden="true">·</span>
            <span>{isKeyboardOpen ? 'Keyboard Open' : 'Keyboard Hidden'}</span>
          </div>
        </div>

        {/* Simulated TV Frame */}
        <div
          className="relative flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0C0B17] shadow-2xl"
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest('input') && !target.closest('button')) {
              closeKeyboard();
            }
          }}
        >
          {/* Simulated Stremio Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#100E1F] px-5 py-3.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#7B5BF5] text-white">
                <Tv className="h-4 w-4" />
              </div>
              <span className="font-display text-sm font-semibold text-white whitespace-nowrap">
                Stremio Desktop Preview
              </span>
            </div>

            {/* Interactive Search Bar (always reachable in Board mode) */}
            <div className="relative mx-auto w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="search"
                value={values.search}
                onChange={(e) => {
                  if (mockScreen !== 'board') setMockScreen('board');
                  setValues((prev) => ({ ...prev, search: e.target.value }));
                }}
                onFocus={() => {
                  if (mockScreen !== 'board') setMockScreen('board');
                  if (config.triggerMode === 'focus-or-click') {
                    openForInput('search');
                  }
                }}
                onClick={() => {
                  if (mockScreen !== 'board') setMockScreen('board');
                  openForInput('search');
                }}
                placeholder="Search or paste link"
                className={`h-10 w-full rounded-lg border bg-[#19172E] pl-10 pr-9 text-sm text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                  activeInputId === 'search' && isKeyboardOpen
                    ? 'border-[#7B5BF5] ring-2 ring-[#7B5BF5]/35'
                    : 'border-white/[0.1] hover:border-white/[0.2]'
                }`}
              />
              {values.search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (searchInputRef.current) {
                      setNativeInputValue(searchInputRef.current, '', 0);
                    } else {
                      setValues((prev) => ({ ...prev, search: '' }));
                    }
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="hidden text-xs text-slate-400 sm:block whitespace-nowrap">
              10-Foot UI
            </div>
          </div>

          {/* Simulated Stremio Interior: Left Rail + Content */}
          <div className="grid flex-1 grid-cols-1 md:grid-cols-[172px_minmax(0,1fr)]">
            {/* Mock Stremio Left Rail */}
            <aside className="flex flex-row gap-1 border-b border-white/[0.06] bg-[#0E0D1B] p-2.5 md:flex-col md:border-b-0 md:border-r">
              <button
                type="button"
                onClick={() => handleScreenSwitch('board')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  mockScreen === 'board'
                    ? 'bg-[#7B5BF5]/20 text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Film className="h-4 w-4 shrink-0" />
                Board & Search
              </button>
              <button
                type="button"
                onClick={() => handleScreenSwitch('addons')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  mockScreen === 'addons'
                    ? 'bg-[#7B5BF5]/20 text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Puzzle className="h-4 w-4 shrink-0" />
                Add Addon URL
              </button>
              <button
                type="button"
                onClick={() => handleScreenSwitch('account')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  mockScreen === 'account'
                    ? 'bg-[#7B5BF5]/20 text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <User className="h-4 w-4 shrink-0" />
                Account Input
              </button>
            </aside>

            {/* Mock Content Canvas */}
            <div className="relative flex-1 p-5 pb-44">
              {submittedNotice && (
                <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
                  <span>{submittedNotice}</span>
                  <button
                    type="button"
                    onClick={() => setSubmittedNotice(null)}
                    className="ml-3 text-emerald-200 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {mockScreen === 'board' && (
                <div>
                  <div className="mb-4 flex items-baseline justify-between gap-2">
                    <h2 className="text-base font-semibold text-white">
                      {values.search.trim()
                        ? `Search Results for "${values.search.trim()}"`
                        : 'Popular on Board'}
                    </h2>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {filteredMedia.length} {filteredMedia.length === 1 ? 'title' : 'titles'}
                    </span>
                  </div>

                  {selectedTitle && (
                    <div className="mb-4 flex items-center justify-between rounded-lg border border-[#7B5BF5]/35 bg-[#7B5BF5]/10 px-4 py-2.5 text-xs text-slate-200">
                      <div>
                        <span className="font-semibold text-white">{selectedTitle.title}</span>
                        <span className="mx-2 text-slate-400">·</span>
                        <span>
                          {selectedTitle.type} · {selectedTitle.year} · IMDb {selectedTitle.rating}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTitle(null)}
                        className="text-slate-300 hover:text-white whitespace-nowrap"
                      >
                        Close
                      </button>
                    </div>
                  )}

                  {filteredMedia.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.07] bg-[#131224] px-6 py-12 text-center">
                      <p className="text-sm font-medium text-slate-200">
                        No sample titles matched "{values.search.trim()}"
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try typing Orbital, Nordic, Kyoto, Desert, Lisboa, or Atlantic using the popup keyboard.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (searchInputRef.current) {
                            setNativeInputValue(searchInputRef.current, '', 0);
                          } else {
                            setValues((prev) => ({ ...prev, search: '' }));
                          }
                        }}
                        className="mt-4 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.1]"
                      >
                        Reset Search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                      {filteredMedia.map((item) => {
                        const imgFailed = !item.poster || brokenImages[item.id];
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedTitle(item)}
                            className="group flex flex-col text-left focus:outline-none"
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-white/[0.08] bg-[#151428] transition-transform duration-150 group-hover:scale-[1.03] group-focus-visible:ring-2 group-focus-visible:ring-[#7B5BF5]">
                              {!imgFailed && item.poster ? (
                                <img
                                  src={item.poster}
                                  alt={`${item.title} poster artwork`}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`flex h-full w-full flex-col justify-end bg-gradient-to-br p-3 ${item.fallbackGradient}`}
                                >
                                  <span className="font-display text-sm font-semibold leading-tight text-white">
                                    {item.title}
                                  </span>
                                  <span className="mt-1 text-[11px] text-slate-300">
                                    {item.subtitle}
                                  </span>
                                </div>
                              )}
                              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                              <span className="absolute bottom-2 right-2 font-mono text-[11px] font-medium text-slate-100 tabular-nums">
                                {item.rating}
                              </span>
                            </div>
                            <span className="mt-2 truncate text-xs font-medium text-slate-100">
                              {item.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {item.year} · {item.genre}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {mockScreen === 'addons' && (
                <div className="max-w-lg">
                  <h2 className="text-base font-semibold text-white">Test Addon URL Input</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Click the field below to test typing URLs with the <span className="font-mono text-slate-200">?123</span> symbol layer (includes quick <span className="font-mono text-slate-200">https://</span> and <span className="font-mono text-slate-200">.com</span> keys).
                  </p>
                  <label className="mt-4 block text-xs font-medium text-slate-300" htmlFor="sim-addon-url">
                    Addon Manifest URL
                  </label>
                  <input
                    id="sim-addon-url"
                    ref={addonInputRef}
                    type="url"
                    value={values['addon-url']}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, 'addon-url': e.target.value }))
                    }
                    onFocus={() => {
                      if (config.triggerMode === 'focus-or-click') openForInput('addon-url');
                    }}
                    onClick={() => openForInput('addon-url')}
                    placeholder="https://example.com/manifest.json"
                    className={`mt-1.5 h-11 w-full rounded-lg border bg-[#19172E] px-3.5 font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none ${
                      activeInputId === 'addon-url' && isKeyboardOpen
                        ? 'border-[#7B5BF5] ring-2 ring-[#7B5BF5]/35'
                        : 'border-white/[0.1]'
                    }`}
                  />
                </div>
              )}

              {mockScreen === 'account' && (
                <div className="max-w-lg">
                  <h2 className="text-base font-semibold text-white">Test Email & Text Inputs</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    The popup keyboard hooks into every text, search, URL, email, and password field inside Stremio automatically.
                  </p>
                  <label className="mt-4 block text-xs font-medium text-slate-300" htmlFor="sim-email">
                    Account Email
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="sim-email"
                      ref={emailInputRef}
                      type="email"
                      value={values['profile-email']}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, 'profile-email': e.target.value }))
                      }
                      onFocus={() => {
                        if (config.triggerMode === 'focus-or-click') openForInput('profile-email');
                      }}
                      onClick={() => openForInput('profile-email')}
                      placeholder="name@example.com"
                      className={`h-11 w-full rounded-lg border bg-[#19172E] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                        activeInputId === 'profile-email' && isKeyboardOpen
                          ? 'border-[#7B5BF5] ring-2 ring-[#7B5BF5]/35'
                          : 'border-white/[0.1]'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Internal Popup Keyboard Overlay */}
          <PopupKeyboard
            isOpen={isKeyboardOpen}
            config={config}
            rows={rows}
            cursor={safeCursor}
            previewText={activeInputId ? values[activeInputId] : ''}
            inputLabel={activeInputId ? inputMeta[activeInputId].label : 'Select a text box'}
            isPassword={activeInputId ? inputMeta[activeInputId].isPassword : false}
            onKeyPress={applyKeyAction}
            onCursorHover={setCursor}
          />
        </div>
      </div>

      {/* Interactive Virtual TV Remote Sidebar */}
      <VirtualRemote
        isKeyboardOpen={isKeyboardOpen}
        cursor={safeCursor}
        focusedKey={focusedKey}
        onMove={handleMove}
        onOk={() => applyKeyAction(focusedKey)}
        onBack={closeKeyboard}
        onQuickPaste={() =>
          applyKeyAction({ id: 'remote-paste', label: 'Paste', action: 'paste' })
        }
        onQuickBackspace={() =>
          applyKeyAction({ id: 'remote-bksp', label: '⌫', action: 'backspace' })
        }
        onQuickSpace={() =>
          applyKeyAction({ id: 'remote-space', label: 'Space', value: ' ', action: 'space' })
        }
        onQuickSubmit={() =>
          applyKeyAction({ id: 'remote-submit', label: 'Search', action: 'submit' })
        }
        onOpenSearch={focusPrimaryInputForScreen}
      />
    </div>
  );
};
