
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { format, parseISO } from "date-fns";

import {
  Plane,
  MapPin,
  Wallet,
  CalendarDays,
} from "lucide-react";

import tripSchema from "../schema";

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

  const [formData, setFormData] = useState({
    name: "",
    destination: "",
    budget: "",
    startDate: undefined,
    endDate: undefined,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      setFormData({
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
  }, [selectedTrip]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await tripSchema.validate(formData, {
        abortEarly: false,
      });

      setErrors({});
      setIsSubmitting(true);

      const tripData = {
        name: formData.name.trim(),
        destination: formData.destination.trim(),
        start_date: format(formData.startDate, "yyyy-MM-dd"),
        end_date: format(formData.endDate, "yyyy-MM-dd"),
        budget: Number(formData.budget),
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
      if (error.name === "ValidationError") {
        const validationErrors = {};

        error.inner.forEach((item) => {
          validationErrors[item.path] = item.message;
        });

        setErrors(validationErrors);
      } else {
        console.log("Error details:", error);

        setMessage(
          error.response?.data?.detail
            ? JSON.stringify(error.response.data.detail)
            : error.message
        );
      }
    } finally {
      setIsSubmitting(false);
    }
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
          disabled={isSubmitting}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
        >
          {isSubmitting
            ? "Saving..."
            : selectedTrip
              ? "Update Trip"
              : "Add Trip"}
        </button>
      </div>

      <div className="w-full">
        <h2 className="text-2xl font-bold text-black mb-4">
          {selectedTrip ? "Edit Trip Details" : "Add New Trip"}
        </h2>

        <div className="w-full border border-slate-200 rounded-xl p-8 bg-white shadow-sm">
          <form id="add-trip-form" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-8">

              {/* Trip Name */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <Plane size={21} className="text-blue-600" />
                  Trip Name
                </Label>

                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter trip name"
                  className="h-12 text-sm"
                />

                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Destination */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <MapPin size={21} className="text-blue-600" />
                  Destination
                </Label>

                <Input
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  placeholder="Enter destination"
                  className="h-12 text-sm"
                />

                {errors.destination && (
                  <p className="text-sm text-red-500">{errors.destination}</p>
                )}
              </div>

              {/* Budget */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-lg font-semibold text-slate-700">
                  <Wallet size={21} className="text-blue-600" />
                  Budget
                </Label>

                <Input
                  name="budget"
                  type="number"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="Enter budget"
                  className="h-12 text-sm"
                />

                {errors.budget && (
                  <p className="text-sm text-red-500">{errors.budget}</p>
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
                        {formData.startDate ? (
                          <span className="text-sm font-normal text-foreground">
                            {format(formData.startDate, "PPP")}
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
                      selected={formData.startDate}
                      onSelect={(date) =>
                        setFormData({
                          ...formData,
                          startDate: date,
                        })
                      }
                      className="w-full p-1 [--cell-size:--spacing(9)]"
                    />
                  </PopoverContent>
                </Popover>

                {errors.startDate && (
                  <p className="text-sm text-red-500">{errors.startDate}</p>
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
                        {formData.endDate ? (
                          <span className="text-sm font-normal text-foreground">
                            {format(formData.endDate, "PPP")}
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
                      selected={formData.endDate}
                      onSelect={(date) =>
                        setFormData({
                          ...formData,
                          endDate: date,
                        })
                      }
                      className="w-full p-1 [--cell-size:--spacing(9)]"
                    />
                  </PopoverContent>
                </Popover>

                {errors.endDate && (
                  <p className="text-sm text-red-500">{errors.endDate}</p>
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
