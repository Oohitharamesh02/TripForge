
import * as Yup from "yup";

const tripSchema = Yup.object({
  name: Yup.string().trim().required("Trip name is required"),

  destination: Yup.string()
    .trim()
    .required("Destination is required"),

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
    .min(
      Yup.ref("startDate"),
      "End date must be after or equal to start date"
    ),
});

export default tripSchema;
