
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./components/features/dashboard/pages/Dashboard";
import Trips from "./components/pages/Trips";

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-white">
        <Sidebar />

        <div className="flex-1">
          <Navbar />

          <Routes>
            <Route
              path="/"
              element={<Dashboard activePage="Dashboard" />}
            />

            <Route
              path="/trips"
              element={<Trips />}
            />

            <Route
              path="/itinerary"
              element={<Dashboard activePage="Itinerary" />}
            />

            <Route
              path="/destinations"
              element={<Dashboard activePage="Destinations" />}
            />

            <Route
              path="/expenses"
              element={<Dashboard activePage="Expenses" />}
            />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
