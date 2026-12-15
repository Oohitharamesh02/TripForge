
import { useEffect, useState } from "react";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import {
  MapPin,
  CalendarDays,
  Pencil,
  Plus,
  List,
  Plane,
  ClipboardList,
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
  CardDescription,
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
import { Label } from "@/components/ui/label";
import DatePicker from "@/components/ui/date-picker";

import itinerarySchema from "../schema/itinerarySchema";

const API_URL = import.meta.env.VITE_API_URL;

function Itinerary() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [activities, setActivities] = useState([]);
  const [editingActivityId, setEditingActivityId] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(itinerarySchema),
    defaultValues: {
      date: "",
      activity: "",
      destination: "",
    },
  });

  const selectedDate = useWatch({
    control,
    name: "date",
  });

  // Fetch all trips
  useEffect(() => {
    axios
      .get(`${API_URL}/trips`)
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

  // Fetch itinerary activities
  useEffect(() => {
    if (!selectedTrip) {
      setActivities([]);
      return;
    }

    setLoading(true);

    axios
      .get(`${API_URL}/itinerary/${selectedTrip}`)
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
  const handleAddActivity = async (data) => {
    clearErrors();

    if (
      !currentTrip ||
      data.date < currentTrip.start_date ||
      data.date > currentTrip.end_date
    ) {
      setError("date", {
        type: "manual",
        message: "Please select a date within your trip dates",
      });

      return;
    }

    const activityData = {
      date: data.date,
      activity: data.activity.trim(),
      destination: data.destination.trim(),
    };

    try {
      if (editingActivityId !== null) {
        await axios.put(
          `${API_URL}/itinerary/${editingActivityId}`,
          activityData
        );

        const response = await axios.get(
          `${API_URL}/itinerary/${selectedTrip}`
        );

        setActivities(response.data);
        setEditingActivityId(null);
      } else {
        await axios.post(`${API_URL}/itinerary`, {
          trip_id: Number(selectedTrip),
          ...activityData,
        });

        const response = await axios.get(
          `${API_URL}/itinerary/${selectedTrip}`
        );

        setActivities(response.data);
      }

      reset({
        date: "",
        activity: "",
        destination: "",
      });

      clearErrors();
    } catch (error) {
      console.log("Error saving activity:", error);
      alert("Unable to save activity. Please try again.");
    }
  };

  // Edit activity
  const handleEdit = (item) => {
    reset({
      date: item.date,
      activity: item.activity,
      destination: item.destination,
    });

    setEditingActivityId(item.id);
    clearErrors();
  };

  const sortedActivities = [...activities]
    .map((item, index) => ({
      ...item,
      originalIndex: index,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <CardContent className="min-w-0 space-y-4 p-3 sm:space-y-6 sm:p-6">

      {/* Page Heading */}
      <CardHeader className="border-b border-slate-200 px-0 pb-4 sm:pb-5">
        <CardTitle className="text-2xl font-bold text-slate-800">
          Itinerary
        </CardTitle>

        <CardDescription className="text-sm text-slate-500 sm:text-base">
          Plan your trip activities
        </CardDescription>
      </CardHeader>

      {trips.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-center sm:p-8">
            <CardDescription className="text-slate-600">
              No trips found. Please add a trip first.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Select Trip */}
          <CardContent className="min-w-0 space-y-3 p-0">
            <Label className="text-sm font-semibold text-slate-700">
              Select Trip
            </Label>

            <Select
              value={selectedTrip}
              onValueChange={(value) => {
                setSelectedTrip(value);
                reset({
                  date: "",
                  activity: "",
                  destination: "",
                });
                setEditingActivityId(null);
                clearErrors();
              }}
            >
              <SelectTrigger className="h-14 w-full bg-white text-base sm:h-16 md:w-[340px]">
                <Plane className="mr-2 h-5 w-5 shrink-0 text-blue-600" />
                <SelectValue placeholder="Select a trip">
                  {currentTrip?.name || "Select a trip"}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {trips.map((trip) => (
                  <SelectItem key={trip.id} value={String(trip.id)}>
                    {trip.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>

          {/* Selected Trip Details */}
          {currentTrip && (
            <Card className="min-w-0 border-blue-100 bg-blue-50">
              <CardContent className="flex min-w-0 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
                <CardContent className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 p-0 sm:h-14 sm:w-14">
                  <Plane size={26} className="text-blue-600" />
                </CardContent>

                <CardContent className="min-w-0 space-y-2 p-0">
                  <CardTitle className="break-words text-lg font-semibold text-slate-900">
                    {currentTrip.name}
                  </CardTitle>

                  <CardDescription className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                    <CardContent className="flex min-w-0 items-center gap-2 p-0">
                      <CalendarDays size={17} />
                      {format(parseISO(currentTrip.start_date), "dd-MM-yyyy")}
                      {" - "}
                      {format(parseISO(currentTrip.end_date), "dd-MM-yyyy")}
                    </CardContent>

                    <CardContent className="flex min-w-0 items-center gap-2 break-words p-0">
                      <MapPin size={17} />
                      {currentTrip.destination}
                    </CardContent>
                  </CardDescription>
                </CardContent>
              </CardContent>
            </Card>
          )}

          {/* Add Activity */}
          <Card className="min-w-0">
            <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-3">
              <CardTitle className="text-xl font-semibold">
                {editingActivityId !== null ? "Edit Activity" : "Add Activity"}
              </CardTitle>
            </CardHeader>

            <CardContent className="p-4 pt-2 sm:p-6 sm:pt-3">
              <CardContent className="grid min-w-0 grid-cols-1 items-end gap-4 p-0 md:grid-cols-2 xl:grid-cols-4">

                {/* Date */}
                <CardContent className="min-w-0 space-y-2 p-0">
                  <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                    <CalendarDays size={19} className="text-blue-600" />
                    Date
                  </Label>

                  <DatePicker
                    value={selectedDate}
                    onChange={(value) => {
                      setValue("date", value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                    min={currentTrip?.start_date}
                    max={currentTrip?.end_date}
                  />

                  {errors.date && (
                    <CardDescription className="text-sm text-red-500">
                      {errors.date.message}
                    </CardDescription>
                  )}
                </CardContent>

                {/* Activity */}
                <CardContent className="min-w-0 space-y-2 p-0">
                  <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                    <ClipboardList size={19} className="text-blue-600" />
                    Activity
                  </Label>

                  <Input
                    type="text"
                    placeholder="Enter activity name"
                    {...register("activity")}
                    className="h-12 w-full text-sm font-medium placeholder:font-semibold"
                    error={errors.activity?.message}
                  />
                </CardContent>

                {/* Destination */}
                <CardContent className="min-w-0 space-y-2 p-0">
                  <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                    <MapPin size={19} className="text-blue-600" />
                    Destination
                  </Label>

                  <Input
                    type="text"
                    placeholder="Enter destination"
                    {...register("destination")}
                    className="h-12 w-full text-sm font-medium placeholder:font-semibold"
                    error={errors.destination?.message}
                  />
                </CardContent>

                {/* Add or Update Button */}
                <Button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmit(handleAddActivity)}
                  className="h-12 w-full border-0 bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus size={18} />

                  {isSubmitting
                    ? "Saving..."
                    : editingActivityId !== null
                      ? "Update Activity"
                      : "Add Activity"}
                </Button>
              </CardContent>
            </CardContent>
          </Card>

          {/* Itinerary Plan */}
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                <List size={25} className="shrink-0 text-blue-600" />
                Itinerary Plan
              </CardTitle>
            </CardHeader>

            <CardContent className="min-w-0 p-4 pt-0 sm:p-6 sm:pt-0">
              {loading ? (
                <CardDescription className="py-5 text-sm text-slate-500">
                  Loading activities...
                </CardDescription>
              ) : sortedActivities.length === 0 ? (
                <CardDescription className="py-5 text-sm text-slate-500">
                  No activities added yet. Start planning your trip!
                </CardDescription>
              ) : (
                <>
                  {/* Mobile Activity Cards */}
                  <CardContent className="grid grid-cols-1 gap-3 p-0 md:hidden">
                    {sortedActivities.map((item) => (
                      <Card
                        key={item.id ?? item.originalIndex}
                        className="min-w-0 rounded-lg border border-slate-200 bg-white py-0"
                      >
                        <CardContent className="p-4">
                          <CardContent className="flex min-w-0 items-start justify-between gap-3 p-0">
                            <CardContent className="min-w-0 space-y-1 p-0">
                              <CardTitle className="break-words font-semibold text-slate-800">
                                {item.activity}
                              </CardTitle>

                              <CardDescription className="flex items-center gap-2 break-words text-sm text-slate-600">
                                <MapPin size={15} className="shrink-0 text-blue-600" />
                                {item.destination}
                              </CardDescription>
                            </CardContent>

                            <Button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="shrink-0 border-0 bg-blue-600 px-3 text-white hover:bg-blue-700"
                            >
                              <Pencil size={15} />
                              Edit
                            </Button>
                          </CardContent>

                          <CardDescription className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-sm text-slate-500">
                            <CalendarDays size={16} className="text-blue-600" />
                            {format(parseISO(item.date), "dd-MM-yyyy")}
                          </CardDescription>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>

                  {/* Tablet and Desktop Table */}
                  <CardContent className="hidden min-w-0 overflow-x-auto p-0 md:block">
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
                              <CardDescription className="flex items-center gap-2 whitespace-nowrap">
                                <CalendarDays size={17} className="shrink-0 text-blue-600" />
                                {format(parseISO(item.date), "dd-MM-yyyy")}
                              </CardDescription>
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
                                onClick={() => handleEdit(item)}
                                className="border-0 bg-blue-600 text-white hover:bg-blue-700"
                              >
                                <Pencil size={15} />
                                Edit
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </CardContent>
  );
}

export default Itinerary;

