import { chromium } from "playwright";
import { convert12HourTimeToUTC } from "./timezoneConverter";
import { getEdgePath } from "edge-paths";
import db from "./db/db";
type SettingRow = {
  key: string;
  value: string;
  updatedAt: string;
};
const timeOut = db.prepare('SELECT * FROM settings WHERE key = ?').get('timeout') as SettingRow | undefined;
const proxyServer = db.prepare('SELECT * FROM settings WHERE key = ?').get('proxy-server')as SettingRow | undefined; 
const proxyPort = db.prepare('SELECT * FROM settings WHERE key = ?').get('proxy-port')as SettingRow | undefined;
const proxyUsername = db.prepare('SELECT * FROM settings WHERE key = ?').get('proxy-username')as SettingRow | undefined;
const proxyPassword = db.prepare('SELECT * FROM settings WHERE key = ?').get('proxy-password')as SettingRow | undefined;




export async function scrapeCalendar() {
    const edgeExecutablePath = getEdgePath();

  // 2. Check if Edge was found
  if (!edgeExecutablePath) {
    console.error("Microsoft Edge installation not found.");
    // You should handle this error gracefully, maybe by notifying the user.
    // For now, we'll throw an error to stop the process.
    throw new Error("Microsoft Edge not found on this system.");
  }


  const browser = await chromium.launch({
    executablePath: edgeExecutablePath,
    headless: true,
    timeout: Number(timeOut?.value)>5000 ? Number(timeOut?.value) : 30000,
  });

const contextOptions: Parameters<typeof browser.newContext>[0] = {
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.5993.118 Safari/537.36",
  viewport: { width: 1366, height: 768 },
  locale: "en-US",
  timezoneId: "UTC", // optional, sets page timezone
  javaScriptEnabled: true,
  deviceScaleFactor: 1,
  isMobile: false,
};

// Add proxy if all required values exist
if (proxyServer?.value && proxyPort?.value) {
  contextOptions.proxy = {
    server: `${proxyServer.value}${proxyPort.value ? `:${proxyPort.value}` : ""}`,
    username: proxyUsername?.value || undefined,
    password: proxyPassword?.value || undefined,
  };
}

const context = await browser.newContext(contextOptions);

  const page = await context.newPage();

  await page.goto("https://www.forexfactory.com/", {
    waitUntil: "domcontentloaded",
    timeout: Number(timeOut?.value)>5000 ? Number(timeOut?.value) : 30000,
  });

  // Wait for table to load
  await page.waitForSelector("table.calendar__table");

  await page.waitForSelector("table.calendar__table");

  const events = await page.evaluate(() => {
    const rows = Array.from(
      document.querySelectorAll("table.calendar__table tbody tr.calendar__row")
    );

    return rows.map((row) => {
      const dateEl = row.querySelector(
        ".calendar__date span"
      ) as HTMLElement | null;
      const timeEl = row.querySelector(
        ".calendar__time span"
      ) as HTMLElement | null;
      const currencyEl = row.querySelector(
        ".calendar__currency span"
      ) as HTMLElement | null;
      const impactEl = row.querySelector(
        ".calendar__impact span"
      ) as HTMLElement | null;
      const eventEl = row.querySelector(
        ".calendar__event-title"
      ) as HTMLElement | null;
      const actualEl = row.querySelector(
        ".calendar__actual span"
      ) as HTMLElement | null;
      const forecastEl = row.querySelector(
        ".calendar__forecast span"
      ) as HTMLElement | null;
      const previousEl = row.querySelector(
        ".calendar__previous span"
      ) as HTMLElement | null;

      return {
        date: dateEl?.innerText || "",
        time: timeEl?.innerText || "",
        currency: currencyEl?.innerText || "",
        impact: impactEl?.getAttribute("title") || "",
        eventTitle: eventEl?.innerText || "",
        actual: actualEl?.innerText || "",
        forecast: forecastEl?.innerText || "",
        previous: previousEl?.innerText || "",
      };
    });
  });
  const timeIndicator = page.locator(
    ".member-nav__time > a:nth-child(1)"
  );

  // wait until it appears (choose 'visible' or 'attached' depending on your case)
  await timeIndicator.waitFor({ state: "visible", timeout: 5000 });

  // get the visible innerText
  const time = await timeIndicator.innerText();
  const element = await page.$(".svg--header-time");
  if (element) {
    await element.click();
  }
  const timeOptions = page.locator("#time_zone_modal");
  await timeOptions.waitFor({ state: "visible" });
  const timeZone = await timeOptions.inputValue();

  let formattedEvents:
    | (
        | {
            time: string | null;
            date: string;
            currency: string;
            impact: string;
            eventTitle: string;
            actual: string;
            forecast: string;
            previous: string;
          }
        | undefined
      )[]
    | undefined;
  if (events.length > 0) {
    const utcTimeFormatEvents = events.map((item) => {
      return {
        ...item,
        time: item.time 
          ? item.time.toLowerCase() === "all day"
            ? "All Day"
            : convert12HourTimeToUTC(item.time, timeZone).utcTime
          : null,
      };
    });
    const removedEmptyValues = utcTimeFormatEvents.map((item) => {
      if (item.eventTitle) {
        return item;
      }
    });
    formattedEvents = removedEmptyValues.filter(Boolean);
  
  }

  page.close();
  return {
    events: formattedEvents,
    timeZone: timeZone,
    refreshedAt: convert12HourTimeToUTC(time, timeZone).localTime,
  };
}
