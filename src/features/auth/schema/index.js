
import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),

  password: yup
    .string()
    .required("Password is required"),
});

export const signupSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .required("Full name is required"),

  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),

  phoneNumber: yup
    .string()
    .matches(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number")
    .required("Phone number is required"),

  dateOfBirth: yup
    .string()
    .required("Date of birth is required")
    .matches(
      /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/,
      "Enter date in DD/MM/YYYY format"
    )
    .test("valid-date", "Please enter a valid date", (value) => {
      if (!value || !/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
        return true;
      }

      const [day, month, year] = value.split("/").map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));

      return (
        date.getUTCDate() === day &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCFullYear() === year &&
        date <= new Date()
      );
    }),

  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[a-z]/, "Password must contain a lowercase letter")
    .matches(/[A-Z]/, "Password must contain an uppercase letter")
    .matches(/[0-9]/, "Password must contain a number")
    .matches(/[^A-Za-z0-9]/, "Password must contain a special character")
    .required("Password is required"),

  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});
