const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  versions: {
    chrome: process.versions.chrome,
    node: process.versions.node,
    electron: process.versions.electron,
  },
  saveBasket: (b) => ipcRenderer.invoke("app:save-basket", b),
  loadBasket: () => ipcRenderer.invoke("app:load-basket"),
  notifyBasket: (notifData) => ipcRenderer.invoke("app:notify-basket", notifData)
});