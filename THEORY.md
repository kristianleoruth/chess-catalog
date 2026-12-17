# Theoretical Questionnaire

## Q1 – Architecture and Implementation of Native Features

### Feature 1: Data persistence in the file system

**Utility for the user.** The basket survives closing the application. When the user opens the app again, the books they had added are still in the basket, with the same quantities.

**APIs used.**

- Electron: `app.getPath("userData")`, `ipcMain.handle`, `ipcRenderer.invoke`, `contextBridge.exposeInMainWorld`.
- Node.js: `fs.promises.readFile`, `fs.promises.writeFile`, `path.join`

**What runs in each process, and why.**

| Process | Code | Why it must be there |
|---|---|---|
| Renderer | `useEffect` that calls `window.electronAPI.loadBasket()` at startup and `saveBasket(basket)` whenever the basket changes. | The basket state is stored and updated in React, which cannot access the file system so it must call the backend. |
| Preload | `saveBasket` and `loadBasket`, which wrap `ipcRenderer.invoke` with a fixed channel name. | `ipcRenderer` can only be called here to expose the API to renderer. |
| Main | The `fs` and `path` code, the validation, and the handlers. | Has access to file system. |

**IPC flow**

| Step | Channel | Direction | Data sent | Return value |
|---|---|---|---|---|
| 1 | `app:load-basket` | renderer -> preload -> main | nothing | `Promise<Basket>`: the saved basket, or `{}` |
| 2 | `app:save-basket` | renderer -> preload -> main | `Basket`, e.g. `{ "3": 2, "7": 1 }` | `Promise<boolean>`: `true` when written |

1. At startup, React calls `loadBasket()`. The preload calls `ipcRenderer.invoke("app:load-basket")`.
2. The main handler checks the sender, reads `basket.json`, parses it, validates it and returns it. 
3. After that, every change to the basket calls `saveBasket(basket)`. The preload invokes `app:save-basket` with the basket.
4. The main handler checks the sender, validates the basket, and writes it with `JSON.stringify(basket, null, 2)` to `path.join(app.getPath("userData"), "basket.json")`. It returns `true`.

The renderer does not save before the first load has finished. Otherwise the initial empty basket would overwrite the saved file.

**Validation and defensive programming.**

- Every handler first checks that `event.senderFrame.url` belongs to the application (the Vite server in development, `dist/index.html` in production).
- `isValidBasket` rejects non-objects, validates quantity of titles and total amount
- Reading/writing to files is wrapped in `try/catch`. 
- No invalid basket will be saved
- The file path is built in the main process with `path.join`. The renderer never supplies a path.

**Why a browser cannot do it.** A web page cannot write to an arbitrary location on the disk. The storage available to the browser application is more limited and the user can clear them.

### Feature 2: Native operating system notifications

**Utility for the user.** The user gets notified of and is aware when the application saves and loads the basket.

**APIs used.** Electron: `Notification`, `Notification.isSupported()`, `notification.show()`, `ipcMain.handle`, `ipcRenderer.invoke`.

**What runs in each process, and why.**

| Process | Code | Why it must be there |
|---|---|---|
| Renderer | Calls `notifyBasket({ saveOrLoad, total, amtTitles })` after loading and saving | The renderer cannot make the notification, but keeps the bucket state. |
| Preload | `notifyBasket`, which invokes the channel `app:notify-basket`. | Safe bridge with a fixed channel. |
| Main | Validates the data, checks `Notification.isSupported()`, creates the `Notification` and shows it. | The `Notification` class of Electron builds the notification and shows it with validated inputs. |

**IPC flow.**

| Step | Channel | Direction | Data sent | Return value |
|---|---|---|---|---|
| 1 | `app:notify-basket` | renderer → preload → main | `{ saveOrLoad: "save" \| "load", total: number, amtTitles: number }` | `Promise<boolean>`: `true` if shown, `false` if notifications are not supported |

1. The renderer computes `total` (sum of all units) and `amtTitles` (number of different books) from the basket.
2. It calls `window.electronAPI.notifyBasket(...)`, which invokes `app:notify-basket`.
3. The main handler checks the sender and validates the data.
4. If `Notification.isSupported()` is false it returns `false`. Otherwise it builds the title and the body and shows it. It returns `true`.

**Validation and defensive programming.**

- The sender origin is checked in the handler.
- `saveOrLoad` must be exactly `"save"` or `"load"`. `total` and `amtTitles` must be integers, with `total` between 0 and `amtTitles * 5`. Anything else makes the handler throw.
- The renderer sends no free inputs. They are typed and validated
- `Notification.isSupported()` is checked first. If it is false, the handler returns `false` and nothing breaks.
- The renderer handles a rejected promise with `.catch`, because a failed notification must never affect the basket.
- On macOS the app must be signed (ad hoc is enough) for the system to allow its notifications. Without it the system reports `UNErrorDomain error 1`.

**Why a browser cannot do it the same way.** Web notifications show under the browser's icon and name, and the user must allow the notifications per-site. Here the notifications are at least under a custom name

---

## Q2 – The Four Fundamental Security Defenses

An Electron window shows web content, which can contain bugs. A single cross-site scripting vulnerability could go as far as remote code execution.

**`nodeIntegration: false`.** The renderer cannot use `require`, `fs`, `process` or any Node.js module. This way the attacker is stopped from affecting e.g. the file system.

**`contextIsolation: true`.** The preload script and Electron's internals run in a separate JavaScript context from the page's code. This stops the attacker from being able to alter the APIs exposed, or change the interfaces/prototypes.

**`sandbox: true`.** The renderer process runs inside the Chromium sandbox with few privileges. Again no access to Node.js. This way attackers are stopped from writing to the filesystem, running shell commands, or stealing data.

**`contextBridge`.** `contextBridge.exposeInMainWorld` is the only controlled way to give the page functions from the preload so that developers can be certain of the possible interactions between front- and backend. contextBridge is also an isolated context providing an extra buffer and limiting exposure to danger. Exposing a free channel would allow the attacker too much freedom to e.g. read/write data or inject scripts. This app exposes only `saveBasket`, `loadBasket`, `notifyBasket` and a `versions` object.

**Why exposing `ipcRenderer` or a generic `send(channel, data)` is a serious vulnerability.**

- `ipcRenderer` can send a message on any channel of the application. Exposing this can result in the attacker being able to call any handler in the main.cjs process, perhaps some that were never meant to be used in production or by the frontend at all.
- Generic channels put too much stress on input validation and other techniques to trust the user input. The attacker can spend however much time to find the weak point, some validation that was missed, and exploit it.
- Exposing a controlled API lets the developer focus security on a few vulnerable points with fixed input possibilities

---

## Q3 – Loading in Development vs. Production

**`loadURL(url)`** tells the window to load a URL, like a browser would: usually `http://` or `https://`. The page is served by a server. In this project it is the Vite development server, `http://127.0.0.1:5173`.

**`loadFile(path)`** loads a local HTML file from the disk through the `file://` protocol. The page is read directly from the file system, with no server. In this project it is `dist/index.html`, produced by `vite build`.

| | `loadURL` | `loadFile` |
|---|---|---|
| Source | A server (Vite dev server) | A file on disk (`dist/index.html`) |
| Protocol | `http://` | `file://` |
| Hot reload | Yes, through Vite's hot module replacement | No, it loads the finished build |
| Needs a running server | Yes | No |
| Works inside the packaged app | No, there is no server | Yes, the file is inside `app.asar` |

**In the application lifecycle:**

- **Development (`npm run dev`):** `NODE_ENV` is `development`, so `main.cjs` calls `loadURL("http://127.0.0.1:5173")`. Changes in the React code appear without restarting. DevTools  available.
- **Production (`npm run start` and the packaged executable):** `NODE_ENV` is not `development`, so `main.cjs` calls `loadFile(path.join(__dirname, "../dist/index.html"))`. The user has no Vite server, and Node.js is not installed. The built files are included in `app.asar`.

The mode is chosen with the `NODE_ENV` environment variable (set with `cross-env` in the scripts), so the source code is never edited to switch between them.

**Consequences of using `file://` in production:**

- **Vite's `base` is `"./"`**, so the built files refer to each other with relative paths. With the default `/` they would not be found under `file://`.
- **Routing uses `HashRouter`.** With `file://` the path of the URL is the path of the file on disk, so `BrowserRouter` would not match any of the routes. With `HashRouter` the routes live in the part after `#`, so they work.
- **Origin checks differ.** In development, the origin of the app is `http://127.0.0.1:5173`. In production, it is the `file://` URL of `dist/index.html`. The main process uses these to block navigation and to verify the sender of each IPC message.
- **The Content Security Policy** is added only to the production build, because the Vite development server needs inline scripts and websockets for hot reload, which a strict policy would block.
