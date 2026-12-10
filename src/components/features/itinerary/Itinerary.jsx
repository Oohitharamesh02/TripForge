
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

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import DatePicker from "@/components/ui/date-picker";

// Updated schema import path
import itinerarySchema from "../trips/schema/itinerarySchema";

function Itinerary() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [activities, setActivities] = useState([]);

  const [date, setDate] = useState("");
  const [activity, setActivity] = useState("");
  const [destination, setDestination] = useState("");

  const [editingIndex, setEditingIndex] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch all trips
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

  // Fetch itinerary activities for selected trip
  useEffect(() => {
    if (!selectedTrip) {
      setActivities([]);
      return;
    }

    setLoading(true);

    axios
      .get(`http://127.0.0.1:8000/itinerary/${selectedTrip}`)
      .then((response) => {
        setActivities(response.data);
      })
      .catch((error) => {
        console.log("Error fetching itinerary:", error);
        setActivities([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [selectedTrip]);

  // Add or update activity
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

    if (
      !currentTrip ||
      date < currentTrip.start_date ||
      date > currentTrip.end_date
    ) {
      setErrors({
        date: "Please select a date within your trip dates",
      });
      return;
    }

    const activityData = {
      date,
      activity: activity.trim(),
      destination: destination.trim(),
    };

    try {
      if (editingIndex !== null) {
        // Update activity in the current frontend list
        setActivities((previous) =>
          previous.map((item, index) =>
            index === editingIndex
              ? { ...item, ...activityData }
              : item
          )
        );

        setEditingIndex(null);
      } else {
        // Save activity using POST API
        await axios.post("http://127.0.0.1:8000/itinerary", {
          trip_id: Number(selectedTrip),
          ...activityData,
        });

        // Fetch updated activities using GET API
        const response = await axios.get(
          `http://127.0.0.1:8000/itinerary/${selectedTrip}`
        );

        setActivities(response.data);
      }

      setDate("");
      setActivity("");
      setDestination("");
      setErrors({});
    } catch (error) {
      console.log("Error saving activity:", error);
      alert("Unable to save activity. Please try again.");
    }
  };

  // Edit activity
  const handleEdit = (index) => {
    const item = activities[index];

    setDate(item.date);
    setActivity(item.activity);
    setDestination(item.destination);

    setEditingIndex(index);
    setErrors({});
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
      <div className="pb-5 border-b border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">
          Itinerary
        </h1>

        <p className="text-slate-500 mt-1">
          Plan your trip activities
        </p>
      </div>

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
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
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
              <SelectTrigger className="w-full md:w-[340px] h-16 bg-white text-base">
                <Plane className="h-5 w-5 text-blue-600 mr-2" />

                <SelectValue placeholder="Select a trip">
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
          </div>

          {/* Selected Trip Details */}
          {currentTrip && (
            <Card className="bg-blue-50 border-blue-100">
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center gap-5">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Plane
                      size={28}
                      className="text-blue-600"
                    />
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
              </CardContent>
            </Card>
          )}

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

                  {/* Date */}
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

                  {/* Activity */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Activity
                    </label>

                    <Input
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
                      className="h-12"
                    />

                    {errors.activity && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.activity}
                      </p>
                    )}
                  </div>

                  {/* Destination */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Destination
                    </label>

                    <Input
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
                      className="h-12"
                    />

                    {errors.destination && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.destination}
                      </p>
                    )}
                  </div>

                  {/* Add Button */}
                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus size={19} />

                    {editingIndex !== null
                      ? "Update Activity"
                      : "Add Activity"}
                  </Button>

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
              {loading ? (
                <p className="text-slate-500 text-sm py-5">
                  Loading activities...
                </p>
              ) : sortedActivities.length === 0 ? (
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
                      <TableRow key={item.id ?? item.originalIndex}>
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
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              handleEdit(item.originalIndex)
                            }
                            className="border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white"
                          >
                            <Pencil size={15} />
                            Edit
                          </Button>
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
