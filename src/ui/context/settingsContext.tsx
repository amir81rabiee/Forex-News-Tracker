import React, { createContext, useContext, useEffect, useState } from "react";

export type PayloadType =
  | { type: "timeout"; value: number }
  | { type: "alwaysOnTop"; value: "true"|"false" }
  | { type: "display-currency"; value: "true"|"false" }
  | { type: "display-time"; value: "true"|"false" }
  | { type: "display-impact"; value: "true"|"false" }
  | { type: "display-actual"; value: "true"|"false" }
  | { type: "display-forecast"; value: "true"|"false" }
  | { type: "display-previous"; value: "true"|"false" }
  | { type: "display-title"; value: "true"|"false"}
  | { type: "proxy-server"; value: string|null }
  | { type: "proxy-port"; value: string|null }
  | { type: "proxy-username"; value: string|null }
  | { type: "proxy-password"; value: string|null };
interface SettingsContextType {
  setSettingsFn: (payload: PayloadType) => Promise<void>;
  settings: {
    alwaysOnTop?: boolean | undefined;
    timeout?: number | undefined;
    "display-currency"?: boolean | undefined;
    "display-time"?: boolean | undefined;
    "display-impact"?: boolean | undefined;
    "display-actual"?: boolean | undefined;
    "display-forecast"?: boolean | undefined;
    "display-previous"?: boolean | undefined;
    "display-title"?: boolean | undefined;
    "proxy-server"?: string | null;
    "proxy-port"?: string | null;
    "proxy-username"?: string | null;
    "proxy-password"?: string
} | null
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export const SettingsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {

  const [settings , setSettings]= useState<{
    alwaysOnTop?: boolean;
    timeout?: number;
    "display-currency"?: boolean;
    "display-time"?: boolean;
    "display-impact"?: boolean;
    "display-actual"?: boolean;
    "display-forecast"?: boolean;
    "display-previous"?: boolean;
    "display-title"?: boolean;
    "proxy-server"?: string|null;
    "proxy-port"?: string|null;
    "proxy-username"?: string|null;
    "proxy-password"?: string
  }|null>(null)

  useEffect(() => {
    (async () => {
      const loadedSettings = await window.electronAPI.getSettings();
      setSettings(loadedSettings);
    })();
  }, []);

  async function setSettingsFn(payload: PayloadType) {
    if(payload.type === "alwaysOnTop"){
      setSettings((prev) =>
        prev ? { ...prev, alwaysOnTop: payload.value === "true" } : prev
      );
    }
    try {
      const result = await window.electronAPI.setSettings(payload);
      console.log(result)
      if (result) {
        setSettings((prev) => {
          if (!prev) return prev;
          switch (payload.type) {
            case "alwaysOnTop":
              return { ...prev, alwaysOnTop: payload.value === "true" };
            case "display-currency":
            case "display-time":
            case "display-impact":
            case "display-actual":
            case "display-forecast":
            case "display-previous":
            case "display-title":
              return { ...prev, [payload.type]: payload.value === "true" };
            case "timeout":
              return { ...prev, timeout: payload.value };
            case "proxy-server":
            case "proxy-port":
            case "proxy-username":
            case "proxy-password":
              return { ...prev, [payload.type]: payload.value };
            default:
              return prev;
          }
        });
      }
    } catch (error) {
      console.error("Error setting settings:", error);
    }
  }

  return (
    <SettingsContext.Provider value={{ setSettingsFn, settings }}>
      {children}
    </SettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSettingsContext = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error(
      "useSettingsContext must be used within a SettingsProvider"
    );
  }
  return context;
};
