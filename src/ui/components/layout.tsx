import gearImage from "@/ui/assets/gear.png";
import homeIcon from "@/ui/assets/home.png";
import { Link } from "react-router-dom";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="w-full">
      <div className="pb-20 px-4 pt-4">{<Outlet/>}</div>
      <div className="w-full flex justify-around h-18 fixed bottom-0 right-0 left-0 bg-gray-800 rounded-t-lg">
        <Link to={"/settings"} className="w-full h-full">
          <div className="flex flex-col items-center justify-center gap-2 h-full">
            <img src={gearImage} className="h-1/4" />
            <h1 className="text-sm">Settings</h1>
          </div>
        </Link>

        <Link to={"/"} className="w-full h-full">
          <div className="flex flex-col items-center justify-center gap-2 h-full">
            <img src={homeIcon} className="h-1/4" />
            <h1 className="text-sm">Home</h1>
          </div>
        </Link>
      </div>
    </div>
  );
}
