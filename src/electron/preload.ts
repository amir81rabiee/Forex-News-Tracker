type PayloadType =
  | { type: "timeout"; value: number }
  | { type: "alwaysOnTop"; value: "true"|"false" }
  | { type: "display-currency"; value: "true"|"false" }
  | { type: "display-time"; value: "true"|"false" }
  | { type: "display-impact"; value: "true"|"false" }
  | { type: "display-actual"; value: "true"|"false" }
  | { type: "display-forecast"; value: "true"|"false" }
  | { type: "display-previous"; value: "true"|"false" }
  | { type: "display-title"; value: "true"|"false"}

import { contextBridge, ipcRenderer } from "electron";

export const electronAPI = {
  nodeVersion: async (msg: string): Promise<string> =>
    await ipcRenderer.invoke("node-version", msg),
  getNewsData: async (): Promise<
    | {
        time: string;
        currency: string;
        event: string;
        impact: string | undefined;
        actual: string;
        forecast: string;
        previous: string;
      }[]
    | undefined
    | { error: string }
  > => await ipcRenderer.invoke("getNewsData"),
  setSettings: async (payload: PayloadType): Promise<string> =>
    await ipcRenderer.invoke("setSettings", payload),
  getSettings: async (): Promise<string> =>
    await ipcRenderer.invoke("getSettings"),
  toggleAlwaysOnTop: async (): Promise<void> =>
    await ipcRenderer.invoke("toggleAlwaysOnTop"),
};

contextBridge.exposeInMainWorld("electronAPI", electronAPI);
