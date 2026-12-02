
import { useState, useEffect } from "react";
import axios from "axios";

function Dashboard({ activePage }) {
  const [trips, setTrips] = useState([]);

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
      <h1 className="text-2xl font-semibold mb-3">
        {activePage}
      </h1>

      <p className="text-gray-500 mb-4">
        Welcome to {activePage} page.
      </p>

      {activePage === "Trips" && (
        <div>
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
