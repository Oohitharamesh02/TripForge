
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./components/features/dashboard/pages/Dashboard";
import Trips from "./components/features/trips/pages/Trips";
import AddTrip from "./components/features/trips/pages/AddTrip";
import Itinerary from "./components/features/itinerary/Itinerary";

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-white">
        <Sidebar />

        <div className="min-w-0 flex-1">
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
              path="/trips/add"
              element={<AddTrip />}
            />

            <Route
              path="/trips/:tripId/edit"
              element={<AddTrip />}
            />

            <Route
              path="/itinerary"
              element={<Itinerary />}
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
