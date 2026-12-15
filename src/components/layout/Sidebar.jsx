
import {
  Plane,
  MapPin,
  CalendarDays,
  Wallet,
  House,
  Menu,
} from "lucide-react";

import { useState } from "react";
import { NavLink } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    { name: "Dashboard", path: "/", icon: House },
    { name: "Trips", path: "/trips", icon: Plane },
    { name: "Itinerary", path: "/itinerary", icon: CalendarDays },
    { name: "Destinations", path: "/destinations", icon: MapPin },
    { name: "Expenses", path: "/expenses", icon: Wallet },
  ];

  return (
    <div
      className={`${
        isOpen ? "w-60" : "w-20"
      } min-h-screen shrink-0 border-r border-slate-800 bg-slate-900 p-3 sm:p-5 transition-all duration-300`}
    >
      <div className="flex items-center justify-between mb-10">
        {isOpen && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
              <Plane size={24} className="text-white" />
            </div>

            <h2 className="text-xl font-bold text-white">
              TripForge
            </h2>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 flex items-center justify-center rounded-lg text-white hover:bg-slate-800 shrink-0"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu size={24} />
        </button>
      </div>

      {menuItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === "/"}
            title={!isOpen ? item.name : ""}
            className={({ isActive }) =>
              `flex items-center ${
                isOpen ? "gap-3" : "justify-center"
              } w-full p-3 mb-2 rounded-lg ${
                isActive
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={20} className="shrink-0" />

            {isOpen && <span>{item.name}</span>}
          </NavLink>
        );
      })}
    </div>
  );
}

export default Sidebar;
