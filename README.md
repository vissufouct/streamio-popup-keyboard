# Stremio TV Keyboard

An internal, TV-remote D-pad navigable popup on-screen keyboard for Stremio that automatically opens whenever you click or focus a text box—complete with a dedicated **Paste** key, QWERTY / ABC TV Grid layouts, symbols, international accents, and React-safe input handling.

> **Important Note on Official Stremio Desktop:**  
> Official Stremio Desktop's **Add Addon** box only accepts Stremio Addon SDK `manifest.json` data feeds (catalogs, metadata, streams) and cannot inject UI elements like a popup keyboard. To use an internal popup keyboard on a TV, install this plugin in **Stremio Enhanced** (desktop client) or **Stremio Web** (`web.stremio.com`).

---

## Copy-Paste Direct Links

### Hosted App Links
Copy and paste these links directly (ensure the app is shared publicly first):

**Stremio Enhanced Plugin (`.plugin.js`):**
```text
https://ais-pre-cr5b2g77zq6l6r62obygck-154920189073.europe-west3.run.app/stremio-tv-keyboard.plugin.js
```

**Stremio Web Userscript (`.user.js`):**
```text
https://ais-pre-cr5b2g77zq6l6r62obygck-154920189073.europe-west3.run.app/stremio-tv-keyboard.user.js
```

### GitHub Raw Link (After Pushing This Repo to GitHub)
Replace `<YOUR_USERNAME>` and `<YOUR_REPO>` with your public GitHub repository details:

```text
https://raw.githubusercontent.com/<YOUR_USERNAME>/<YOUR_REPO>/main/public/stremio-tv-keyboard.plugin.js
```

---

## Installation Instructions

### Option 1: Stremio Enhanced (Recommended for TV Desktop)

1. Download `public/stremio-tv-keyboard.plugin.js` (or open the direct link above and press `Ctrl+S` to save it).
2. Open **Stremio Enhanced** on your TV PC.
3. Go to **Settings → Plugins** and click **Open Plugins Folder**.
4. Copy `stremio-tv-keyboard.plugin.js` into the plugins folder.
5. Enable **Stremio TV Popup Keyboard** in Settings and restart Stremio Enhanced.
6. Click or focus any search box or text input—the internal keyboard will pop up automatically.

### Option 2: Stremio Web (`web.stremio.com`) with Tampermonkey / Violentmonkey

1. Install **Tampermonkey** or **Violentmonkey** in Chrome, Edge, Brave, or Firefox on your TV PC.
2. Open the userscript link above (or open `public/stremio-tv-keyboard.user.js` and click **Raw** on GitHub).
3. Click **Install** when prompted by your userscript manager.
4. Visit `https://web.stremio.com/` and click the search bar to open the keyboard.

### Option 3: Customizing Before Exporting

You can also open the **Stremio TV Keyboard Studio** web app to customize the keyboard layout (`QWERTY` or `ABC Grid`), key size, placement (`Bottom Dock` or `Floating`), color theme, international accents, and download a custom `.plugin.js`, `.user.js`, or Chrome/Edge Manifest V3 extension package.

---

## TV Remote Controls

| Remote / Key | Action |
| --- | --- |
| **Arrow Keys (D-Pad)** | Move focus across keys (with optional edge wrap-around) |
| **Enter / OK** | Type selected key or trigger action |
| **Paste** | Read clipboard and paste into the active text box (`Ctrl+V` equivalent) |
| **Back / Escape** | Close the popup keyboard |
| **?123 / ÁÑÇ** | Switch between letters, URL/number symbols, and international accents |
