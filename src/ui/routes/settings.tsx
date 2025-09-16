import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettingsContext } from "../context/settingsContext";

export default function Settings() {
  const { settings, setSettingsFn } = useSettingsContext();
  const handleSwitchChange = (
    checked: boolean,
    item:
      | {
          readonly id: "title";
          readonly label: "Title";
          readonly key: "display-title";
        }
      | {
          readonly id: "currency";
          readonly label: "Currency";
          readonly key: "display-currency";
        }
      | {
          readonly id: "time";
          readonly label: "Time";
          readonly key: "display-time";
        }
      | {
          readonly id: "impact";
          readonly label: "Impact";
          readonly key: "display-impact";
        }
      | {
          readonly id: "actual";
          readonly label: "Actual";
          readonly key: "display-actual";
        }
      | {
          readonly id: "forecast";
          readonly label: "Forecast";
          readonly key: "display-forecast";
        }
      | {
          readonly id: "previous";
          readonly label: "Previous";
          readonly key: "display-previous";
        }
  ) => {
    console.log(item);
    setSettingsFn({
      type: item.key as keyof typeof settings,
      value: (checked as boolean) ? "true" : "false",
    });
  };

  return (
    <div>
      <h1 className="font-bold text-xl mb-4">Settings</h1>
      <div className="divide-y divide-gray-700">
        <div className=" py-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="timeout">Timeout</Label>
            <Input
              id="timeout"
              type="number"
              className="w-fit"
              defaultValue={settings?.timeout}
              onChange={(e) => {
                setSettingsFn({
                  type: "timeout",
                  value: Number(e.target.value),
                });
              }}
            />
          </div>
          <span className="text-sm font-light text-gray-300">
            This time is in ms (millisecond). Change this based on your internet
            speed
          </span>
        </div>

        <div className="flex items-center justify-between py-4">
          <Label htmlFor="AlwaysOnTop">Always On Top</Label>
          <Switch id="alwaysOnTop" defaultChecked={settings?.alwaysOnTop} onClick={
            async ()=>{
              await window.electronAPI.toggleAlwaysOnTop()
              setSettingsFn({
                type: "alwaysOnTop",
                value: settings?.alwaysOnTop ? "false" : "true",
              });
            //   const isAlwaysOnTop = await window.electronAPI.toggleAlwaysOnTop();
            }
          }/>
        </div>
        <div className="py-4">
          <h1>Display</h1>
          <div className="ms-4 ps-4 border-s-1 my-4">
            {(
              [
                { id: "title", label: "Title", key: "display-title" },
                { id: "currency", label: "Currency", key: "display-currency" },
                { id: "time", label: "Time", key: "display-time" },
                { id: "impact", label: "Impact", key: "display-impact" },
                { id: "actual", label: "Actual", key: "display-actual" },
                { id: "forecast", label: "Forecast", key: "display-forecast" },
                { id: "previous", label: "Previous", key: "display-previous" },
              ] as const
            ).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-4"
              >
                <Label htmlFor={item.id}>{item.label}</Label>
                <Switch
                  id={item.id}
                  defaultChecked={
                    settings
                      ? Boolean(settings[item.key as keyof typeof settings])
                      : false
                  }
                  onCheckedChange={(checked) =>
                    handleSwitchChange(checked === true, item)
                  }
                />
              </div>
            ))}
          </div>
        </div>
        <div className="py-4 space-y-2">
          <h1>Proxy</h1>
          <div className="flex items-center justify-between">
            <Label htmlFor="proxy-server">Proxy Server</Label>
            <Input
              id="proxy-server"
              type="string"
              className="w-fit"
              defaultValue={settings?.["proxy-server"] ?? undefined}
              onChange={(e) => {
                setSettingsFn({
                  type: "proxy-server",
                  value: String(e.target.value),
                });
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="proxy-port">Port</Label>
            <Input
              id="proxy-port"
              type="number"
              className="w-fit"
              defaultValue={settings?.["proxy-port"] ?? undefined}
              onChange={(e) => {
                setSettingsFn({
                  type: "proxy-port",
                  value: String(e.target.value),
                });
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="proxy-username">Username</Label>
            <Input
              id="proxy-username"
              type="string"
              className="w-fit"
              defaultValue={settings?.["proxy-username"] ?? undefined}
              onChange={(e) => {
                setSettingsFn({
                  type: "proxy-username",
                  value: String(e.target.value),
                });
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="proxy-password">Password</Label>
            <Input
              id="proxy-password"
              type="string"
              className="w-fit"
              defaultValue={settings?.["proxy-password"] ?? undefined}
              onChange={(e) => {
                setSettingsFn({
                  type: "proxy-password",
                  value: String(e.target.value),
                });
              }}
            />
          </div>
          <span className="text-sm font-light text-gray-300">If you fill Server and port, Application will automatically use your proxy to fetch data</span>
        </div>
      </div>
    </div>
  );
}
