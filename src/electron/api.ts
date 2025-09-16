import { ipcMain, type IpcMainInvokeEvent } from "electron";
import { scrapeCalendar } from "./lib/scrapper";
import db from "./lib/db/db";
import type { RunResult } from "better-sqlite3";
import { mainWindow } from "./main";

type PayloadType =
  | { type: "timeout"; value: number }
  | { type: "alwaysOnTop"; value: "true" | "false" }
  | { type: "display-currency"; value: "true" | "false" }
  | { type: "display-time"; value: "true" | "false" }
  | { type: "display-impact"; value: "true" | "false" }
  | { type: "display-actual"; value: "true" | "false" }
  | { type: "display-forecast"; value: "true" | "false" }
  | { type: "display-previous"; value: "true" | "false" }
  | { type: "display-title"; value: "true" | "false" };

function parseValue(value: string) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (!isNaN(Number(value))) return Number(value);
  return value;
}

ipcMain.handle(
  "node-version",
  (event: IpcMainInvokeEvent, msg: string): string => {
    console.log(event);
    console.log(msg);

    return process.versions.node;
  }
);

ipcMain.handle("getNewsData", () => {
  try {
    const data = scrapeCalendar();
    return data;
  } catch (e) {
    console.error("Error in getNewsData:", e);
    return { error: "Failed to fetch news data" };
  }
});

ipcMain.handle(
  "setSettings",
  async (
    _event: IpcMainInvokeEvent,
    payload: PayloadType
  ): Promise<RunResult | boolean> => {
    try {
      const stmt = db.prepare(`
    UPDATE settings
    SET value = ?, updatedAt = CURRENT_TIMESTAMP
    WHERE key = ?
  `);
      const rt = stmt.run(payload?.value, payload?.type);
      return rt; // returns info about changes
    } catch (e) {
      console.log(e);
      return false;
    }
  }
);

ipcMain.handle("getSettings", async () => {
  const rows = db.prepare(`SELECT key, value FROM settings`).all() as Array<{
    key: string;
    value: string;
  }>;
  const settings: Record<string, unknown> = {};
  rows.forEach((row) => {
    settings[row.key] = parseValue(row.value);
  });
  return settings;
});

ipcMain.handle("toggleAlwaysOnTop", async (_event, isAlwaysOnTop: boolean) => {
  const stmt = db.prepare(`
    UPDATE settings
    SET value = ?, updatedAt = CURRENT_TIMESTAMP
    WHERE key = 'alwaysOnTop'
  `);
  const isElectronAlwaysOnTop = mainWindow.isAlwaysOnTop();
  mainWindow.setAlwaysOnTop(!isElectronAlwaysOnTop);
  const rt = stmt.run(isAlwaysOnTop ? "true" : "false");
  return rt;
});
