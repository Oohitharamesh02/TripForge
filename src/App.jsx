
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./components/features/dashboard/pages/Dashboard";
import Trips from "./components/features/trips/pages/Trips";
import TripFormPage from "./components/features/trips/pages/TripFormPage";
import Itinerary from "./components/features/trips/pages/Itinerary";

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
              path="/trips/add"
              element={<TripFormPage />}
            />

            <Route
              path="/trips/:tripId/edit"
              element={<TripFormPage />}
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
