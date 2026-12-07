
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { AddTrip } from "../features/trips";

function TripFormPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(Boolean(tripId));

  useEffect(() => {
    if (tripId) {
      axios
        .get("http://127.0.0.1:8000/trips")
        .then((response) => {
          const trip = response.data.find(
            (item) => item.id === Number(tripId)
          );

          if (trip) {
            setSelectedTrip(trip);
          } else {
            navigate("/trips");
          }
        })
        .catch((error) => {
          console.log("Error fetching trip:", error);
          navigate("/trips");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [tripId, navigate]);

  const handleTripAdded = () => {
    navigate("/trips");
  };

  if (loading) {
    return <p className="p-6">Loading trip details...</p>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-end mb-4">
        <button
          type="submit"
          form="add-trip-form"
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
        >
          {selectedTrip ? "Update Trip" : "+ Add Trip"}
        </button>
      </div>

      <AddTrip
        selectedTrip={selectedTrip}
        onTripAdded={handleTripAdded}
      />
    </div>
  );
}

export default TripFormPage;
