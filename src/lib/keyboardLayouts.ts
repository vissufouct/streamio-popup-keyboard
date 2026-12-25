import type {
  AccentPreset,
  BaseLayout,
  CursorPos,
  KeyboardConfig,
  KeyboardLayer,
  KeyDef,
} from '../types/keyboard';

function charsToKeys(chars: string[], rowPrefix: string): KeyDef[] {
  return chars.map((ch, idx) => ({
    id: `${rowPrefix}-${idx}-${ch}`,
    label: ch,
    value: ch,
    action: 'char',
  }));
}

export function buildKeyboardRows(
  layout: BaseLayout,
  layer: KeyboardLayer,
  accentPreset: AccentPreset,
  showQuickRow: boolean,
): KeyDef[][] {
  const hasAccents = accentPreset !== 'none';
  const rows: KeyDef[][] = [];

  if (layer === 'symbols') {
    rows.push(charsToKeys(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], 'sym-r0'));
    rows.push(charsToKeys(['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'], 'sym-r1'));
    rows.push([
      { id: 'sym-https', label: 'https://', value: 'https://', action: 'char', span: 2, tone: 'muted' },
      ...charsToKeys([':', ';', '.', ',', '?', '!'], 'sym-r2'),
      { id: 'sym-com', label: '.com', value: '.com', action: 'char', span: 2, tone: 'muted' },
    ]);
    rows.push([
      { id: 'sym-back-abc', label: 'ABC', action: 'abc', span: 1.5, tone: 'muted' },
      ...(hasAccents
        ? [{ id: 'sym-acc', label: 'ÁÑÇ', action: 'accents' as const, span: 1.25, tone: 'muted' as const }]
        : []),
      ...(!showQuickRow
        ? [{ id: 'sym-paste', label: 'Paste', action: 'paste' as const, span: 1.5, tone: 'muted' as const }]
        : []),
      { id: 'sym-space', label: 'Space', value: ' ', action: 'space', span: hasAccents ? 2.75 : 3.75 },
      { id: 'sym-bksp', label: '⌫', action: 'backspace', span: 1.5, tone: 'muted' },
      { id: 'sym-submit', label: 'Search', action: 'submit', span: 2, tone: 'accent' },
    ]);
  } else if (layer === 'accents' && hasAccents) {
    const accentRows =
      accentPreset === 'pt-es'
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

    accentRows.forEach((r, idx) => rows.push(charsToKeys(r, `acc-r${idx}`)));
    rows.push([
      { id: 'acc-back-abc', label: 'ABC', action: 'abc', span: 1.5, tone: 'muted' },
      { id: 'acc-sym', label: '123', action: 'symbols', span: 1.25, tone: 'muted' },
      ...(!showQuickRow
        ? [{ id: 'acc-paste', label: 'Paste', action: 'paste' as const, span: 1.25, tone: 'muted' as const }]
        : []),
      { id: 'acc-space', label: 'Space', value: ' ', action: 'space', span: showQuickRow ? 2.5 : 2 },
      { id: 'acc-bksp', label: '⌫', action: 'backspace', span: 1.25, tone: 'muted' },
      { id: 'acc-submit', label: 'Search', action: 'submit', span: 1.75, tone: 'accent' },
    ]);
  } else if (layout === 'abc') {
    const isUpper = layer === 'upper';
    const raw = [
      ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
      ['h', 'i', 'j', 'k', 'l', 'm', 'n'],
      ['o', 'p', 'q', 'r', 's', 't', 'u'],
      ['v', 'w', 'x', 'y', 'z', '-', '.'],
    ].map((row) => row.map((c) => (isUpper && /[a-z]/.test(c) ? c.toUpperCase() : c)));

    raw.forEach((r, idx) => rows.push(charsToKeys(r, `abc-r${idx}`)));
    rows.push([
      { id: 'abc-shift', label: isUpper ? 'CAPS' : 'Shift', action: 'shift', span: 1.25, tone: isUpper ? 'accent' : 'muted' },
      { id: 'abc-sym', label: '123', action: 'symbols', span: 1.1, tone: 'muted' },
      ...(hasAccents
        ? [{ id: 'abc-acc', label: 'ÁÇ', action: 'accents' as const, span: 1, tone: 'muted' as const }]
        : []),
      ...(!showQuickRow
        ? [{ id: 'abc-paste', label: 'Paste', action: 'paste' as const, span: 1.25, tone: 'muted' as const }]
        : []),
      { id: 'abc-space', label: 'Space', value: ' ', action: 'space', span: hasAccents ? 1.75 : 2.5 },
      { id: 'abc-bksp', label: '⌫', action: 'backspace', span: 1.15, tone: 'muted' },
      { id: 'abc-submit', label: 'Search', action: 'submit', span: 1.5, tone: 'accent' },
    ]);
  } else {
    const isUpper = layer === 'upper';
    const r0 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    const r1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'].map((c) =>
      isUpper ? c.toUpperCase() : c,
    );
    const r2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'].map((c) =>
      isUpper ? c.toUpperCase() : c,
    );
    const r3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map((c) => (isUpper ? c.toUpperCase() : c));

    rows.push(charsToKeys(r0, 'qw-r0'));
    rows.push(charsToKeys(r1, 'qw-r1'));
    rows.push(charsToKeys(r2, 'qw-r2'));
    rows.push([
      { id: 'qw-shift', label: isUpper ? 'CAPS' : '⇧', action: 'shift', span: 1.5, tone: isUpper ? 'accent' : 'muted' },
      ...charsToKeys(r3, 'qw-r3'),
      { id: 'qw-bksp', label: '⌫', action: 'backspace', span: 1.5, tone: 'muted' },
    ]);
    rows.push([
      { id: 'qw-sym', label: '?123', action: 'symbols', span: 1.5, tone: 'muted' },
      ...(hasAccents
        ? [{ id: 'qw-acc', label: 'ÁÑÇ', action: 'accents' as const, span: 1.35, tone: 'muted' as const }]
        : []),
      ...(!showQuickRow
        ? [{ id: 'qw-paste', label: 'Paste', action: 'paste' as const, span: 1.5, tone: 'muted' as const }]
        : []),
      { id: 'qw-space', label: 'Space', value: ' ', action: 'space', span: hasAccents ? 3 : 4.25 },
      { id: 'qw-dot', label: '.', value: '.', action: 'char', span: 1, tone: 'muted' },
      { id: 'qw-submit', label: 'Search', action: 'submit', span: 2, tone: 'accent' },
    ]);
  }

  if (showQuickRow) {
    rows.push([
      { id: 'quick-paste', label: 'Paste', action: 'paste', span: 1.75, tone: 'muted' },
      { id: 'quick-clear', label: 'Clear', action: 'clear', span: 1.5, tone: 'muted' },
      { id: 'quick-space', label: 'Space', value: ' ', action: 'space', span: 2.5, tone: 'muted' },
      { id: 'quick-bksp', label: 'Delete', action: 'backspace', span: 1.75, tone: 'muted' },
      { id: 'quick-hide', label: 'Hide', action: 'hide', span: 1.75, tone: 'muted' },
    ]);
  }

  return rows;
}

/**
 * Computes proportional horizontal center [0..1] for each key in a row
 * so D-pad Up/Down feels natural across uneven rows (like Space or Shift).
 */
function getRowKeyCenters(row: KeyDef[]): number[] {
  const spans = row.map((k) => k.span ?? 1);
  const total = spans.reduce((acc, s) => acc + s, 0);
  let running = 0;
  return spans.map((s) => {
    const center = (running + s / 2) / total;
    running += s;
    return center;
  });
}

export function clampCursor(rows: KeyDef[][], cursor: CursorPos): CursorPos {
  if (rows.length === 0) return { row: 0, col: 0 };
  const row = Math.max(0, Math.min(rows.length - 1, cursor.row));
  const col = Math.max(0, Math.min(rows[row].length - 1, cursor.col));
  return { row, col };
}

export function moveCursor(
  rows: KeyDef[][],
  cursor: CursorPos,
  direction: 'up' | 'down' | 'left' | 'right',
  wrap: boolean,
): CursorPos {
  if (rows.length === 0) return { row: 0, col: 0 };
  const safe = clampCursor(rows, cursor);

  if (direction === 'left' || direction === 'right') {
    const rowLen = rows[safe.row].length;
    const delta = direction === 'left' ? -1 : 1;
    let nextCol = safe.col + delta;
    if (nextCol < 0) nextCol = wrap ? rowLen - 1 : 0;
    if (nextCol >= rowLen) nextCol = wrap ? 0 : rowLen - 1;
    return { row: safe.row, col: nextCol };
  }

  const delta = direction === 'up' ? -1 : 1;
  let nextRow = safe.row + delta;
  if (nextRow < 0) nextRow = wrap ? rows.length - 1 : 0;
  if (nextRow >= rows.length) nextRow = wrap ? 0 : rows.length - 1;

  if (nextRow === safe.row) return safe;

  const currentCenters = getRowKeyCenters(rows[safe.row]);
  const targetCenters = getRowKeyCenters(rows[nextRow]);
  const targetX = currentCenters[safe.col] ?? 0.5;

  let bestCol = 0;
  let bestDist = Infinity;
  for (let i = 0; i < targetCenters.length; i++) {
    const dist = Math.abs(targetCenters[i] - targetX);
    if (dist < bestDist) {
      bestDist = dist;
      bestCol = i;
    }
  }

  return { row: nextRow, col: bestCol };
}

let sharedAudioCtx: AudioContext | null = null;

export function playKeyTick(kind: 'nav' | 'type' | 'submit' | 'dismiss' = 'nav'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    const freqMap = {
      nav: 420,
      type: 620,
      submit: 780,
      dismiss: 310,
    };

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqMap[kind], now);
    osc.frequency.exponentialRampToValueAtTime(freqMap[kind] * 0.72, now + 0.032);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Audio playback is optional and fails silently when blocked
  }
}

/**
 * Sets value on a React-controlled HTMLInputElement using the native prototype setter
 * so React's internal value tracker detects the mutation and invokes onChange handlers.
 */
export function setNativeInputValue(
  input: HTMLInputElement | HTMLTextAreaElement,
  nextValue: string,
  caretPos?: number,
): void {
  const proto =
    input instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (nativeSetter) {
    nativeSetter.call(input, nextValue);
  } else {
    input.value = nextValue;
  }

  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));

  if (typeof caretPos === 'number' && typeof input.setSelectionRange === 'function') {
    try {
      input.setSelectionRange(caretPos, caretPos);
    } catch {
      // Some input types (e.g., email in older browsers) disallow setSelectionRange
    }
  }
}

export function getThemeTokens(theme: KeyboardConfig['theme']): {
  panelBg: string;
  panelBorder: string;
  keyBg: string;
  keyMutedBg: string;
  keyText: string;
  keyBorder: string;
  accentBg: string;
  accentText: string;
  focusRing: string;
} {
  if (theme === 'high-contrast') {
    return {
      panelBg: 'rgba(6, 8, 12, 0.98)',
      panelBorder: 'rgba(255, 255, 255, 0.28)',
      keyBg: '#161B26',
      keyMutedBg: '#0E121A',
      keyText: '#FFFFFF',
      keyBorder: 'rgba(255, 255, 255, 0.24)',
      accentBg: '#FACC15',
      accentText: '#09090B',
      focusRing: '#FACC15',
    };
  }
  if (theme === 'obsidian-cinema') {
    return {
      panelBg: 'rgba(11, 14, 20, 0.96)',
      panelBorder: 'rgba(255, 255, 255, 0.1)',
      keyBg: '#171C28',
      keyMutedBg: '#121620',
      keyText: '#F1F5F9',
      keyBorder: 'rgba(255, 255, 255, 0.08)',
      accentBg: '#E2E8F0',
      accentText: '#0B0E14',
      focusRing: '#94A3B8',
    };
  }
  return {
    panelBg: 'rgba(13, 14, 26, 0.96)',
    panelBorder: 'rgba(123, 91, 245, 0.28)',
    keyBg: '#1A1C33',
    keyMutedBg: '#141528',
    keyText: '#F8FAFC',
    keyBorder: 'rgba(255, 255, 255, 0.09)',
    accentBg: '#7B5BF5',
    accentText: '#FFFFFF',
    focusRing: '#9F86FF',
  };
}
