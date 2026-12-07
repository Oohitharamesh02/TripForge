
import { useState, useEffect } from "react";
import axios from "axios";
import { AddTrip } from "../features/trips";

function Trips() {
  const [trips, setTrips] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const fetchTrips = () => {
    axios
      .get("http://127.0.0.1:8000/trips")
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
    setSelectedTrip(null);
  };

  const handleViewTrip = (trip) => {
    setSelectedTrip(trip);
    setShowForm(true);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          Trips
        </h1>

        {showForm ? (
          <button
            key="submit-trip"
            type="submit"
            form="add-trip-form"
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {selectedTrip ? "Update Trip" : "+ Add Trip"}
          </button>
        ) : (
          <button
            key="open-form"
            type="button"
            onClick={() => {
              setSelectedTrip(null);
              setShowForm(true);
            }}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            + Add Trip
          </button>
        )}
      </div>

      {showForm ? (
        <AddTrip
          onTripAdded={handleTripAdded}
          selectedTrip={selectedTrip}
        />
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="p-4 border-b">S.No</th>
                <th className="p-4 border-b">Trip Name</th>
                <th className="p-4 border-b">Destination</th>
                <th className="p-4 border-b">Start Date</th>
                <th className="p-4 border-b">End Date</th>
                <th className="p-4 border-b">Budget</th>
                <th className="p-4 border-b text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {trips.length > 0 ? (
                trips.map((trip, index) => (
                  <tr key={trip.id} className="hover:bg-slate-50">
                    <td className="p-4 border-b">{index + 1}</td>
                    <td className="p-4 border-b">{trip.name}</td>
                    <td className="p-4 border-b">{trip.destination}</td>
                    <td className="p-4 border-b">{trip.start_date}</td>
                    <td className="p-4 border-b">{trip.end_date}</td>
                    <td className="p-4 border-b">₹{trip.budget}</td>
                    <td className="p-4 border-b text-center">
                      <button
                        type="button"
                        onClick={() => handleViewTrip(trip)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="p-6 text-center text-gray-500"
                  >
                    No trips available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Trips;
