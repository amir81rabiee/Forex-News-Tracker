// context/MyContext.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useToastContext } from "./toastContext";

// Define the shape of a news item
interface NewsItem {
  events:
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
  timeZone: string;
  refreshedAt: string; // or Date, depending on your usage
}

// Define the context type
interface MyContextType {
  news: NewsItem | undefined;
  setNews: React.Dispatch<React.SetStateAction<NewsItem | undefined>>;
  initLoading: boolean;
}

// Create the context with a default value
const NewsDataContext = createContext<MyContextType | undefined>(undefined);
export const NewsDataProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [news, setNews] = useState<NewsItem>();
  const [initLoading, setInitLoading] = useState(true);
  const { setPayload } = useToastContext();

  const getNews = useCallback(async () => {
    const data = await window.electronAPI.getNewsData();

    if (data.events) {
      setNews(data);
    }
  }, [setNews]);
  useEffect(() => {
    if (initLoading) {
      (async () => {
        try {
          await getNews();
          setInitLoading(false);
        } catch {
          setPayload({ type: "Error", message: "Failed to fetch news data" });
          setInitLoading(false);
        }
      })();
    } else {
      setInitLoading(false);
    }
  },[initLoading, getNews, setPayload]);

  return (
    <NewsDataContext.Provider
      value={{ news, setNews, initLoading: initLoading }}
    >
      {children}
    </NewsDataContext.Provider>
  );
};
// Create a custom hook for easier usage
// eslint-disable-next-line react-refresh/only-export-components
export const useNewsData = () => {
  const context = useContext(NewsDataContext);
  if (!context) {
    throw new Error("useMyContext must be used within a MyProvider");
  }
  return context;
};
