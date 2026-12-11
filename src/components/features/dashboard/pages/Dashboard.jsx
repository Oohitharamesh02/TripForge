
import { useState, useEffect } from "react";
import axios from "axios";
import AddTrip from "../../trips/pages/AddTrip";

const API_URL = import.meta.env.VITE_API_URL;

function Dashboard({ activePage }) {
  const [trips, setTrips] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const fetchTrips = () => {
    axios
      .get(`${API_URL}/trips`)
      .then((response) => {
        setTrips(response.data);
      })
      .catch((error) => {
        console.log("Error fetching trips:", error);
      });
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleTripAdded = () => {
    fetchTrips();
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-semibold">
          {activePage}
        </h1>

        {activePage === "Trips" && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {showForm ? "Add Trip" : "+ Add Trip"}
          </button>
        )}
      </div>

      <p className="text-gray-500 mb-4">
        Welcome to {activePage} page.
      </p>

      {activePage === "Trips" && (
        <div>
          {showForm && (
            <div className="mb-6">
              <AddTrip onTripAdded={handleTripAdded} />
            </div>
          )}

          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-4 border-b">S.No</th>
                  <th className="p-4 border-b">Trip Name</th>
                  <th className="p-4 border-b">Destination</th>
                  <th className="p-4 border-b">Start Date</th>
                  <th className="p-4 border-b">End Date</th>
                  <th className="p-4 border-b text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {trips.length > 0 ? (
                  trips.map((trip, index) => (
                    <tr
                      key={trip.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="p-4 border-b">
                        {index + 1}
                      </td>

                      <td className="p-4 border-b font-medium">
                        {trip.name}
                      </td>

                      <td className="p-4 border-b">
                        {trip.destination}
                      </td>

                      <td className="p-4 border-b">
                        {trip.start_date}
                      </td>

                      <td className="p-4 border-b">
                        {trip.end_date}
                      </td>

                      <td className="p-4 border-b text-center">
                        <button
                          type="button"
                          className="bg-blue-600 text-white px-4 py-2 rounded-md"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-gray-500"
                    >
                      No trips available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
