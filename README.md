# XKCD Widget

A small, transparent desktop-side widget that shows XKCD comics in a clean panel docked to the right side of your screen.

## What it does

- Opens as a right-side panel and stretches to full screen height
- Does **not** stay above other applications (so it won’t cover your work)
- Shows the latest XKCD on launch
- Buttons for Previous / Next / Random / Latest
- Registers itself to start with Windows (current user) after the first run

## Tech

- Tauri (Rust) + Vite + TypeScript
- Fetches comics from `https://xkcd.com/info.0.json`

## Prerequisites (Windows)

- Node.js (LTS recommended)
- Rust toolchain (stable)
- Visual Studio Build Tools (C++ build tools)
- WebView2 runtime (usually already installed on Windows 11)

## Development

Install deps:

- `npm install`

Run the desktop app (Tauri + Vite):

- `npm run tauri dev`

Note: the dev server runs on port `5174` (configured in `src-tauri/tauri.conf.json`).

## Build (installer / executable)

- `npm run tauri build`

On Windows you’ll typically find output under:

- `src-tauri/target/release/bundle/`

If you want to ship it to your own PC, run the installer from that folder (MSI/EXE depending on your setup).

## Autostart (open on system startup)

This app uses Tauri’s autostart plugin. On launch, it attempts to enable autostart for the current user.

To make sure it **actually starts on boot**:

- Install the app via the bundled installer (`npm run tauri build` output)
- Launch it once after installing (this is when the startup entry is created)
- Reboot/log out + log in to confirm it launches automatically

To verify/manage it on Windows:

- Task Manager → Startup apps, or
- Settings → Apps → Startup

If you don’t see it immediately after install, run the app once (the startup entry is created after the first run).

## App icon

The icon source image is `file.png` (repo root). Icons in `src-tauri/icons/` are generated from it.

To regenerate icons after changing `file.png`:

- `npm run tauri icon -- file.png`

## “Desktop-only” behavior (important)

This project positions the window on the right edge and keeps it out of the taskbar. By default it is **not** “always on top”, so other apps can cover it normally.

If you mean _“always behind every other window, like part of the wallpaper”_, Windows doesn’t provide a clean cross-platform way to do that from Tauri config alone. It’s possible, but it requires Windows-specific WinAPI tricks and usually comes with tradeoffs.

## Troubleshooting

- If `npm run tauri dev` fails with “port already in use”, free the port or update `devUrl`/`beforeDevCommand` in `src-tauri/tauri.conf.json`.
- If images don’t load, check your network and that the CSP in `src-tauri/tauri.conf.json` allows `https://imgs.xkcd.com`.
