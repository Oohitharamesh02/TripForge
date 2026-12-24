
import { useEffect, useState } from "react";
import {
  Mail,
  User,
  Pencil,
  Save,
  X,
  Phone,
  CalendarDays,
} from "lucide-react";
import { format, parse, isValid } from "date-fns";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { profileSchema } from "../schema/profileSchema";

function Profile() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
  });

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setFetching(true);

        const response = await api.get("/auth/me");
        const data = response.data.user || response.data;

        const profileData = {
          fullName: data.full_name || data.fullName || "",
          email: data.email || "",
          phoneNumber: data.phone_number || data.phoneNumber || "",
          dateOfBirth: data.date_of_birth || data.dateOfBirth || "",
        };

        setProfile(profileData);
        setFormData(profileData);
        updateUser(data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load your profile. Please try again."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchProfile();
  }, []);

  const fullName =
    profile.fullName ||
    user?.fullName ||
    user?.full_name ||
    "User";

  const profileInitial =
    fullName.trim().charAt(0).toUpperCase() || "U";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setCalendarOpen(false);
    setError("");
    setSuccess("");
    setIsEditing(false);
  };

  const handleDateSelect = (date) => {
    if (!date) return;

    setFormData((previous) => ({
      ...previous,
      dateOfBirth: format(date, "dd/MM/yyyy"),
    }));

    setCalendarOpen(false);
  };

  const selectedDate = (() => {
    if (!formData.dateOfBirth) return undefined;

    const parsed = parse(
      formData.dateOfBirth,
      "dd/MM/yyyy",
      new Date()
    );

    return isValid(parsed) ? parsed : undefined;
  })();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const updatedData = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phoneNumber: formData.phoneNumber.trim(),
      dateOfBirth: formData.dateOfBirth.trim(),
    };

    try {
      await profileSchema.validate(updatedData, {
        abortEarly: true,
      });
    } catch (validationError) {
      setError(validationError.message);
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/auth/me", updatedData);
      const data = response.data.user || response.data;

      const updatedProfile = {
        fullName: data.full_name || data.fullName || updatedData.fullName,
        email: data.email || updatedData.email,
        phoneNumber:
          data.phone_number || data.phoneNumber || updatedData.phoneNumber,
        dateOfBirth:
          data.date_of_birth ||
          data.dateOfBirth ||
          updatedData.dateOfBirth,
      };

      setProfile(updatedProfile);
      setFormData(updatedProfile);
      updateUser(data);

      setSuccess("Your profile has been updated successfully.");
      setIsEditing(false);
      setCalendarOpen(false);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderField = ({
    label,
    name,
    icon: Icon,
    type = "text",
    placeholder,
    value,
    inputMode,
    maxLength,
  }) => (
    <div className="min-w-0 space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Icon size={17} />
        {label}
      </label>

      {isEditing ? (
        <input
          type={type}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          inputMode={inputMode}
          maxLength={maxLength}
          required
          className="h-[46px] w-full rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      ) : (
        <div className="flex h-[46px] w-full min-w-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900">
          <span className="truncate">{value || "Not added"}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and manage your personal account information.
          </p>
        </div>

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="border-b border-slate-100 py-6">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-600 ring-4 ring-blue-50">
                {profileInitial}
              </div>

              <div className="min-w-0 space-y-1">
                <CardTitle className="text-xl font-bold text-slate-900">
                  {fullName}
                </CardTitle>

                <CardDescription className="flex items-center gap-2 break-all">
                  <Mail size={15} className="shrink-0" />
                  {profile.email || user?.email || "Email not available"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 py-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Personal Information
              </h2>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEdit}
                  disabled={fetching}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              )}
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {fetching ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Loading profile...
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {renderField({
                    label: "Full Name",
                    name: "fullName",
                    icon: User,
                    placeholder: "Enter your full name",
                    value: profile.fullName,
                  })}

                  {renderField({
                    label: "Email Address",
                    name: "email",
                    icon: Mail,
                    type: "email",
                    placeholder: "Enter your email address",
                    value: profile.email,
                  })}

                  {renderField({
                    label: "Phone Number",
                    name: "phoneNumber",
                    icon: Phone,
                    type: "tel",
                    inputMode: "numeric",
                    maxLength: 10,
                    placeholder: "Enter your 10-digit phone number",
                    value: profile.phoneNumber,
                  })}

                  <div className="min-w-0 space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <CalendarDays size={17} />
                      Date of Birth
                    </label>

                    {isEditing ? (
                      <Popover
                        open={calendarOpen}
                        onOpenChange={setCalendarOpen}
                      >
                        <PopoverTrigger
                          render={
                            <button
                              type="button"
                              className="flex h-[46px] w-full items-center gap-3 rounded-lg border border-slate-300 bg-white px-4 text-left text-sm text-slate-900 outline-none transition hover:bg-slate-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                              <CalendarDays
                                size={17}
                                className="shrink-0 text-slate-500"
                              />
                              <span className="truncate">
                                {formData.dateOfBirth || "Select date of birth"}
                              </span>
                            </button>
                          }
                        />

                        <PopoverContent
                          className="w-auto p-0"
                          align="start"
                        >
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            disabled={(date) => date > new Date()}
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <div className="flex h-[46px] w-full min-w-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900">
                        <span className="truncate">
                          {profile.dateOfBirth || "Not added"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                      className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Save size={16} />
                      {loading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Profile;
