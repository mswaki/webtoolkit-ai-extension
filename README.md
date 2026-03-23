# WebToolkit - AI & Creative Tools Navigator

A Chrome extension to organize and navigate your favorite AI tools, creative apps, and websites with ease.

![WebToolkit](icons/icon.svg)

## Features

### 🚀 Quick Capture
- **One-click capture** - Grab the current page's URL, title, and favicon instantly
- **Keyboard shortcut** - Press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac) to quick-add the current page
- **Auto-detection** - Automatically extracts site name and favicon

### 📁 Smart Organization
- **Pre-built categories**: Design, AI Image Gen, Image to Video, Text to 3D, Video, Assets, Vibe Coding, Music, AI Agents, News
- **Custom categories** - Create your own with custom emoji icons
- **Search** - Instantly find any tool across all categories

### 💾 Data Management
- **Export to JSON** - Backup your entire collection
- **Import from JSON** - Restore or transfer your data
- **Export to PDF** - Generate a shareable document with all links organized by category

### ⌨️ Keyboard Shortcuts
- `Ctrl+Shift+W` / `Cmd+Shift+W` - Open WebToolkit
- `Ctrl+Shift+S` / `Cmd+Shift+S` - Quick add current page

## Installation

### From Source (Developer Mode)

1. **Download and Unzip**
   - If you downloaded a ZIP file, extract it to a folder on your computer (e.g., `Documents/WebToolkit`).
   - **Important:** Make sure you extract the files, do not try to load the ZIP file directly.

2. **Verify Folder Structure**
   - Open the folder. You should see `manifest.json` directly inside it.
   - If you see another folder inside (like `bookmark-manager-extension-main`), go into that folder. The `manifest.json` must be in the root of the folder you select in Chrome.

3. **Generate Icons (Optional but Recommended)**
   - Open the `generate_icons.html` file in your browser.
   - Click "Download All Icons".
   - Move the downloaded PNG files into the `icons` folder.
   - *Note: The extension will load fine without this, but will have a default icon.*

4. **Download PDF Library**
   - Download [jspdf.umd.min.js](https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js).
   - Save it to `libs/jspdf.umd.min.js`.

5. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable **"Developer mode"** (toggle in top right)
   - Click **"Load unpacked"**
   - Select the folder that contains `manifest.json`

### Troubleshooting "Manifest missing or unreadable"
- **Wrong Folder:** Ensure you selected the specific folder containing `manifest.json`, not the parent folder.
- **Hidden Extension:** On Windows, make sure the file is named `manifest.json` and not `manifest.json.txt` (enable "View > File name extensions" in Explorer).
- **Corrupted File:** If you created the file manually, ensure it's valid JSON with straight quotes (`"`) not curly quotes (`”`).

## File Structure

```
webtoolkit/
├── manifest.json        # Extension configuration
├── popup.html           # Main UI
├── popup.js             # UI logic
├── background.js        # Background service worker
├── icons/
│   ├── icon.svg         # Source icon
│   ├── icon16.png       # 16x16 icon
│   ├── icon32.png       # 32x32 icon
│   ├── icon48.png       # 48x48 icon
│   └── icon128.png      # 128x128 icon
├── libs/
│   └── jspdf.umd.min.js # PDF export library
└── README.md            # This file
```

## Restoring the Custom Icon

If you generated the icons using `generate_icons.html`, you can enable them in the extension:

1. Open `manifest.json` in a text editor.
2. Add the following code inside the JSON (before `"action"`):
   ```json
   "icons": {
     "16": "icons/icon16.png",
     "32": "icons/icon32.png",
     "48": "icons/icon48.png",
     "128": "icons/icon128.png"
   },
   ```
3. Update the `"action"` section to include:
   ```json
   "default_icon": {
     "16": "icons/icon16.png",
     "32": "icons/icon32.png",
     "48": "icons/icon48.png",
     "128": "icons/icon128.png"
   },
   ```
4. Reload the extension in `chrome://extensions/`.

## Usage

### Adding a Site
1. Navigate to the website you want to save
2. Click the WebToolkit icon or press `Ctrl+Shift+S`
3. Click "Grab" to auto-fill the current page details
4. Select a category
5. Click "Add Site"

### Organizing Sites
- Click on category tabs to filter
- Use the search bar to find specific tools
- Click the edit button on any site to modify or delete

### Exporting Data
- **JSON**: Click the green upload icon for backup
- **PDF**: Click the red document icon for sharing

## Sample Sites Included

The extension comes pre-loaded with 50+ curated AI and creative tools:

- **Design**: Figma, Canva, Framer, Webflow, Spline
- **AI Image Gen**: Midjourney, DALL-E 3, Leonardo AI, Stability AI, Ideogram, Krea AI
- **Image to Video**: Runway, Pika, Kling AI, Luma Dream Machine, Synthesia
- **Text to 3D**: Meshy, Luma Genie, Tripo AI
- **Video**: CapCut, Descript, ElevenLabs, Opus Clip
- **Assets**: Unsplash, Pexels, Freepik, Sketchfab, Iconify
- **Vibe Coding**: Cursor, v0, Bolt.new, Replit, Lovable, ChatGPT, Claude
- **Music**: Suno, Udio, Soundraw, Splice
- **AI Agents**: LangChain, CrewAI, AutoGPT, Dust
- **News**: The Verge AI, TechCrunch AI, HuggingFace Papers, Ben's Bites

## Contributing

Feel free to submit issues and pull requests to improve WebToolkit!

## Support
☕ [Support this tool and its development on Buy Me a Coffee](https://buymeacoffee.com/pksmartunew)

## License

MIT License - feel free to use and modify as needed.
