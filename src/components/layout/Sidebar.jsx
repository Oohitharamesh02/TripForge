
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
    { name: "Dashboard", path: "/dashboard", icon: House },
    { name: "Trips", path: "/trips", icon: Plane },
    { name: "Itinerary", path: "/itinerary", icon: CalendarDays },
    { name: "Destinations", path: "/destinations", icon: MapPin },
    { name: "Expenses", path: "/expenses", icon: Wallet },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden sm:flex w-48 min-h-screen shrink-0 flex-col border-r border-slate-800 bg-slate-900 px-3 py-5">

        {/* Logo and App Name */}
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500">
            <Plane size={24} className="text-white" />
          </div>

          <span className="text-xl font-bold text-white">
            TripForge
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex w-full flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex w-full items-center gap-4 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={22} className="shrink-0" />

                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Mobile Bottom Navigation - Always Visible */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 h-[68px] border-t border-slate-700 bg-slate-900 shadow-lg">
        <nav className="flex h-full items-center justify-around px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                title={item.name}
                aria-label={item.name}
                className={({ isActive }) =>
                  `flex h-full flex-1 items-center justify-center ${
                    isActive ? "text-blue-400" : "text-slate-300"
                  }`
                }
              >
                <Icon size={23} />
              </NavLink>
            );
          })}
        </nav>
      </div>
    </>
  );
}

export default Sidebar;
