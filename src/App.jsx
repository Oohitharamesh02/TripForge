
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

import Login from "./features/auth/pages/Login";
import Signup from "./features/auth/pages/Signup";

import Dashboard from "./features/dashboard/pages/Dashboard";
import Trips from "./features/trips/pages/Trips";
import AddTrip from "./features/trips/pages/AddTrip";
import Itinerary from "./features/itinerary/pages/Itinerary";
import Profile from "./features/profile/pages/Profile";
import Destinations from "./features/destinations/pages/Destinations";

import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children }) {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function MainLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />

      <div className="min-w-0 flex-1 pb-[68px] sm:pb-0">
        <Navbar />

        <Routes>
          <Route
            path="/dashboard"
            element={<Dashboard activePage="Dashboard" />}
          />

          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/add" element={<AddTrip />} />
          <Route path="/trips/:tripId/edit" element={<AddTrip />} />
          <Route path="/itinerary" element={<Itinerary />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/destinations" element={<Destinations />} />

          <Route
            path="/expenses"
            element={<Dashboard activePage="Expenses" />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
