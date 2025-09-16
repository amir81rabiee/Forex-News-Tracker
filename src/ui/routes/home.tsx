import { Button } from "@/components/ui/button";
import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";
import DataDisplay from "../components/DataDisplay";
import { useNewsData } from "../context/newsDataContext";
import { useToastContext } from "../context/toastContext";

export default function Home() {
  const { setNews, news , initLoading } = useNewsData();
  const [loading, setLoading] = useState(false);
  const { setPayload } = useToastContext();

  const getNews = useCallback(async () => {
    const data = await window.electronAPI.getNewsData();
    if (data.events) {
      setNews(data);
    }
  } , [setNews]);
  const handleClick = async () => {
    try {
      setLoading(true);
      await getNews();
      setLoading(false);
    } catch (e) {
      console.error("Error fetching news data:", e);
      console.log(String(e).includes("TimeoutError:"));
      if (String(e).includes("TimeoutError:")) {
        setPayload({
          type: "Error",
          message: "Request timed out. Please try again.",
        });
      }
      setLoading(false);
    }
  };


  if (!initLoading) {
    return (
      <div>
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">Incoming news</h1>
          <Button onClick={handleClick} disabled={loading}>
            {loading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="animate-spin h-6 w-6 text-blue-500" />
              </div>
            ) : (
              "Refresh now"
            )}
          </Button>
        </div>
        <p className="font-light text-sm">
          Last Refreshed at {` ${news?.refreshedAt}`}
        </p>
        <div className="mt-4">
          <DataDisplay />
        </div>
      </div>
    );
  } else {
    return(<div>Loading...</div>)
  }
}
