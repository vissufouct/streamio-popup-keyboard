import type { ExportTarget, KeyboardConfig } from '../types/keyboard';

function buildCoreRuntimeScript(config: KeyboardConfig, readEnhancedSettings: boolean): string {
  const serializedConfig = JSON.stringify(config, null, 2)
    .split('\n')
    .map((line, idx) => (idx === 0 ? line : `  ${line}`))
    .join('\n');

  const enhancedSettingsSnippet = readEnhancedSettings
    ? `
  function loadRuntimeConfig() {
    const cfg = Object.assign({}, DEFAULT_CONFIG);
    try {
      const api = window.StremioEnhancedAPI && window.StremioEnhancedAPI.Settings;
      if (api && typeof api.get === 'function') {
        const keys = ['layout', 'accentPreset', 'triggerMode', 'position', 'scale', 'theme', 'wrapNavigation', 'autoHideOnSubmit', 'soundEnabled', 'showQuickRow'];
        for (const k of keys) {
          const val = api.get(k);
          if (val !== undefined && val !== null && val !== '') {
            cfg[k] = val;
          }
        }
      }
    } catch (_) {
      // Fallback safely to bundled defaults
    }
    return cfg;
  }`
    : `
  function loadRuntimeConfig() {
    return Object.assign({}, DEFAULT_CONFIG);
  }`;

  return `(function () {
  'use strict';

  if (window.__STREMIO_TV_OSK_LOADED__) return;
  window.__STREMIO_TV_OSK_LOADED__ = true;

  const DEFAULT_CONFIG = ${serializedConfig};
${enhancedSettingsSnippet}

  const CONFIG = loadRuntimeConfig();

  const THEMES = {
    'stremio-violet': {
      panelBg: 'rgba(13, 14, 26, 0.96)',
      panelBorder: 'rgba(123, 91, 245, 0.34)',
      keyBg: '#1A1C33',
      keyMutedBg: '#141528',
      keyText: '#F8FAFC',
      keyBorder: 'rgba(255, 255, 255, 0.1)',
      accentBg: '#7B5BF5',
      accentText: '#FFFFFF',
      focusRing: '#A78BFA',
      metaText: '#94A3B8',
    },
    'obsidian-cinema': {
      panelBg: 'rgba(11, 14, 20, 0.96)',
      panelBorder: 'rgba(255, 255, 255, 0.14)',
      keyBg: '#171C28',
      keyMutedBg: '#121620',
      keyText: '#F1F5F9',
      keyBorder: 'rgba(255, 255, 255, 0.09)',
      accentBg: '#E2E8F0',
      accentText: '#0B0E14',
      focusRing: '#CBD5E1',
      metaText: '#94A3B8',
    },
    'high-contrast': {
      panelBg: 'rgba(6, 8, 12, 0.98)',
      panelBorder: 'rgba(255, 255, 255, 0.32)',
      keyBg: '#161B26',
      keyMutedBg: '#0E121A',
      keyText: '#FFFFFF',
      keyBorder: 'rgba(255, 255, 255, 0.28)',
      accentBg: '#FACC15',
      accentText: '#09090B',
      focusRing: '#FACC15',
      metaText: '#CBD5E1',
    },
  };

  const SCALE_PRESETS = {
    compact: { keyHeight: 40, fontSize: 15, maxWidth: 680, pad: 12, gap: 6 },
    'tv-standard': { keyHeight: 50, fontSize: 18, maxWidth: 860, pad: 16, gap: 8 },
    'tv-large': { keyHeight: 60, fontSize: 22, maxWidth: 1020, pad: 20, gap: 10 },
  };

  const state = {
    open: false,
    layer: 'lower',
    cursor: { row: 1, col: 0 },
    activeInput: null,
    audioCtx: null,
  };

  function isTextInput(el) {
    if (!el || !(el instanceof HTMLElement)) return false;
    if (el.closest && el.closest('#stremio-tv-osk-host')) return false;
    if (el.tagName === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (el.tagName === 'INPUT') {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      const allowed = ['text', 'search', 'email', 'url', 'password', 'tel', 'number'];
      return allowed.includes(type) && !el.readOnly && !el.disabled;
    }
    return false;
  }

  function playTick(kind) {
    if (!CONFIG.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(function () {});
      const now = state.audioCtx.currentTime;
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      const freqs = { nav: 420, type: 620, submit: 780, dismiss: 310 };
      const f = freqs[kind] || 440;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.032);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch (_) {}
  }

  function setReactInputValue(el, nextValue, caretPos) {
    const proto =
      el.tagName === 'TEXTAREA'
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, nextValue);
    } else {
      el.value = nextValue;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof caretPos === 'number' && typeof el.setSelectionRange === 'function') {
      try {
        el.setSelectionRange(caretPos, caretPos);
      } catch (_) {}
    }
  }

  function buildRows() {
    const hasAccents = CONFIG.accentPreset !== 'none';
    const makeChars = function (arr) {
      return arr.map(function (ch) {
        return { label: ch, value: ch, action: 'char', span: 1, tone: 'default' };
      });
    };
    const rows = [];

    if (state.layer === 'symbols') {
      rows.push(makeChars(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']));
      rows.push(makeChars(['@', '#', '$', '_', '&', '-', '+', '(', ')', '/']));
      rows.push(
        [{ label: 'https://', value: 'https://', action: 'char', span: 2, tone: 'muted' }]
          .concat(makeChars([':', ';', '.', ',', '?', '!']))
          .concat([{ label: '.com', value: '.com', action: 'char', span: 2, tone: 'muted' }])
      );
      const bottom = [{ label: 'ABC', action: 'abc', span: 1.5, tone: 'muted' }];
      if (hasAccents) bottom.push({ label: 'ÁÑÇ', action: 'accents', span: 1.25, tone: 'muted' });
      if (!CONFIG.showQuickRow) bottom.push({ label: 'Paste', action: 'paste', span: 1.5, tone: 'muted' });
      bottom.push({ label: 'Space', value: ' ', action: 'space', span: hasAccents ? 2.75 : 3.75, tone: 'default' });
      bottom.push({ label: '⌫', action: 'backspace', span: 1.5, tone: 'muted' });
      bottom.push({ label: 'Search', action: 'submit', span: 2, tone: 'accent' });
      rows.push(bottom);
    } else if (state.layer === 'accents' && hasAccents) {
      const sets =
        CONFIG.accentPreset === 'pt-es'
          ? [
              ['á', 'à', 'â', 'ã', 'é', 'ê', 'í', 'ó'],
              ['ô', 'õ', 'ú', 'ü', 'ç', 'ñ', '¡', '¿'],
              ['Á', 'Ã', 'É', 'Í', 'Ó', 'Õ', 'Ú', 'Ç'],
            ]
          : [
              ['à', 'â', 'ä', 'ç', 'é', 'è', 'ê', 'ë'],
              ['î', 'ï', 'ô', 'ö', 'ù', 'û', 'ü', 'ß'],
              ['À', 'Ä', 'Ç', 'É', 'È', 'Ö', 'Ü', 'Œ'],
            ];
      sets.forEach(function (r) { rows.push(makeChars(r)); });
      const accBottom = [
        { label: 'ABC', action: 'abc', span: 1.5, tone: 'muted' },
        { label: '123', action: 'symbols', span: 1.25, tone: 'muted' },
      ];
      if (!CONFIG.showQuickRow) accBottom.push({ label: 'Paste', action: 'paste', span: 1.25, tone: 'muted' });
      accBottom.push({ label: 'Space', value: ' ', action: 'space', span: CONFIG.showQuickRow ? 2.5 : 2, tone: 'default' });
      accBottom.push({ label: '⌫', action: 'backspace', span: 1.25, tone: 'muted' });
      accBottom.push({ label: 'Search', action: 'submit', span: 1.75, tone: 'accent' });
      rows.push(accBottom);
    } else if (CONFIG.layout === 'abc') {
      const up = state.layer === 'upper';
      [
        ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        ['h', 'i', 'j', 'k', 'l', 'm', 'n'],
        ['o', 'p', 'q', 'r', 's', 't', 'u'],
        ['v', 'w', 'x', 'y', 'z', '-', '.'],
      ].forEach(function (r) {
        rows.push(makeChars(r.map(function (c) { return up && /[a-z]/.test(c) ? c.toUpperCase() : c; })));
      });
      const bottom = [
        { label: up ? 'CAPS' : 'Shift', action: 'shift', span: 1.25, tone: up ? 'accent' : 'muted' },
        { label: '123', action: 'symbols', span: 1.1, tone: 'muted' },
      ];
      if (hasAccents) bottom.push({ label: 'ÁÇ', action: 'accents', span: 1, tone: 'muted' });
      if (!CONFIG.showQuickRow) bottom.push({ label: 'Paste', action: 'paste', span: 1.25, tone: 'muted' });
      bottom.push({ label: 'Space', value: ' ', action: 'space', span: hasAccents ? 1.75 : 2.5, tone: 'default' });
      bottom.push({ label: '⌫', action: 'backspace', span: 1.15, tone: 'muted' });
      bottom.push({ label: 'Search', action: 'submit', span: 1.5, tone: 'accent' });
      rows.push(bottom);
    } else {
      const up = state.layer === 'upper';
      const toCase = function (arr) { return arr.map(function (c) { return up ? c.toUpperCase() : c; }); };
      rows.push(makeChars(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']));
      rows.push(makeChars(toCase(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'])));
      rows.push(makeChars(toCase(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'])));
      rows.push(
        [{ label: up ? 'CAPS' : '⇧', action: 'shift', span: 1.5, tone: up ? 'accent' : 'muted' }]
          .concat(makeChars(toCase(['z', 'x', 'c', 'v', 'b', 'n', 'm'])))
          .concat([{ label: '⌫', action: 'backspace', span: 1.5, tone: 'muted' }])
      );
      const bottom = [{ label: '?123', action: 'symbols', span: 1.5, tone: 'muted' }];
      if (hasAccents) bottom.push({ label: 'ÁÑÇ', action: 'accents', span: 1.35, tone: 'muted' });
      if (!CONFIG.showQuickRow) bottom.push({ label: 'Paste', action: 'paste', span: 1.5, tone: 'muted' });
      bottom.push({ label: 'Space', value: ' ', action: 'space', span: hasAccents ? 3 : 4.25, tone: 'default' });
      bottom.push({ label: '.', value: '.', action: 'char', span: 1, tone: 'muted' });
      bottom.push({ label: 'Search', action: 'submit', span: 2, tone: 'accent' });
      rows.push(bottom);
    }

    if (CONFIG.showQuickRow) {
      rows.push([
        { label: 'Paste', action: 'paste', span: 1.75, tone: 'muted' },
        { label: 'Clear', action: 'clear', span: 1.5, tone: 'muted' },
        { label: 'Space', value: ' ', action: 'space', span: 2.5, tone: 'muted' },
        { label: 'Delete', action: 'backspace', span: 1.75, tone: 'muted' },
        { label: 'Hide', action: 'hide', span: 1.75, tone: 'muted' },
      ]);
    }
    return rows;
  }

  function rowCenters(row) {
    const total = row.reduce(function (s, k) { return s + (k.span || 1); }, 0);
    let acc = 0;
    return row.map(function (k) {
      const span = k.span || 1;
      const center = (acc + span / 2) / total;
      acc += span;
      return center;
    });
  }

  function move(dir) {
    const rows = buildRows();
    const r = Math.max(0, Math.min(rows.length - 1, state.cursor.row));
    const c = Math.max(0, Math.min(rows[r].length - 1, state.cursor.col));
    const wrap = !!CONFIG.wrapNavigation;

    if (dir === 'left' || dir === 'right') {
      const len = rows[r].length;
      let nc = c + (dir === 'left' ? -1 : 1);
      if (nc < 0) nc = wrap ? len - 1 : 0;
      if (nc >= len) nc = wrap ? 0 : len - 1;
      state.cursor = { row: r, col: nc };
      playTick('nav');
      render();
      return;
    }

    let nr = r + (dir === 'up' ? -1 : 1);
    if (nr < 0) nr = wrap ? rows.length - 1 : 0;
    if (nr >= rows.length) nr = wrap ? 0 : rows.length - 1;
    if (nr === r) return;

    const fromX = rowCenters(rows[r])[c] || 0.5;
    const targets = rowCenters(rows[nr]);
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < targets.length; i++) {
      const d = Math.abs(targets[i] - fromX);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    state.cursor = { row: nr, col: best };
    playTick('nav');
    render();
  }

  function applyKey(keyDef) {
    const el = state.activeInput;
    if (!keyDef) return;

    if (keyDef.action === 'hide') {
      closeKeyboard();
      return;
    }
    if (keyDef.action === 'shift') {
      state.layer = state.layer === 'upper' ? 'lower' : 'upper';
      playTick('nav');
      render();
      return;
    }
    if (keyDef.action === 'symbols') {
      state.layer = 'symbols';
      playTick('nav');
      render();
      return;
    }
    if (keyDef.action === 'accents') {
      state.layer = 'accents';
      playTick('nav');
      render();
      return;
    }
    if (keyDef.action === 'abc') {
      state.layer = 'lower';
      playTick('nav');
      render();
      return;
    }

    if (!el || !document.contains(el)) {
      closeKeyboard();
      return;
    }

    const current = el.value || '';
    const start = typeof el.selectionStart === 'number' ? el.selectionStart : current.length;
    const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : current.length;

    if (keyDef.action === 'char' || keyDef.action === 'space') {
      const text = keyDef.value || ' ';
      const next = current.slice(0, start) + text + current.slice(end);
      setReactInputValue(el, next, start + text.length);
      playTick('type');
      renderPreview();
      return;
    }

    if (keyDef.action === 'backspace') {
      if (start !== end) {
        const next = current.slice(0, start) + current.slice(end);
        setReactInputValue(el, next, start);
      } else if (start > 0) {
        const next = current.slice(0, start - 1) + current.slice(start);
        setReactInputValue(el, next, start - 1);
      }
      playTick('type');
      renderPreview();
      return;
    }

    if (keyDef.action === 'paste') {
      const insertText = function (text) {
        if (!text) return;
        const latest = el.value || '';
        const s = typeof el.selectionStart === 'number' ? el.selectionStart : latest.length;
        const e = typeof el.selectionEnd === 'number' ? el.selectionEnd : latest.length;
        const next = latest.slice(0, s) + text + latest.slice(e);
        setReactInputValue(el, next, s + text.length);
        playTick('type');
        renderPreview();
      };
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        navigator.clipboard.readText().then(function (clip) {
          insertText(clip);
        }).catch(function () {
          try {
            el.focus();
            document.execCommand('paste');
            renderPreview();
          } catch (_) {}
        });
      } else {
        try {
          el.focus();
          document.execCommand('paste');
          renderPreview();
        } catch (_) {}
      }
      return;
    }

    if (keyDef.action === 'clear') {
      setReactInputValue(el, '', 0);
      playTick('type');
      renderPreview();
      return;
    }

    if (keyDef.action === 'submit') {
      playTick('submit');
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      if (el.form && typeof el.form.requestSubmit === 'function') {
        try { el.form.requestSubmit(); } catch (_) {}
      }
      if (CONFIG.autoHideOnSubmit) {
        closeKeyboard();
      }
    }
  }

  // Mount isolated Shadow DOM UI
  const host = document.createElement('div');
  host.id = 'stremio-tv-osk-host';
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'open' });

  const theme = THEMES[CONFIG.theme] || THEMES['stremio-violet'];
  const scale = SCALE_PRESETS[CONFIG.scale] || SCALE_PRESETS['tv-standard'];

  const styleEl = document.createElement('style');
  styleEl.textContent = \`
    * { box-sizing: border-box; font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .osk-shell {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translate(-50%, 24px);
      opacity: 0;
      pointer-events: none;
      width: min(94vw, \${scale.maxWidth}px);
      background: \${theme.panelBg};
      border: 1px solid \${theme.panelBorder};
      border-radius: 16px;
      padding: \${scale.pad}px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(16px);
      transition: transform 165ms cubic-bezier(0.16, 1, 0.3, 1), opacity 165ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .osk-shell.is-open {
      transform: translate(-50%, 0);
      opacity: 1;
      pointer-events: auto;
    }
    .osk-shell.is-floating {
      bottom: auto;
      transform: translate(-50%, 10px);
    }
    .osk-shell.is-floating.is-open {
      transform: translate(-50%, 0);
    }
    .osk-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: \${scale.gap + 2}px;
      padding-bottom: \${scale.gap}px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .osk-preview {
      color: \${theme.keyText};
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }
    .osk-hint {
      color: \${theme.metaText};
      font-size: 12px;
      white-space: nowrap;
    }
    .osk-rows {
      display: flex;
      flex-direction: column;
      gap: \${scale.gap}px;
    }
    .osk-row {
      display: flex;
      gap: \${scale.gap}px;
    }
    .osk-key {
      flex: 1 1 0;
      height: \${scale.keyHeight}px;
      border-radius: 10px;
      border: 1px solid \${theme.keyBorder};
      background: \${theme.keyBg};
      color: \${theme.keyText};
      font-size: \${scale.fontSize}px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      outline: none;
      transition: transform 110ms ease, background-color 110ms ease, box-shadow 110ms ease;
    }
    .osk-key[data-tone="muted"] {
      background: \${theme.keyMutedBg};
      font-size: \${Math.max(13, scale.fontSize - 3)}px;
    }
    .osk-key[data-tone="accent"] {
      background: \${theme.accentBg};
      color: \${theme.accentText};
      border-color: transparent;
    }
    .osk-key:hover,
    .osk-key.is-focused {
      transform: scale(1.045);
      box-shadow: 0 0 0 2.5px \${theme.focusRing}, 0 8px 20px rgba(0, 0, 0, 0.42);
      z-index: 2;
    }
  \`;

  const shell = document.createElement('div');
  shell.className = 'osk-shell' + (CONFIG.position === 'floating' ? ' is-floating' : '');

  const bar = document.createElement('div');
  bar.className = 'osk-bar';
  const previewEl = document.createElement('div');
  previewEl.className = 'osk-preview';
  const hintEl = document.createElement('div');
  hintEl.className = 'osk-hint';
  hintEl.textContent = 'Arrows: Move · Enter: Type · Esc: Close';
  bar.appendChild(previewEl);
  bar.appendChild(hintEl);

  const rowsWrap = document.createElement('div');
  rowsWrap.className = 'osk-rows';

  shell.appendChild(bar);
  shell.appendChild(rowsWrap);
  shadow.appendChild(styleEl);
  shadow.appendChild(shell);

  function ensureMounted() {
    if (document.body && !document.getElementById('stremio-tv-osk-host')) {
      document.body.appendChild(host);
    }
  }

  function positionShell() {
    if (CONFIG.position !== 'floating' || !state.activeInput) {
      shell.style.top = '';
      shell.style.left = '50%';
      return;
    }
    const rect = state.activeInput.getBoundingClientRect();
    const estimatedHeight = 330;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= estimatedHeight + 16
        ? rect.bottom + 12
        : Math.max(16, rect.top - estimatedHeight - 12);
    shell.style.top = Math.round(top) + 'px';
    shell.style.left = '50%';
  }

  function renderPreview() {
    if (!state.activeInput) return;
    const isPass = (state.activeInput.getAttribute('type') || '').toLowerCase() === 'password';
    const val = state.activeInput.value || '';
    const label = state.activeInput.getAttribute('placeholder') || 'Active text input';
    previewEl.textContent = val ? (isPass ? '•'.repeat(val.length) : val) : label;
  }

  function render() {
    ensureMounted();
    shell.classList.toggle('is-open', state.open);
    if (!state.open) return;

    positionShell();
    renderPreview();

    const rows = buildRows();
    state.cursor.row = Math.max(0, Math.min(rows.length - 1, state.cursor.row));
    state.cursor.col = Math.max(0, Math.min(rows[state.cursor.row].length - 1, state.cursor.col));

    rowsWrap.innerHTML = '';
    rows.forEach(function (row, rIdx) {
      const rowEl = document.createElement('div');
      rowEl.className = 'osk-row';
      row.forEach(function (keyDef, cIdx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'osk-key' + (rIdx === state.cursor.row && cIdx === state.cursor.col ? ' is-focused' : '');
        btn.style.flexGrow = String(keyDef.span || 1);
        btn.dataset.tone = keyDef.tone || 'default';
        btn.textContent = keyDef.label;

        btn.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          state.cursor = { row: rIdx, col: cIdx };
          applyKey(keyDef);
          render();
        });
        btn.addEventListener('mouseenter', function () {
          state.cursor = { row: rIdx, col: cIdx };
          render();
        });
        rowEl.appendChild(btn);
      });
      rowsWrap.appendChild(rowEl);
    });
  }

  function openKeyboard(inputEl) {
    state.activeInput = inputEl;
    state.open = true;
    render();
  }

  function closeKeyboard() {
    if (!state.open) return;
    state.open = false;
    playTick('dismiss');
    render();
  }

  // Trigger listeners
  document.addEventListener(
    'click',
    function (ev) {
      const target = ev.target;
      if (isTextInput(target)) {
        openKeyboard(target);
      } else if (state.open && !(target && target.closest && target.closest('#stremio-tv-osk-host'))) {
        closeKeyboard();
      }
    },
    true
  );

  if (CONFIG.triggerMode === 'focus-or-click') {
    document.addEventListener(
      'focusin',
      function (ev) {
        if (isTextInput(ev.target)) {
          openKeyboard(ev.target);
        }
      },
      true
    );
  }

  // TV Remote D-Pad & Keyboard Navigation
  window.addEventListener(
    'keydown',
    function (ev) {
      if (!state.open) return;

      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        ev.stopPropagation();
        move('up');
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        ev.stopPropagation();
        move('down');
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        ev.stopPropagation();
        move('left');
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        ev.stopPropagation();
        move('right');
      } else if (ev.key === 'Enter' || ev.key === 'Select') {
        ev.preventDefault();
        ev.stopPropagation();
        const rows = buildRows();
        const activeKey = rows[state.cursor.row] && rows[state.cursor.row][state.cursor.col];
        applyKey(activeKey);
      } else if (ev.key === 'Escape' || ev.key === 'GoBack' || ev.key === 'BrowserBack') {
        ev.preventDefault();
        ev.stopPropagation();
        closeKeyboard();
      }
    },
    true
  );

  window.addEventListener('resize', function () {
    if (state.open) positionShell();
  });

  // Keep host attached across Stremio SPA view transitions
  const observer = new MutationObserver(function () {
    ensureMounted();
    if (state.open && state.activeInput && !document.contains(state.activeInput)) {
      closeKeyboard();
    }
  });

  if (document.body) {
    ensureMounted();
    observer.observe(document.body, { childList: true, subtree: false });
  } else {
    window.addEventListener('DOMContentLoaded', function () {
      ensureMounted();
      observer.observe(document.body, { childList: true, subtree: false });
    });
  }
})();`;
}

export function generateStremioEnhancedPlugin(config: KeyboardConfig): string {
  const header = `// ==Plugin==
// @name Stremio TV Popup Keyboard
// @version 1.0.0
// @author Stremio TV Keyboard Studio
// @description Internal D-pad navigable popup on-screen keyboard that opens whenever you click or focus a text box in Stremio.
// @setting layout | select | Keyboard Layout | ${config.layout} | Choose between QWERTY and ABC TV Grid
// @setting position | select | Position | ${config.position} | Bottom Dock or Floating near active input
// @setting scale | select | Key Size | ${config.scale} | Compact, TV Standard, or Extra Large
// @setting theme | select | Color Theme | ${config.theme} | Visual theme matching Stremio
// @setting wrapNavigation | toggle | Wrap D-Pad Edges | ${config.wrapNavigation} | Wrap cursor around opposite edges
// @setting autoHideOnSubmit | toggle | Auto-Hide on Search | ${config.autoHideOnSubmit} | Close keyboard when pressing Search
// @setting soundEnabled | toggle | Key Click Sound | ${config.soundEnabled} | Subtle audio click on navigation and typing
// ==/Plugin==

`;
  return header + buildCoreRuntimeScript(config, true);
}

export function generateUserscript(config: KeyboardConfig): string {
  const header = `// ==UserScript==
// @name         Stremio TV Popup Keyboard
// @namespace    https://web.stremio.com/
// @version      1.0.0
// @description  Internal TV remote D-pad popup keyboard that automatically opens when clicking or focusing any text box in Stremio Web.
// @match        https://web.stremio.com/*
// @match        https://app.stremio.com/*
// @match        http://127.0.0.1:11470/*
// @match        http://localhost:11470/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

`;
  return header + buildCoreRuntimeScript(config, false);
}

export function generateExtensionManifest(): string {
  return JSON.stringify(
    {
      manifest_version: 3,
      name: 'Stremio TV Popup Keyboard',
      version: '1.0.0',
      description:
        'Automatically opens a TV-remote D-pad navigable internal keyboard whenever you click or focus a text box in Stremio Web.',
      permissions: ['clipboardRead'],
      content_scripts: [
        {
          matches: [
            'https://web.stremio.com/*',
            'https://app.stremio.com/*',
            'http://127.0.0.1:11470/*',
            'http://localhost:11470/*',
          ],
          js: ['content.js'],
          run_at: 'document_idle',
        },
      ],
    },
    null,
    2,
  );
}

export function generateExtensionContentScript(config: KeyboardConfig): string {
  return `/* Stremio TV Popup Keyboard — Manifest V3 Content Script */\n\n${buildCoreRuntimeScript(config, false)}`;
}

export function getPrimaryExportPayload(
  target: ExportTarget,
  config: KeyboardConfig,
): { filename: string; content: string; secondaryFilename?: string; secondaryContent?: string } {
  if (target === 'stremio-enhanced') {
    return {
      filename: 'stremio-tv-keyboard.plugin.js',
      content: generateStremioEnhancedPlugin(config),
    };
  }
  if (target === 'userscript') {
    return {
      filename: 'stremio-tv-keyboard.user.js',
      content: generateUserscript(config),
    };
  }
  return {
    filename: 'content.js',
    content: generateExtensionContentScript(config),
    secondaryFilename: 'manifest.json',
    secondaryContent: generateExtensionManifest(),
  };
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/javascript'): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
