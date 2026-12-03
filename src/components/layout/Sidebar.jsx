
import { Plane, MapPin, CalendarDays, Wallet } from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Trips", icon: Plane },
    { name: "Itinerary", icon: CalendarDays },
    { name: "Destinations", icon: MapPin },
    { name: "Expenses", icon: Wallet },
  ];

  return (
    <div className="w-60 min-h-screen border-r border-slate-800 bg-slate-900 p-5">

      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
          <Plane size={24} className="text-white" />
        </div>

        <h2 className="text-xl font-bold text-white">
          TripForge
        </h2>
      </div>

      {menuItems.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.name}
            onClick={() => setActivePage(item.name)}
            className={`flex items-center gap-3 w-full text-left p-3 mb-2 rounded-lg ${
              activePage === item.name
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon size={20} />
            {item.name}
          </button>
        );
      })}
    </div>
  );
}

export default Sidebar;
