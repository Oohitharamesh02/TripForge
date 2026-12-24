
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, useWatch, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, Plane, CalendarDays } from "lucide-react";
import { format, parse, isValid } from "date-fns";

import { signupSchema } from "../schema";
import PasswordStrength from "../components/PasswordStrength";
import api from "../../../lib/api";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Calendar } from "../../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      dateOfBirth: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  const passwordRegistration = register("password");

  const onSubmit = async (data) => {
    setApiError("");
    setLoading(true);

    try {
      await api.post("/auth/signup", data);

      setLoading(false);
      navigate("/login", { replace: true });
    } catch (error) {
      const detail = error.response?.data?.detail;

      setApiError(
        typeof detail === "string"
          ? detail
          : "Unable to create account. Please try again."
      );

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-blue-600">
            <Plane size={25} className="text-white" />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            TripForge
          </h1>
        </div>

        <Card className="w-full bg-white shadow-lg border-0">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-2xl font-bold text-slate-900">
              Create Account
            </CardTitle>

            <CardDescription className="text-slate-500">
              Start planning your next trip
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>

                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  className="h-11"
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="h-11"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>

                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="phoneNumber"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Enter your phone number"
                      className="h-11"
                      error={errors.phoneNumber?.message}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value || ""}
                      onChange={(event) => {
                        const numbersOnly = event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);

                        field.onChange(numbersOnly);
                      }}
                    />
                  )}
                />
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth</Label>

                <Controller
                  name="dateOfBirth"
                  control={control}
                  render={({ field }) => {
                    const parsedDate = field.value
                      ? parse(field.value, "dd/MM/yyyy", new Date())
                      : undefined;

                    const selectedDate =
                      parsedDate && isValid(parsedDate)
                        ? parsedDate
                        : undefined;

                    return (
                      <Popover
                        open={datePickerOpen}
                        onOpenChange={setDatePickerOpen}
                      >
                        <PopoverTrigger
                          render={
                            <Button
                              id="dateOfBirth"
                              type="button"
                              variant="outline"
                              className="h-11 w-full justify-start text-left font-normal"
                              aria-invalid={!!errors.dateOfBirth}
                            />
                          }
                        >
                          <CalendarDays className="mr-2 h-4 w-4" />

                          {field.value || "Select your date of birth"}
                        </PopoverTrigger>

                        <PopoverContent
                          align="start"
                          className="w-auto p-0"
                        >
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(date) => {
                              if (date) {
                                field.onChange(format(date, "dd/MM/yyyy"));
                                setDatePickerOpen(false);
                              }
                            }}
                            disabled={{ after: new Date() }}
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>
                    );
                  }}
                />

                {errors.dateOfBirth && (
                  <p className="text-sm text-red-600">
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="h-11 pr-12"
                    error={errors.password?.message}
                    {...passwordRegistration}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={(event) => {
                      passwordRegistration.onBlur(event);
                      setIsPasswordFocused(false);
                    }}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <Eye size={20} />
                    ) : (
                      <EyeOff size={20} />
                    )}
                  </Button>
                </div>

                <PasswordStrength
                  password={passwordValue}
                  isVisible={isPasswordFocused}
                />
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    className="h-11 pr-12"
                    error={errors.confirmPassword?.message}
                    {...register("confirmPassword")}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <Eye size={20} />
                    ) : (
                      <EyeOff size={20} />
                    )}
                  </Button>
                </div>
              </div>

              {apiError && (
                <p className="text-sm text-red-600">{apiError}</p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <p className="text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Login
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Signup;
