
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
    <div className="min-w-0 p-3 sm:p-6">
      {/* Page Heading */}
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">
          {activePage}
        </h1>

        {activePage === "Trips" && (
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="w-full rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 sm:w-auto"
          >
            {showForm ? "Add Trip" : "+ Add Trip"}
          </button>
        )}
      </div>

      <p className="mb-4 text-sm text-gray-500 sm:text-base">
        Welcome to {activePage} page.
      </p>

      {activePage === "Trips" && (
        <div className="min-w-0">
          {showForm && (
            <div className="mb-6 min-w-0">
              <AddTrip onTripAdded={handleTripAdded} />
            </div>
          )}

          {trips.length > 0 ? (
            <>
              {/* Mobile and Tablet Trip Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
                {trips.map((trip, index) => (
                  <div
                    key={trip.id}
                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          Trip {index + 1}
                        </p>

                        <h2 className="mt-1 break-words text-lg font-semibold text-slate-800">
                          {trip.name}
                        </h2>
                      </div>

                      <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                        Trip
                      </span>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-slate-500">
                          Destination
                        </p>
                        <p className="break-words font-medium text-slate-700">
                          {trip.destination}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-0">
                          <p className="text-slate-500">
                            Start Date
                          </p>
                          <p className="break-words text-slate-700">
                            {trip.start_date}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-slate-500">
                            End Date
                          </p>
                          <p className="break-words text-slate-700">
                            {trip.end_date}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>

              {/* Desktop Trips Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm lg:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="whitespace-nowrap border-b p-4">
                        S.No
                      </th>
                      <th className="border-b p-4">
                        Trip Name
                      </th>
                      <th className="border-b p-4">
                        Destination
                      </th>
                      <th className="whitespace-nowrap border-b p-4">
                        Start Date
                      </th>
                      <th className="whitespace-nowrap border-b p-4">
                        End Date
                      </th>
                      <th className="whitespace-nowrap border-b p-4 text-center">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {trips.map((trip, index) => (
                      <tr
                        key={trip.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="border-b p-4">
                          {index + 1}
                        </td>

                        <td className="break-words border-b p-4 font-medium">
                          {trip.name}
                        </td>

                        <td className="break-words border-b p-4">
                          {trip.destination}
                        </td>

                        <td className="whitespace-nowrap border-b p-4">
                          {trip.start_date}
                        </td>

                        <td className="whitespace-nowrap border-b p-4">
                          {trip.end_date}
                        </td>

                        <td className="border-b p-4 text-center">
                          <button
                            type="button"
                            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-gray-500 shadow-sm">
              No trips available.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
