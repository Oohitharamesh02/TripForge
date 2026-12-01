
import { useState, useEffect } from "react";
import axios from "axios";
import AddTrip from "./AddTrip";

function Dashboard({ activePage }) {
  const [trips, setTrips] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/trips")
      .then((response) => {
        setTrips(response.data);
      })
      .catch((error) => {
        console.log("Error fetching trips:", error);
      });
  }, []);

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
            {showForm ? "Close Form" : "+ Add Trip"}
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
              <AddTrip />
            </div>
          )}

          {trips.map((trip) => (
            <div key={trip.id} className="border p-4 mb-3 rounded">
              <h2 className="font-semibold">{trip.name}</h2>
              <p>Destination: {trip.destination}</p>
              <p>Days: {trip.days}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
