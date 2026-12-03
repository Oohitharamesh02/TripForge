
import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./components/features/dashboard/pages/Dashboard";
import Trips from "./components/pages/Trips";

function App() {
  const [activePage, setActivePage] = useState("Trips");

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="flex-1">
        <Navbar />

        {activePage === "Trips" ? (
          <Trips />
        ) : (
          <Dashboard activePage={activePage} />
        )}
      </div>
    </div>
  );
}

export default App;
