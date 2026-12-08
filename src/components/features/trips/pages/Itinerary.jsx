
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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import DatePicker from "@/components/ui/date-picker";
import itinerarySchema from "../schema/itinerarySchema";

function Itinerary() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [activities, setActivities] = useState([]);
  const [date, setDate] = useState("");
  const [activity, setActivity] = useState("");
  const [destination, setDestination] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [errors, setErrors] = useState({});

  // GET API - Fetch all trips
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

  // GET API - Fetch activities for selected trip
  useEffect(() => {
    if (!selectedTrip) {
      setActivities([]);
      return;
    }

    axios
      .get(`http://127.0.0.1:8000/itinerary/${selectedTrip}`)
      .then((response) => {
        setActivities(response.data);
      })
      .catch((error) => {
        console.log("Error fetching itinerary activities:", error);
        setActivities([]);
      });
  }, [selectedTrip]);

  const currentTrip = trips.find(
    (trip) => trip.id === Number(selectedTrip)
  );

  // POST API - Save itinerary activity
  const handleAddActivity = async (e) => {
    e.preventDefault();

    const newActivity = {
      date,
      activity,
      destination,
    };

    try {
      await itinerarySchema.validate(newActivity, {
        abortEarly: false,
      });

      setErrors({});
    } catch (validationError) {
      const newErrors = {};

      validationError.inner.forEach((error) => {
        newErrors[error.path] = error.message;
      });

      setErrors(newErrors);
      return;
    }

    if (!currentTrip) {
      return;
    }

    if (
      date < currentTrip.start_date ||
      date > currentTrip.end_date
    ) {
      setErrors({
        date: "Please select a date within your trip dates",
      });
      return;
    }

    // Existing edit behavior (local only)
    if (editingIndex !== null) {
      setActivities((previous) =>
        previous.map((item, index) =>
          index === editingIndex
            ? {
                ...item,
                date,
                activity: activity.trim(),
                destination: destination.trim(),
              }
            : item
        )
      );

      setEditingIndex(null);
    } else {
      // POST API call
      try {
        const activityData = {
          trip_id: Number(selectedTrip),
          date,
          activity: activity.trim(),
          destination: destination.trim(),
        };

        await axios.post(
          "http://127.0.0.1:8000/itinerary",
          activityData
        );

        // GET API - Refresh activities after saving
        const response = await axios.get(
          `http://127.0.0.1:8000/itinerary/${selectedTrip}`
        );

        setActivities(response.data);
      } catch (error) {
        console.log("Error saving itinerary activity:", error);

        alert(
          error.response?.data?.detail ||
          "Unable to save activity. Please try again."
        );

        return;
      }
    }

    setDate("");
    setActivity("");
    setDestination("");
    setErrors({});
  };

  const handleEdit = (index) => {
    const item = activities[index];

    setDate(item.date);
    setActivity(item.activity);
    setDestination(item.destination);
    setEditingIndex(index);
    setErrors({});
  };

  const sortedActivities = [...activities].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <div className="p-6 space-y-6">

      {/* Page Heading */}
      <Card>
        <CardContent className="p-6">
          <h1 className="text-3xl font-bold text-slate-900">
            Itinerary
          </h1>

          <p className="text-slate-500 mt-1">
            Plan your trip activities
          </p>
        </CardContent>
      </Card>

      {trips.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-slate-600">
              No trips found. Please add a trip first.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Select Trip */}
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select Trip
              </label>

              <Select
                value={selectedTrip}
                onValueChange={(value) => {
                  setSelectedTrip(value);
                  setDate("");
                  setActivity("");
                  setDestination("");
                  setEditingIndex(null);
                  setErrors({});
                }}
              >
                <SelectTrigger className="w-full md:w-1/2 h-12 bg-white">
                  <SelectValue>
                    {currentTrip?.name || "Select a trip"}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {trips.map((trip) => (
                    <SelectItem
                      key={trip.id}
                      value={String(trip.id)}
                    >
                      {trip.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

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
            </CardContent>
          </Card>

          {/* Add Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {editingIndex !== null
                  ? "Edit Activity"
                  : "Add Activity"}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleAddActivity}>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end">

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Date
                    </label>

                    <DatePicker
                      value={date}
                      onChange={(value) => {
                        setDate(value);
                        setErrors((previous) => ({
                          ...previous,
                          date: "",
                        }));
                      }}
                      min={currentTrip?.start_date}
                      max={currentTrip?.end_date}
                    />

                    {errors.date && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Activity
                    </label>

                    <input
                      type="text"
                      placeholder="Enter activity name"
                      value={activity}
                      onChange={(e) => {
                        setActivity(e.target.value);
                        setErrors((previous) => ({
                          ...previous,
                          activity: "",
                        }));
                      }}
                      className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    {errors.activity && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.activity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Destination
                    </label>

                    <input
                      type="text"
                      placeholder="Enter destination"
                      value={destination}
                      onChange={(e) => {
                        setDestination(e.target.value);
                        setErrors((previous) => ({
                          ...previous,
                          destination: "",
                        }));
                      }}
                      className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    {errors.destination && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.destination}
                      </p>
                    )}
                  </div>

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
            </CardContent>
          </Card>

          {/* Itinerary Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-3">
                <List size={25} className="text-blue-600" />
                Itinerary Plan
              </CardTitle>
            </CardHeader>

            <CardContent>
              {sortedActivities.length === 0 ? (
                <p className="text-slate-500 text-sm py-5">
                  No activities added yet. Start planning your trip!
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-blue-50 hover:bg-blue-50">
                      <TableHead className="p-4 font-semibold text-slate-800">
                        Date
                      </TableHead>

                      <TableHead className="p-4 font-semibold text-slate-800">
                        Activity
                      </TableHead>

                      <TableHead className="p-4 font-semibold text-slate-800">
                        Destination
                      </TableHead>

                      <TableHead className="p-4 font-semibold text-slate-800">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {sortedActivities.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="p-4 text-sm text-slate-700">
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
                        </TableCell>

                        <TableCell className="p-4 text-sm font-medium text-slate-800">
                          {item.activity}
                        </TableCell>

                        <TableCell className="p-4 text-sm text-slate-600">
                          {item.destination}
                        </TableCell>

                        <TableCell className="p-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(
                                activities.findIndex(
                                  (activityItem) =>
                                    activityItem.id === item.id
                                )
                              )
                            }
                            className="border border-blue-200 text-blue-600 px-4 py-2 rounded-full hover:bg-blue-600 hover:text-white flex items-center gap-2 text-sm"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

export default Itinerary;
