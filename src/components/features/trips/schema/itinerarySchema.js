
import * as Yup from "yup";

const itinerarySchema = Yup.object({
  date: Yup.string()
    .required("Date is required"),

  activity: Yup.string()
    .trim()
    .required("Activity is required"),

  destination: Yup.string()
    .trim()
    .required("Destination is required"),
});

export default itinerarySchema;
