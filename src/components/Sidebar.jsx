
import { Plane } from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const menuItems = ["Trips", "Itinerary", "Destinations", "Expenses"];

  return (
    <div className="w-60 min-h-screen border-r p-5">

      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
          <Plane size={24} className="text-white" />
        </div>

        <h2 className="text-xl font-bold text-gray-900">
          TripForge
        </h2>
      </div>

      {menuItems.map((item) => (
        <button
          key={item}
          onClick={() => setActivePage(item)}
          className={`block w-full text-left p-3 mb-2 rounded-lg ${
            activePage === item
              ? "bg-blue-100 text-blue-700 font-semibold"
              : "hover:bg-gray-100"
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default Sidebar;
