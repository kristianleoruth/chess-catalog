import type { Basket } from "./App";

export interface ElectronAPI {
  versions: {
    chrome: string;
    node: string;
    electron: string;
  };
  saveBasket: (b: Basket) => Promise<boolean>;
  loadBasket: () => Promise<Basket>;
  notifyBasket: (notifData: NotifData) => Promise<boolean>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export interface NotifData {
  saveOrLoad: "save" | "load",
  total: number,
  amtTitles: number
}
