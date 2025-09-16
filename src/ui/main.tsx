import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Layout from "./components/layout.tsx";
import { ThemeProvider } from "@/components/themeProvider.tsx";
import { HashRouter, Route, Routes } from "react-router-dom";
import Home from "./routes/home.tsx";
import Settings from "./routes/settings.tsx";
import { NewsDataProvider } from "./context/newsDataContext.tsx";
import { Toaster } from "sonner";
import { ToastProvider } from "./context/toastContext.tsx";
import { SettingsProvider } from "./context/settingsContext.tsx";

createRoot(document.getElementById("root")!).render(
  <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
    <ToastProvider>
      <SettingsProvider>
          <NewsDataProvider>
            <StrictMode>
              <HashRouter>
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/settings" element={<Settings />} />
                  </Route>
                </Routes>
              </HashRouter>
            </StrictMode>
          </NewsDataProvider>
      </SettingsProvider>
      <Toaster richColors closeButton position="top-right" />
    </ToastProvider>
  </ThemeProvider>
);
