
import {
  Plane,
  MapPin,
  CalendarDays,
  Wallet,
  House,
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: House },
    { name: "Trips", path: "/trips", icon: Plane },
    { name: "Itinerary", path: "/itinerary", icon: CalendarDays },
    { name: "Destinations", path: "/destinations", icon: MapPin },
    { name: "Expenses", path: "/expenses", icon: Wallet },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden sm:block w-60 min-h-screen shrink-0 border-r border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <Plane size={24} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-white">TripForge</h2>
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 w-full p-3 mb-2 rounded-lg ${
                  isActive
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Mobile Bottom Navigation - Only One Row */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 h-[68px] bg-slate-900 border-t border-slate-700 shadow-lg">
        <div className="flex items-center justify-around h-full px-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex flex-1 min-w-0 h-full flex-col items-center justify-center gap-1 ${
                    isActive
                      ? "text-blue-400"
                      : "text-slate-300"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={19}
                      className={isActive ? "text-blue-400" : "text-slate-300"}
                    />
                    <span
                      className={`text-[10px] whitespace-nowrap ${
                        isActive ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {item.name}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}s
        </div>
      </div>
    </>
  );
}

export default Sidebar;
