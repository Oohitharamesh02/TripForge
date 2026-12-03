
import { useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import * as Yup from "yup";

import {
  Plane,
  MapPin,
  Wallet,
  CalendarDays,
} from "lucide-react";

import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Calendar } from "../ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover";
import { Button } from "../ui/button";

// Yup validation rules
const tripSchema = Yup.object({
  name: Yup.string().trim().required("Trip name is required"),
  destination: Yup.string().trim().required("Destination is required"),
  budget: Yup.number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .typeError("Budget must be a number")
    .positive("Budget must be greater than zero")
    .required("Budget is required"),
  startDate: Yup.date().required("Start date is required"),
  endDate: Yup.date()
    .required("End date is required")
    .min(Yup.ref("startDate"), "End date must be after or equal to start date"),
});

function AddTrip({ onTripAdded }) {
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

      await axios.post(
        "http://127.0.0.1:8000/trips",
        tripData
      );

      setMessage("Trip added successfully!");

      setFormData({
        name: "",
        destination: "",
        budget: "",
        startDate: undefined,
        endDate: undefined,
      });

      if (onTripAdded) {
        onTripAdded();
      }
    } catch (error) {
      if (error.name === "ValidationError") {
        const validationErrors = {};

        error.inner.forEach((item) => {
          validationErrors[item.path] = item.message;
        });

        setErrors(validationErrors);
      } else {
        console.log("Error details:", error);
        console.log("Response data:", error.response?.data);
        console.log("Status code:", error.response?.status);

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

  return (
    <div className="w-3/4 min-w-[75%] border border-slate-200 rounded-xl p-7 bg-white shadow-sm">
      <h2 className="text-2xl font-bold text-slate-800 mb-7">
        Add New Trip
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Trip Name */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold text-slate-700">
              <Plane size={19} className="text-blue-600" />
              Trip Name
            </Label>

            <Input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter trip name"
              className="h-11 text-base"
            />

            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Destination */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold text-slate-700">
              <MapPin size={19} className="text-blue-600" />
              Destination
            </Label>

            <Input
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              placeholder="Enter destination"
              className="h-11 text-base"
            />

            {errors.destination && (
              <p className="text-sm text-red-500">{errors.destination}</p>
            )}
          </div>

          {/* Budget */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold text-slate-700">
              <Wallet size={19} className="text-blue-600" />
              Budget
            </Label>

            <Input
              name="budget"
              type="number"
              value={formData.budget}
              onChange={handleChange}
              placeholder="Enter budget"
              className="h-11 text-base"
            />

            {errors.budget && (
              <p className="text-sm text-red-500">{errors.budget}</p>
            )}
          </div>

          {/* Start Date */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold text-slate-700">
              <CalendarDays size={19} className="text-blue-600" />
              Start Date
            </Label>

            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 justify-between text-base font-normal"
                  >
                    {formData.startDate
                      ? format(formData.startDate, "PPP")
                      : "Select start date"}
                    <CalendarDays size={18} className="text-blue-600" />
                  </Button>
                }
              />

              <PopoverContent
                align="start"
                side="bottom"
                sideOffset={5}
                className="w-auto p-1"
              >
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={formData.startDate}
                  onSelect={(date) =>
                    setFormData({ ...formData, startDate: date })
                  }
                  className="p-2 [--cell-size:--spacing(9)]"
                />
              </PopoverContent>
            </Popover>

            {errors.startDate && (
              <p className="text-sm text-red-500">{errors.startDate}</p>
            )}
          </div>

          {/* End Date */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold text-slate-700">
              <CalendarDays size={19} className="text-blue-600" />
              End Date
            </Label>

            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 justify-between text-base font-normal"
                  >
                    {formData.endDate
                      ? format(formData.endDate, "PPP")
                      : "Select end date"}
                    <CalendarDays size={18} className="text-blue-600" />
                  </Button>
                }
              />

              <PopoverContent
                align="start"
                side="bottom"
                sideOffset={5}
                className="w-auto p-1"
              >
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={formData.endDate}
                  onSelect={(date) =>
                    setFormData({ ...formData, endDate: date })
                  }
                  className="p-2 [--cell-size:--spacing(9)]"
                />
              </PopoverContent>
            </Popover>

            {errors.endDate && (
              <p className="text-sm text-red-500">{errors.endDate}</p>
            )}
          </div>
        </div>

        {message && (
          <p className={`mt-5 text-sm ${
            message.includes("successfully")
              ? "text-green-600"
              : "text-red-500"
          }`}>
            {message}
          </p>
        )}

        <div className="flex justify-end mt-7">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 px-6"
          >
            {isSubmitting ? "Adding..." : "Add Trip"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddTrip;
