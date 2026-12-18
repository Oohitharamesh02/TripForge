
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { format, parseISO } from "date-fns";

import {
  Plane,
  MapPin,
  Wallet,
  CalendarDays,
  Plus,
} from "lucide-react";

import tripSchema from "../schema/schema";

import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Calendar } from "../../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { Button } from "../../../components/ui/button";

const API_URL = import.meta.env.VITE_API_URL;

function AddTrip() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(Boolean(tripId));
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(tripSchema),
    defaultValues: {
      name: "",
      destination: "",
      budget: "",
      startDate: undefined,
      endDate: undefined,
    },
  });

  const startDate = useWatch({ control, name: "startDate" });
  const endDate = useWatch({ control, name: "endDate" });

  const destinationField = register("destination");

  // Fetch trip details when editing
  useEffect(() => {
    if (tripId) {
      axios
        .get(`${API_URL}/trips`)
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

  // Fill form with existing trip details
  useEffect(() => {
    if (selectedTrip) {
      reset({
        name: selectedTrip.name || "",
        destination: selectedTrip.destination || "",
        budget: String(selectedTrip.budget || ""),
        startDate: selectedTrip.start_date
          ? parseISO(selectedTrip.start_date)
          : undefined,
        endDate: selectedTrip.end_date
          ? parseISO(selectedTrip.end_date)
          : undefined,
      });
    }
  }, [selectedTrip, reset]);

  // Submit trip details
  const onSubmit = async (data) => {
    setMessage("");

    try {
      const tripData = {
        name: data.name.trim(),
        destination: data.destination.trim(),
        start_date: format(data.startDate, "yyyy-MM-dd"),
        end_date: format(data.endDate, "yyyy-MM-dd"),
        budget: Number(data.budget),
      };

      if (selectedTrip) {
        await axios.put(
          `${API_URL}/trips/${selectedTrip.id}`,
          tripData
        );

        setMessage("Trip updated successfully!");
      } else {
        await axios.post(`${API_URL}/trips`, tripData);

        setMessage("Trip added successfully!");
      }

      navigate("/trips");
    } catch (error) {
      console.log("Error details:", error);

      setMessage(
        error.response?.data?.detail
          ? JSON.stringify(error.response.data.detail)
          : error.message
      );
    }
  };

  if (loading) {
    return <p className="p-3 sm:p-6">Loading trip details...</p>;
  }

  return (
    <div className="min-w-0 p-3 sm:p-6">
      <div className="w-full min-w-0">

        {/* Heading and Button */}
        <div className="flex w-full items-center justify-between gap-2 mb-4">
          <h2 className="text-lg sm:text-2xl font-bold text-black min-w-0">
            {selectedTrip ? "Edit Trip Details" : "Add New Trip"}
          </h2>

          <Button
            type="submit"
            form="add-trip-form"
            disabled={isSubmitting}
            className="h-9 w-auto shrink-0 gap-1 px-2.5 text-xs bg-blue-600 text-white hover:bg-blue-700 sm:h-11 sm:px-6 sm:text-base"
          >
            <Plus size={15} />
            {isSubmitting
              ? "Saving..."
              : selectedTrip
                ? "Update Trip"
                : "Add Trip"}
          </Button>
        </div>

        <div className="w-full min-w-0 border border-slate-200 rounded-xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
          <form id="add-trip-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-6 lg:gap-y-8">

              {/* Trip Name */}
              <div className="space-y-3 min-w-0">
                <Label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
                  <Plane size={21} className="text-blue-600 shrink-0" />
                  Trip Name
                </Label>

                <Input
                  {...register("name")}
                  placeholder="Enter trip name"
                  className="h-12 text-sm w-full"
                  error={errors.name?.message}
                />
              </div>

              {/* Destination */}
              <div className="space-y-3 min-w-0">
                <Label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
                  <MapPin size={21} className="text-blue-600 shrink-0" />
                  Destination
                </Label>

                <Input
                  {...destinationField}
                  onChange={(event) => {
                    destinationField.onChange(event);
                  }}
                  placeholder="Enter destination"
                  className="h-12 text-sm w-full"
                  error={errors.destination?.message}
                />
              </div>

              {/* Budget */}
              <div className="space-y-3 min-w-0">
                <Label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
                  <Wallet size={21} className="text-blue-600 shrink-0" />
                  Budget
                </Label>

                <Input
                  type="number"
                  {...register("budget")}
                  placeholder="Enter budget"
                  className="h-12 text-sm w-full"
                  error={errors.budget?.message}
                />
              </div>

              {/* Start Date */}
              <div className="space-y-3 min-w-0">
                <Label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
                  <CalendarDays size={21} className="text-blue-600 shrink-0" />
                  Start Date
                </Label>

                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full min-w-0 h-12 justify-between"
                      >
                        {startDate ? (
                          <span className="text-sm font-normal text-foreground truncate">
                            {format(startDate, "PPP")}
                          </span>
                        ) : (
                          <span className="text-sm font-normal text-muted-foreground truncate">
                            Select start date
                          </span>
                        )}

                        <CalendarDays size={18} className="text-blue-600 shrink-0" />
                      </Button>
                    }
                  />

                  <PopoverContent
                    align="start"
                    side="bottom"
                    className="w-[min(320px,calc(100vw-32px))] p-2"
                  >
                    <Calendar
                      mode="single"
                      captionLayout="dropdown"
                      selected={startDate}
                      onSelect={(date) =>
                        setValue("startDate", date, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="w-full p-1 [--cell-size:--spacing(9)]"
                    />
                  </PopoverContent>
                </Popover>

                {errors.startDate && (
                  <p className="text-sm text-red-500">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              {/* End Date */}
              <div className="space-y-3 min-w-0">
                <Label className="flex items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
                  <CalendarDays size={21} className="text-blue-600 shrink-0" />
                  End Date
                </Label>

                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full min-w-0 h-12 justify-between"
                      >
                        {endDate ? (
                          <span className="text-sm font-normal text-foreground truncate">
                            {format(endDate, "PPP")}
                          </span>
                        ) : (
                          <span className="text-sm font-normal text-muted-foreground truncate">
                            Select end date
                          </span>
                        )}

                        <CalendarDays size={18} className="text-blue-600 shrink-0" />
                      </Button>
                    }
                  />

                  <PopoverContent
                    align="start"
                    side="bottom"
                    className="w-[min(320px,calc(100vw-32px))] p-2"
                  >
                    <Calendar
                      mode="single"
                      captionLayout="dropdown"
                      selected={endDate}
                      onSelect={(date) =>
                        setValue("endDate", date, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="w-full p-1 [--cell-size:--spacing(9)]"
                    />
                  </PopoverContent>
                </Popover>

                {errors.endDate && (
                  <p className="text-sm text-red-500">
                    {errors.endDate.message}
                  </p>
                )}
              </div>

            </div>

            {message && (
              <p
                className={`mt-6 text-sm break-words ${
                  message.includes("successfully")
                    ? "text-green-600"
                    : "text-red-500"
                }`}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddTrip;
