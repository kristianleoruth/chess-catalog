const { app, BrowserWindow, ipcMain, shell, Notification } = require("electron");
const path = require("node:path");
const fs = require('node:fs');
const { pathToFileURL } = require("node:url");

const isDev = process.env.NODE_ENV === "development";
const DEV_URL = "http://127.0.0.1:5173";
const PROD_FILE = path.join(__dirname, "..", "dist", "index.html");
const PROD_URL = pathToFileURL(PROD_FILE).href;
const MAX_BASKET = 5;
const APP_ID = "kristianruth.chesscatalog"
let mainWindow = null;

if (process.platform === "win32") app.setAppUserModelId(APP_ID);

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 640,
    minHeight: 480,
    title: "Chess Catalog",
    backgroundColor: "#f4f6fb",
    show: false,
    icon: path.join(__dirname, "..", "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: isDev,
    },
  });

  mainWindow = win;
  win.on("closed", () => { mainWindow = null; });

  win.once("ready-to-show", () => win.show());

  win.webContents.on("will-navigate", (event, url) => {
    const allowed = isDev ? url.startsWith(DEV_URL + "/") : url.startsWith(PROD_URL);
    if (!allowed) event.preventDefault();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:")) shell.openExternal(url);
    return { action: "deny" };
  });

  if (isDev) {
    // Dev: We load the Vite server (Hot Module Replacement).
    win.loadURL(DEV_URL);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    // Prod: we load the Vite build from disk
    win.loadFile(PROD_FILE);
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

// Windows/Linux: close last window to quit app
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

function isTrustedSender(event) {
  const url = event.senderFrame?.url ?? "";
  return isDev ? url.startsWith(DEV_URL + "/") : url.startsWith(PROD_URL);
}

function isValidBasket(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  if (entries.length > 1000) return false;
  return entries.every(
    ([id, qty]) => /^\d+$/.test(id) && Number.isInteger(qty) && qty >= 1 && qty <= MAX_BASKET
  );
}

function isValidNotifData(notifData) {
  if (typeof notifData !== "object" || notifData == null) return false;
  const { saveOrLoad, total, amtTitles } = notifData;
  return (
    (saveOrLoad === "save" || saveOrLoad === "load") &&
    Number.isInteger(total) &&
    Number.isInteger(amtTitles) &&
    total >= 0 && total <= amtTitles * MAX_BASKET &&
    amtTitles >= 0 && amtTitles <= Number.MAX_SAFE_INTEGER
  )
}

ipcMain.handle("app:notify-basket", (event, notifData) => {
  if (!isTrustedSender(event)) {
    throw new Error("Sender not trusted");
  }
  if (!isValidNotifData(notifData)) {
    throw new Error("Invalid notification data");
  }
  if (!Notification.isSupported()) {
    return false;
  }

  const notif = new Notification({
    title: notifData.saveOrLoad === "save" ? "Saved Basket" : "Loaded Basket",
    body: 
      notifData.total === 0 ?
        "Empty basket." :
        `${notifData.total} total items of ${notifData.amtTitles} books`
  })
  notif.show();

  return true;
})

ipcMain.handle("app:save-basket", async (event, basket) => {
  if (!isTrustedSender(event)) {
    throw new Error("Sender not trusted");
  }
  if (!isValidBasket(basket)) {
    throw new Error("Invalid basket");
  }
  await fs.promises.writeFile(
    path.join(app.getPath("userData"), "basket.json"),
    JSON.stringify(basket, null, 2),
    "utf-8"
  );
  return true;
})

ipcMain.handle("app:load-basket", async (event) => {
  if (!isTrustedSender(event)) {
    throw new Error("Sender not trusted");
  }
  try {
    const json = await fs.promises.readFile(path.join(app.getPath("userData"), "basket.json"), "utf-8");
    const parsed = JSON.parse(json);
    return isValidBasket(parsed) ? parsed : {};
  }
  catch {
    return {};
  }
})
