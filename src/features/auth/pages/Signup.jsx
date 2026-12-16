
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, Plane, CheckCircle2 } from "lucide-react";

import { signupSchema } from "../schema/signupSchema";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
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
  const [passwordValue, setPasswordValue] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: passwordValue.length >= 8,
    },
    {
      label: "Uppercase and lowercase letters",
      valid: /[A-Z]/.test(passwordValue) && /[a-z]/.test(passwordValue),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(passwordValue),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(passwordValue),
    },
  ];

  const passedRequirements = passwordRequirements.filter(
    (item) => item.valid
  ).length;

  const strength =
    passedRequirements <= 1
      ? "Weak"
      : passedRequirements <= 3
      ? "Medium"
      : "Strong";

  const strengthColor =
    strength === "Weak"
      ? "bg-red-500"
      : strength === "Medium"
      ? "bg-yellow-500"
      : "bg-green-500";

  const onSubmit = async (data) => {
    setApiError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8001/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Account creation failed");
      }

      navigate("/login", {
        state: {
          message: "Account created successfully! Please login.",
        },
      });
    } catch (error) {
      setApiError(
        error.message || "Unable to connect to the server"
      );
    } finally {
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

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="h-11 pr-12"
                    error={errors.password?.message}
                    {...register("password", {
                      onChange: (event) =>
                        setPasswordValue(event.target.value),
                    })}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-500"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Password Strength</Label>
                  <span className="text-sm font-medium text-slate-600">
                    {passwordValue ? strength : ""}
                  </span>
                </div>

                <div className="flex gap-2">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className={`h-1.5 flex-1 rounded-full ${
                        passwordValue &&
                        (strength === "Strong" ||
                          (strength === "Medium" && item <= 2) ||
                          (strength === "Weak" && item === 1))
                          ? strengthColor
                          : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>

                <div className="space-y-1">
                  {passwordRequirements.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 text-xs text-slate-500"
                    >
                      <CheckCircle2
                        size={14}
                        className={
                          item.valid ? "text-green-600" : "text-slate-300"
                        }
                      />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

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

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-3 top-3 text-slate-500"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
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
