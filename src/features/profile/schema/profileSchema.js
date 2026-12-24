
import * as yup from "yup";

export const profileSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .required("Full name is required.")
    .min(3, "Full name must be at least 3 characters.")
    .max(50, "Full name cannot exceed 50 characters."),

  email: yup
    .string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email address is required."),

  phoneNumber: yup
    .string()
    .required("Phone number is required.")
    .matches(
      /^[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number."
    ),

  dateOfBirth: yup
    .string()
    .required("Date of birth is required.")
    .test(
      "valid-date",
      "Enter a valid date of birth.",
      (value) => {
        if (!value) return false;

        const match = value.match(
          /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/
        );

        if (!match) return false;

        const [, day, month, year] = match;
        const date = new Date(
          Number(year),
          Number(month) - 1,
          Number(day)
        );

        return (
          date.getDate() === Number(day) &&
          date.getMonth() === Number(month) - 1 &&
          date.getFullYear() === Number(year)
        );
      }
    )
    .test(
      "not-future",
      "Date of birth cannot be in the future.",
      (value) => {
        if (!value) return false;

        const [day, month, year] = value.split("/").map(Number);
        const date = new Date(year, month - 1, day);
        const today = new Date();

        today.setHours(23, 59, 59, 999);

        return date <= today;
      }
    ),
});
