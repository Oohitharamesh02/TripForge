
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { format, parseISO } from "date-fns";

import {
  Plane,
  MapPin,
  Wallet,
  CalendarDays,
} from "lucide-react";

import tripSchema from "../schema/schema";

import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Calendar } from "../../../ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../ui/popover";
import { Button } from "../../../ui/button";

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
    watch,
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

  const startDate = watch("startDate");
  const endDate = watch("endDate");

  // Fetch trip details when editing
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
          `http://127.0.0.1:8000/trips/${selectedTrip.id}`,
          tripData
        );

        setMessage("Trip updated successfully!");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/trips",
          tripData
        );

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
    return <p className="p-6">Loading trip details...</p>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-end mb-4">
        <Button
          type="submit"
          form="add-trip-form"
          disabled={isSubmitting}
          className="bg-blue-600 text-white hover:bg-blue-700"
        >
          {isSubmitting
            ? "Saving..."
            : selectedTrip
              ? "Update Trip"
              : "Add Trip"}
        </Button>
      </div>

      <div className="w-full">
        <h2 className="text-2xl font-bold text-black mb-4">
          {selectedTrip ? "Edit Trip Details" : "Add New Trip"}
        </h2>

        <div className="w-full border border-slate-200 rounded-xl p-8 bg-white shadow-sm">
          <form id="add-trip-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-8">

              {/* Trip Name */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <Plane size={21} className="text-blue-600" />
                  Trip Name
                </Label>

                <Input
                  {...register("name")}
                  placeholder="Enter trip name"
                  className="h-12 text-sm"
                />

                {errors.name && (
                  <p className="text-sm text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Destination */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <MapPin size={21} className="text-blue-600" />
                  Destination
                </Label>

                <Input
                  {...register("destination")}
                  placeholder="Enter destination"
                  className="h-12 text-sm"
                />

                {errors.destination && (
                  <p className="text-sm text-red-500">
                    {errors.destination.message}
                  </p>
                )}
              </div>

              {/* Budget */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <Wallet size={21} className="text-blue-600" />
                  Budget
                </Label>

                <Input
                  type="number"
                  {...register("budget")}
                  placeholder="Enter budget"
                  className="h-12 text-sm"
                />

                {errors.budget && (
                  <p className="text-sm text-red-500">
                    {errors.budget.message}
                  </p>
                )}
              </div>

              {/* Start Date */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <CalendarDays size={21} className="text-blue-600" />
                  Start Date
                </Label>

                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12 justify-between"
                      >
                        {startDate ? (
                          <span className="text-sm font-normal text-foreground">
                            {format(startDate, "PPP")}
                          </span>
                        ) : (
                          <span className="text-sm font-normal text-muted-foreground">
                            Select start date
                          </span>
                        )}

                        <CalendarDays size={18} className="text-blue-600" />
                      </Button>
                    }
                  />

                  <PopoverContent
                    align="start"
                    side="bottom"
                    className="w-[320px] p-2"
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
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <CalendarDays size={21} className="text-blue-600" />
                  End Date
                </Label>

                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12 justify-between"
                      >
                        {endDate ? (
                          <span className="text-sm font-normal text-foreground">
                            {format(endDate, "PPP")}
                          </span>
                        ) : (
                          <span className="text-sm font-normal text-muted-foreground">
                            Select end date
                          </span>
                        )}

                        <CalendarDays size={18} className="text-blue-600" />
                      </Button>
                    }
                  />

                  <PopoverContent
                    align="start"
                    side="bottom"
                    className="w-[320px] p-2"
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
                className={`mt-6 text-sm ${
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
