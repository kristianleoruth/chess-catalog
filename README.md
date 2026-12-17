# Chess Catalog

A desktop application built with Electron, wrapping my React web project "Collector".

## Theme

A catalog of chess books. The user can browse the books by category (Strategy, Endgames, Tactics, Openings, Game Collections), search by name, sort and reverse the list, open the detail page of each book and manage a basket with quantities (up to 5 units per book).

## Stack

- React + TypeScript + Vite + react-router (renderer, in `src/`)
- Electron (main process and preload script, in `electron/`, written in CommonJS `.cjs`)
- electron-builder (packaging)

## Running the project

Install the dependencies first:

```bash
npm install
```

| Command | What it does |
|---|---|
| `npm run dev:vite` | Starts only the Vite development server (http://127.0.0.1:5173). |
| `npm run dev` | Starts Vite and Electron together, with hot reload. Electron loads the Vite server. |
| `npm run build` | Checks the TypeScript types and builds the React app into `dist/`. |
| `npm run start` | Builds the app and launches the production version in Electron (loads `dist/index.html`). |
| `npm run dist:dir` | Builds and creates the unpacked executable in `release/` for local testing. |
| `npm run dist` | Builds and creates the final installer in `release/` (`.dmg` and `.zip`). |

The mode (development or production) is selected with the `NODE_ENV` environment variable, set with `cross-env` in the scripts.

## Operating system

The executable was built on **macOS (Apple Silicon)**. The `release/` folder contains the `.dmg` installer and the `.zip` with the app.

### Notes for macOS

- The app is not signed with an Apple developer certificate, so Gatekeeper may warn on first launch. Right-click the app and choose **Open**. If macOS says the app is damaged, run `xattr -cr "Chess Catalog.app"` on it.
- Native notifications require a signed app. The build is configured to sign it ad hoc. If notifications do not appear, sign the app manually and open it again:
  ```bash
  codesign --force --deep --sign - "Chess Catalog.app"
  ```
  The first time, macOS may ask for permission to show notifications: click **Allow**.
- In development (`npm run dev`), macOS refuses to show notifications from the unsigned Electron binary (error `UNErrorDomain error 1`). Notifications work in the packaged app.

## Native features implemented

### 1. Data persistence in the file system

The basket is saved in a JSON file, `basket.json`, inside the folder returned by `app.getPath("userData")` (on macOS: `~/Library/Application Support/Chess Catalog/`).

- Every change to the basket triggers a save to disk
- At startup, the renderer calls API load basket (inside a `useEffect`) and restores it.
- The main process validates the data of the bucket and the url of the sender

### 2. Native operating system notifications

The app shows a native notification when loading and saving of the basket is truggered. The main process validates the notification data and request url, checks `Notification.isSupported()`, and builds and shows the notification text.

## Security

- `contextIsolation: true`, `nodeIntegration: false` and `sandbox: true`, declared explicitly.
- The preload script exposes only three specific functions through `contextBridge`. `ipcRenderer` is never exposed.
- All communication from the renderer uses `ipcRenderer.invoke` / `ipcMain.handle`. Every handler checks the origin of the sender and validates the data.
- Navigation outside the app is blocked and new windows are denied. Only `https:` links are opened in the system browser.
- A Content Security Policy is injected in production builds only, through a Vite plugin.
- DevTools are disabled in the production build.
- Only one instance of the app can run at a time.

## Project structure

```
project-root/
├── build/
│ └── icon.png (1024x1024 px, application icon)
├── electron/
│ ├── main.cjs (main process)
│ ├── preload.cjs (secure bridge)
│ └── ... (other .cjs modules if needed, e.g., store.cjs)
├── src/ (renderer = structure of your Collector Application)
│ ├── components/
│ ├── pages/
│ ├── data/
│ ├── utils/
│ ├── electron.d.ts (types for window.electronAPI)
│ ├── App.tsx
│ └── main.tsx
├── index.html
├── vite.config.ts
├── package.json
├── README.md
└── THEORY.md
```
