
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { format, parseISO } from "date-fns";

const API_URL = import.meta.env.VITE_API_URL;

function Trips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API_URL}/trips`)
      .then((response) => {
        setTrips(response.data);
      })
      .catch((error) => {
        console.log("Error fetching trips:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";
    return format(parseISO(date), "dd-MM-yyyy");
  };

  return (
    <div className="p-3 sm:p-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Trips
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage all your trips in one place
          </p>
        </div>

        <button
          onClick={() => navigate("/trips/add")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 w-full sm:w-auto"
        >
          Add Trip
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center text-slate-500">
          Loading trips...
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center text-slate-500">
          No trips found. Add your first trip!
        </div>
      ) : (
        <>
          {/* Mobile Trip Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"
              >
                <h2 className="text-lg font-semibold text-slate-800 break-words">
                  {trip.name}
                </h2>

                <p className="text-sm text-slate-600 mt-2 break-words">
                  Destination: {trip.destination}
                </p>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div>
                    <p className="text-xs text-slate-500">Start Date</p>
                    <p className="text-sm text-slate-700">
                      {formatDate(trip.start_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">End Date</p>
                    <p className="text-sm text-slate-700">
                      {formatDate(trip.end_date)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-3 mt-4">
                  <p className="text-sm font-medium text-slate-700">
                    Budget: ₹{Number(trip.budget).toLocaleString("en-IN")}
                  </p>

                  <button
                    onClick={() => navigate(`/trips/${trip.id}/edit`)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet and Desktop Table */}
          <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    Trip Name
                  </th>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    Destination
                  </th>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    Start Date
                  </th>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    End Date
                  </th>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    Budget
                  </th>
                  <th className="p-4 text-sm font-semibold text-slate-700">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {trips.map((trip) => (
                  <tr
                    key={trip.id}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >
                    <td className="p-4 text-sm font-medium text-slate-800">
                      {trip.name}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {trip.destination}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {formatDate(trip.start_date)}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {formatDate(trip.end_date)}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      ₹{Number(trip.budget).toLocaleString("en-IN")}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => navigate(`/trips/${trip.id}/edit`)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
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
      )}
    </div>
  );
}

export default Trips;
