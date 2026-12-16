
import * as Yup from "yup";

const itinerarySchema = Yup.object({
  date: Yup.string()
    .required("Date is required")
    .test(
      "trip-date-range",
      "Please select a date within your trip dates",
      function (value) {
        const { startDate, endDate } = this.options.context || {};

        if (!value || !startDate || !endDate) {
          return true;
        }

        return value >= startDate && value <= endDate;
      }
    ),

  activity: Yup.string()
    .trim()
    .required("Activity is required"),

  destination: Yup.string()
    .trim()
    .required("Destination is required"),
});

export default itinerarySchema;
