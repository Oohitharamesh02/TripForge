import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { format, parseISO } from "date-fns";
import {
  Plus,
  Receipt,
  Wallet,
  CalendarDays,
  Tag,
} from "lucide-react";

import api from "@/lib/api";
import expenseSchema from "../schema/expenseSchema";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DatePicker from "@/components/ui/date-picker";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const categories = [
  "Accommodation",
  "Food",
  "Transport",
  "Activities",
  "Shopping",
  "Others",
];

const defaultValues = {
  expense_name: "",
  amount: "",
  category: "",
  date: "",
  description: "",
};

function formatAmount(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function Expenses() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [expenses, setExpenses] = useState([]);

  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(expenseSchema),
    defaultValues,
  });

  const selectedDate = useWatch({
    control,
    name: "date",
  });

  const selectedCategory = useWatch({
    control,
    name: "category",
  });

  const selectedTripName =
    trips.find((trip) => String(trip.id) === selectedTrip)?.name || "";

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  // Fetch existing trips
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoadingTrips(true);

        const response = await api.get("/trips");
        const tripList = response.data || [];

        setTrips(tripList);

        if (tripList.length > 0) {
          setSelectedTrip(String(tripList[0].id));
        }
      } catch (error) {
        setApiError(
          error.response?.data?.detail || "Unable to load trips."
        );
      } finally {
        setLoadingTrips(false);
      }
    };

    fetchTrips();
  }, []);

  // Fetch expenses whenever selected trip changes
  useEffect(() => {
    if (!selectedTrip) {
      setExpenses([]);
      return;
    }

    const fetchExpenses = async () => {
      try {
        setLoadingExpenses(true);
        setApiError("");
        setSuccessMessage("");

        const response = await api.get(`/expenses/${selectedTrip}`);
        setExpenses(response.data || []);
      } catch (error) {
        setExpenses([]);
        setApiError(
          error.response?.data?.detail || "Unable to load expenses."
        );
      } finally {
        setLoadingExpenses(false);
      }
    };

    fetchExpenses();
  }, [selectedTrip]);

  // Add a new expense
  const handleAddExpense = async (values) => {
    if (!selectedTrip) {
      setApiError("Please select a trip first.");
      return;
    }

    try {
      setSubmitting(true);
      setApiError("");
      setSuccessMessage("");

      await api.post("/expenses", {
        trip_id: Number(selectedTrip),
        expense_name: values.expense_name.trim(),
        amount: Number(values.amount),
        category: values.category,
        date: values.date,
        description: values.description?.trim() || null,
      });

      const response = await api.get(`/expenses/${selectedTrip}`);
      setExpenses(response.data || []);

      reset(defaultValues);
      setSuccessMessage("Expense added successfully!");
    } catch (error) {
      setApiError(
        error.response?.data?.detail ||
          "Unable to add expense. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Handle trip selection
  const handleTripChange = (value) => {
    setSelectedTrip(value);
    setExpenses([]);
    setApiError("");
    setSuccessMessage("");
    reset(defaultValues);
  };

  return (
    <div className="min-w-0 space-y-6 p-3 sm:p-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Expenses
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track and manage your trip expenses in one place.
        </p>
      </div>

      {/* Trip Selection */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="pt-5">
          <div className="max-w-xl space-y-2">
            <Label>Select Trip</Label>

            <Select
              value={selectedTrip}
              onValueChange={handleTripChange}
              disabled={loadingTrips || trips.length === 0}
            >
              <SelectTrigger className="h-12 w-full">
                <SelectValue
                  placeholder={
                    loadingTrips ? "Loading trips..." : "Select a trip"
                  }
                >
                  {selectedTripName}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {trips.map((trip) => (
                  <SelectItem
                    key={trip.id}
                    value={String(trip.id)}
                  >
                    {trip.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {!loadingTrips && trips.length === 0 && (
              <p className="text-sm text-amber-600">
                No trips available. Please create a trip first.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Divider */}
      <div className="border-t border-slate-200" />

      {/* Add Expense Form */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5 text-blue-600" />
            Add Expense
          </CardTitle>
          <CardDescription>
            Enter the details of your trip expense.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit(handleAddExpense)}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {/* Expense Name */}
              <div className="space-y-2">
                <Label htmlFor="expense_name">
                  Expense Name
                </Label>

                <Input
                  id="expense_name"
                  placeholder="e.g. Hotel booking"
                  className="h-11"
                  error={errors.expense_name?.message}
                  {...register("expense_name")}
                />
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">
                  Amount (?)
                </Label>

                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Enter amount"
                  className="h-11"
                  error={errors.amount?.message}
                  {...register("amount")}
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Category</Label>

                <Select
                  value={selectedCategory || ""}
                  onValueChange={(value) => {
                    setValue("category", value, {
                      shouldValidate: true,
                    });
                  }}
                >
                  <SelectTrigger
                    className="h-11 w-full"
                    aria-invalid={!!errors.category}
                  >
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>

                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem
                        key={category}
                        value={category}
                      >
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.category && (
                  <p className="text-sm text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Date
                </Label>

                <DatePicker
                  value={selectedDate}
                  onChange={(value) => {
                    setValue("date", value, {
                      shouldValidate: true,
                    });
                  }}
                />

                {errors.date && (
                  <p className="text-sm text-destructive">
                    {errors.date.message}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Description
              </Label>

              <Textarea
                id="description"
                placeholder="Add any additional details about this expense..."
                rows={4}
                aria-invalid={!!errors.description}
                {...register("description")}
              />

              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Error Message */}
            {apiError && (
              <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {apiError}
              </p>
            )}

            {/* Success Message */}
            {successMessage && (
              <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                {successMessage}
              </p>
            )}

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!selectedTrip || submitting}
                className="w-full sm:w-auto"
              >
                <Plus className="mr-2 h-4 w-4" />
                {submitting ? "Adding Expense..." : "Add Expense"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Divider */}
      <div className="border-t border-slate-200" />

      {/* Total Expenses */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="flex items-center justify-between gap-4 pt-5">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Expenses
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatAmount(totalExpenses)}
            </p>
          </div>

          <div className="rounded-full bg-blue-50 p-3">
            <Wallet className="h-6 w-6 text-blue-600" />
          </div>
        </CardContent>
      </Card>

      {/* Expense History */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">
              Expense History
            </CardTitle>
          </div>

          <CardDescription>
            All expenses recorded for the selected trip.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {loadingExpenses ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading expenses...
            </p>
          ) : expenses.length === 0 ? (
            <div className="py-10 text-center">
              <Receipt className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No expenses yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add your first expense using the form above.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Expense Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium">
                      {expense.expense_name}
                    </TableCell>

                    <TableCell>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        <Tag className="h-3 w-3" />
                        {expense.category}
                      </span>
                    </TableCell>

                    <TableCell>
                      {expense.date
                        ? format(parseISO(expense.date), "dd-MM-yyyy")
                        : "-"}
                    </TableCell>

                    <TableCell className="max-w-48 truncate">
                      {expense.description || "-"}
                    </TableCell>

                    <TableCell className="text-right font-semibold">
                      {formatAmount(expense.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Expenses;
