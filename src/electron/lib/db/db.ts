import Database from "better-sqlite3";
import { app } from "electron";
import path from "path";
import fs from "fs";

function getDbPath(dbName: string): string {
  const userDataPath = app.getPath("userData");
  const configsPath = path.join(userDataPath, "news tracker", "configs");

  if (!fs.existsSync(configsPath)) {
    fs.mkdirSync(configsPath, { recursive: true });
  }

  return path.join(configsPath, dbName + ".sqlite");
}

// Open or create database
const db =
  process.env.DEV != undefined
    ? new Database("./dev_db.sqlite")
    : new Database(getDbPath("configs"));

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    time TEXT NOT NULL,
    fetchedAt TEXT NOT NULL,
    actual TEXT NOT NULL,
    currency TEXT NOT NULL,
    forecast TEXT NOT NULL,
    previous TEXT NOT NULL,
    impact TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
  );
`);

// Default settings
const defaultSettings = [
  { key: "timeout", value: "30" },
  { key: "alwaysOnTop", value: "false" },
  { key: "display-title", value: "true" },
  { key: "display-currency", value: "true" },
  { key: "display-time", value: "true" },
  { key: "display-impact", value: "true" },
  { key: "display-actual", value: "true" },
  { key: "display-forecast", value: "true" },
  { key: "display-previous", value: "true" },
  { key: "proxy-server", value: "" },
  { key: "proxy-port", value: "" },
  { key: "proxy-username", value: "" },
  { key: "proxy-password", value: "" },
];

// Insert default settings if they don't exist
const insertSetting = db.prepare(
  `INSERT OR IGNORE INTO settings (key, value) VALUES (@key, @value)`
);

const insertMany = db.transaction((settings: typeof defaultSettings) => {
  for (const setting of settings) {
    insertSetting.run(setting);
  }
});

insertMany(defaultSettings);

export default db;
