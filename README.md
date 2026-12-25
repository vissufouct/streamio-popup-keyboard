# Stremio TV Keyboard

An internal, TV-remote D-pad navigable popup on-screen keyboard for Stremio that automatically opens whenever you click or focus a text box—complete with a dedicated **Paste** key (`Ctrl+V`), QWERTY / ABC TV Grid layouts, URL symbols, international accents, and React-safe input handling.

> **Important Note About the Stremio Addons Catalog (`manifest.json`) Form:**  
> The Stremio Community Addons catalog form (`Manifest URL: https://example.com/manifest.json`) is strictly for **Stremio Addon SDK** data addons (catalogs, metadata, streams, subtitles). Stremio addons cannot inject UI widgets or popup keyboards into official Stremio Desktop, so a UI keyboard cannot be published through a `manifest.json` addon form.  
> To publish this plugin so anyone can install it with one click inside Stremio on a TV, submit it to the **Stremio Enhanced Registry** (`REVENGE977/stremio-enhanced-registry`) below.

---

## Copy-Paste Direct Links

### Hosted App Links
Copy and paste these links directly (click **Share** in AI Studio to ensure public access):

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
https://raw.githubusercontent.com/<YOUR_USERNAME>/<YOUR_REPO>/refs/heads/main/stremio-tv-keyboard.plugin.js
```

---

## Submitting to the Stremio Enhanced Marketplace Registry

Because this is a desktop UI plugin (`.plugin.js`), submit it to the official **Stremio Enhanced Registry**:

1. Push this repository to a **public GitHub repository** (`https://github.com/<YOUR_USERNAME>/<YOUR_REPO>`).
2. Optional: Update `@updateUrl` at the top of `stremio-tv-keyboard.plugin.js` to your GitHub raw link.
3. Fork [REVENGE977/stremio-enhanced-registry](https://github.com/REVENGE977/stremio-enhanced-registry) on GitHub.
4. Open `registry.json` and add the following object to the `plugins` array (replacing `<YOUR_USERNAME>` and `<YOUR_REPO>`):

```json
{
  "name": "Stremio TV Popup Keyboard",
  "author": "<YOUR_USERNAME>",
  "description": "Internal TV-remote D-pad popup on-screen keyboard with Paste support whenever you click or focus a text box in Stremio.",
  "version": "1.0.0",
  "repo": "https://github.com/<YOUR_USERNAME>/<YOUR_REPO>",
  "download": "https://raw.githubusercontent.com/<YOUR_USERNAME>/<YOUR_REPO>/refs/heads/main/stremio-tv-keyboard.plugin.js"
}
```

5. Open a Pull Request to `REVENGE977/stremio-enhanced-registry`. Once merged, your keyboard will appear inside Stremio Enhanced's built-in plugin marketplace.

---

## Local Installation Instructions

### Option 1: Stremio Enhanced (Recommended for TV Desktop)

1. Download `stremio-tv-keyboard.plugin.js` from this repository (or the hosted link above).
2. Open **Stremio Enhanced** on your TV PC.
3. Go to **Settings → Plugins** and click **Open Plugins Folder**.
4. Copy `stremio-tv-keyboard.plugin.js` into the plugins folder.
5. Enable **Stremio TV Popup Keyboard** and restart Stremio Enhanced.

### Option 2: Stremio Web (`web.stremio.com`) with Tampermonkey / Violentmonkey

1. Install **Tampermonkey** or **Violentmonkey** in Chrome, Edge, Brave, or Firefox on your TV PC.
2. Open the `.user.js` link above and click **Install**.
3. Visit `https://web.stremio.com/` and click any text box to open the popup keyboard.

---

## TV Remote Controls

| Remote / Key | Action |
| --- | --- |
| **Arrow Keys (D-Pad)** | Move focus across keys (with edge wrap-around) |
| **Enter / OK** | Type selected key or trigger action |
| **Paste** | Read clipboard and paste into the active text box (`Ctrl+V`) |
| **Back / Escape** | Close the popup keyboard |
| **?123 / ÁÑÇ** | Switch between letters, URL/number symbols, and international accents |
