import * as Yup from "yup";

const expenseSchema = Yup.object({
  expense_name: Yup.string()
    .trim()
    .required("Expense name is required")
    .max(100, "Expense name cannot exceed 100 characters"),

  amount: Yup.number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .typeError("Amount must be a valid number")
    .required("Amount is required")
    .positive("Amount must be greater than zero"),

  category: Yup.string()
    .required("Category is required")
    .oneOf(
      [
        "Accommodation",
        "Food",
        "Transport",
        "Activities",
        "Shopping",
        "Others",
      ],
      "Please select a valid category"
    ),

  date: Yup.string()
    .required("Date is required"),

  description: Yup.string()
    .trim()
    .max(500, "Description cannot exceed 500 characters"),
});

export default expenseSchema;
