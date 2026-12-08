
import { useEffect, useState } from "react";
import axios from "axios";
import { format, parseISO } from "date-fns";
import {
  MapPin,
  CalendarDays,
  Pencil,
  Plus,
  List,
  Plane,
} from "lucide-react";

function Itinerary() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [activities, setActivities] = useState([]);
  const [date, setDate] = useState("");
  const [activity, setActivity] = useState("");
  const [destination, setDestination] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/trips")
      .then((response) => {
        setTrips(response.data);

        if (response.data.length > 0) {
          setSelectedTrip(String(response.data[0].id));
        }
      })
      .catch((error) => {
        console.log("Error fetching trips:", error);
      });
  }, []);

  const currentTrip = trips.find(
    (trip) => trip.id === Number(selectedTrip)
  );

  const handleAddActivity = (e) => {
    e.preventDefault();

    if (!date || !activity.trim() || !destination.trim()) {
      alert("Please fill all the fields");
      return;
    }

    if (
      date < currentTrip.start_date ||
      date > currentTrip.end_date
    ) {
      alert("Please select a date within your trip dates");
      return;
    }

    const newActivity = {
      date,
      activity: activity.trim(),
      destination: destination.trim(),
    };

    if (editingIndex !== null) {
      setActivities((previous) =>
        previous.map((item, index) =>
          index === editingIndex ? newActivity : item
        )
      );

      setEditingIndex(null);
    } else {
      setActivities((previous) => [...previous, newActivity]);
    }

    setDate("");
    setActivity("");
    setDestination("");
  };

  const handleEdit = (index) => {
    const item = activities[index];

    setDate(item.date);
    setActivity(item.activity);
    setDestination(item.destination);
    setEditingIndex(index);
  };

  const sortedActivities = [...activities]
    .map((item, index) => ({
      ...item,
      originalIndex: index,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="p-6 space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Itinerary
        </h1>
        <p className="text-slate-500 mt-1">
          Plan your trip activities
        </p>
      </div>

      {trips.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center">
          <p className="text-slate-600">
            No trips found. Please add a trip first.
          </p>
        </div>
      ) : (
        <>
          {/* Select Trip */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select Trip
            </label>

            <select
              value={selectedTrip}
              onChange={(e) => {
                setSelectedTrip(e.target.value);
                setActivities([]);
                setDate("");
                setActivity("");
                setDestination("");
                setEditingIndex(null);
              }}
              className="w-full md:w-1/2 border border-slate-300 rounded-lg p-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.name}
                </option>
              ))}
            </select>

            {currentTrip && (
              <div className="flex flex-wrap items-center gap-5 mt-5">

                <div className="bg-blue-100 p-3 rounded-full">
                  <Plane size={28} className="text-blue-600" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {currentTrip.name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-5 mt-2 text-sm text-slate-600">

                    <span className="flex items-center gap-2">
                      <CalendarDays size={17} />
                      {format(
                        parseISO(currentTrip.start_date),
                        "dd-MM-yyyy"
                      )}
                      {" - "}
                      {format(
                        parseISO(currentTrip.end_date),
                        "dd-MM-yyyy"
                      )}
                    </span>

                    <span className="flex items-center gap-2">
                      <MapPin size={17} />
                      {currentTrip.destination}
                    </span>

                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Add Activity Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold text-slate-900 mb-5">
              {editingIndex !== null ? "Edit Activity" : "Add Activity"}
            </h2>

            <form onSubmit={handleAddActivity}>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end">

                {/* Date */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Date
                  </label>

                  <input
                    type="date"
                    min={currentTrip?.start_date}
                    max={currentTrip?.end_date}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Activity */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Activity
                  </label>

                  <input
                    type="text"
                    placeholder="Enter activity name"
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Destination
                  </label>

                  <input
                    type="text"
                    placeholder="Enter destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Add Button */}
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-medium"
                >
                  <Plus size={19} />
                  {editingIndex !== null
                    ? "Update Activity"
                    : "Add Activity"}
                </button>

              </div>
            </form>
          </div>

          {/* Itinerary Plan */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold text-slate-900 mb-5 flex items-center gap-3">
              <List size={25} className="text-blue-600" />
              Itinerary Plan
            </h2>

            {sortedActivities.length === 0 ? (
              <p className="text-slate-500 text-sm py-5">
                No activities added yet. Start planning your trip!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">

                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-4 text-slate-800 font-semibold">
                        Date
                      </th>

                      <th className="p-4 text-slate-800 font-semibold">
                        Activity
                      </th>

                      <th className="p-4 text-slate-800 font-semibold">
                        Destination
                      </th>

                      <th className="p-4 text-slate-800 font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedActivities.map((item) => (
                      <tr
                        key={item.originalIndex}
                        className="border-b border-slate-200 hover:bg-slate-50"
                      >
                        <td className="p-4 text-sm text-slate-700 whitespace-nowrap">
                          <span className="flex items-center gap-2">
                            <CalendarDays
                              size={17}
                              className="text-blue-600"
                            />
                            {format(
                              parseISO(item.date),
                              "dd-MM-yyyy"
                            )}
                          </span>
                        </td>

                        <td className="p-4 text-sm font-medium text-slate-800">
                          {item.activity}
                        </td>

                        <td className="p-4 text-sm text-slate-600">
                          {item.destination}
                        </td>

                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(item.originalIndex)
                            }
                            className="border border-blue-200 text-blue-600 px-4 py-2 rounded-full hover:bg-blue-600 hover:text-white flex items-center gap-2 text-sm"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Itinerary;
