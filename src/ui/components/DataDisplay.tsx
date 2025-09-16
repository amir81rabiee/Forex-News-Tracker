import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNewsData } from "../context/newsDataContext";
import { useSettingsContext } from "../context/settingsContext";

export default function DataDisplay() {
  const { news } = useNewsData();
  const {settings} = useSettingsContext()
  let lastTime: string | null = null;
  let filledData: Array<{
    time: string;
    currency: string;
    eventTitle: string;
    impact?: string;
    actual: string;
    forecast: string;
    previous: string;
  }> = [];
  if (news?.events && Array.isArray(news.events)) {
    filledData = news.events.map((item) => {
      if (!item || typeof item !== "object")
        return {
          time: "",
          currency: "",
          eventTitle: "",
          impact: "",
          actual: "",
          forecast: "",
          previous: "",
        };
      const time = typeof item.time === "string" && item.time ? item.time : lastTime ?? "";
      lastTime = time;
      return {
        time,
        currency: item.currency ?? "",
        eventTitle: item.eventTitle ?? "",
        impact: item.impact ?? "",
        actual: item.actual ?? "",
        forecast: item.forecast ?? "",
        previous: item.previous ?? "",
      };
    });
  }
  const TableHeadItems = ["Time", "Title", "Currency", "Impact", "Actual", "Forecast", "Previous"];


  return (
    <div>
      {filledData.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              {TableHeadItems.map((item) =>
                settings && settings["display-" + item.toLowerCase() as keyof typeof settings] ? (
                  <TableHead key={item}>{item}</TableHead>
                ) : null
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filledData.map((item, index) => (
              <TableRow key={index}>
                {TableHeadItems.map((head) =>
                  settings && settings["display-" + head.toLowerCase() as keyof typeof settings] ? (
                    <TableCell key={head}>
                      {(() => {
                        switch (head) {
                          case "Time":
                            return item.time;
                          case "Title":
                            return item.eventTitle;
                          case "Currency":
                            return item.currency;
                          case "Impact":
                            return item.impact;
                          case "Actual":
                            return item.actual;
                          case "Forecast":
                            return item.forecast;
                          case "Previous":
                            return item.previous;
                          default:
                            return "";
                        }
                      })()}
                    </TableCell>
                  ) : null
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        "No Data Available for today"
      )}
    </div>
  );
}
