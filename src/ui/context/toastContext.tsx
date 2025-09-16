// context/ToastContext.tsx
"use client";
import React, { createContext, useContext, useState } from "react";
import { toast } from "sonner";

// Type of payload
export type PayloadType = {
  type?: "Default" | "Description" | "Success" | "Info" | "Warning" | "Error";
  message: string;
} | null;

// Context type
interface ToastContextType {
  setPayload: React.Dispatch<React.SetStateAction<PayloadType>>;
}

// Create context
const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [payload, setPayload] = useState<PayloadType>(null);

  // Whenever payload changes, show toast
  React.useEffect(() => {
    if (!payload) return;

    switch (payload.type) {
      case "Success":
        toast.success(payload.message);
        break;
      case "Info":
        toast.info(payload.message);
        break;
      case "Warning":
        toast.warning(payload.message);
        break;
      case "Error":
        toast.error(payload.message);
        break;
      case "Description":
        toast(payload.message, {
          description: "Additional details can go here",
        });
        break;
      default:
        toast(payload.message);
    }
  }, [payload]);

  return (
    <ToastContext.Provider value={{ setPayload }}>
      {children}
    </ToastContext.Provider>
  );
};

// Hook
// eslint-disable-next-line react-refresh/only-export-components
export const useToastContext = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToastContext must be used within a ToastProvider");
  }
  return context;
};
