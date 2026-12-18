
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";

import api from "@/lib/api";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";

function Trips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await api.get("/trips");
        setTrips(response.data);
      } catch (error) {
        console.error("Error fetching trips:", error);

        setApiError(
          error.response?.status === 401
            ? "Session expired. Please login again."
            : "Unable to load trips. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";
    return format(parseISO(date), "dd-MM-yyyy");
  };

  return (
    <Card className="min-w-0 gap-6 border-0 bg-transparent p-3 shadow-none sm:p-6">
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-0">
        <CardContent className="min-w-0 space-y-1 p-0">
          <CardTitle className="text-2xl font-bold text-slate-800">
            My Trips
          </CardTitle>

          <CardDescription className="text-sm text-slate-500">
            Manage all your trips in one place
          </CardDescription>
        </CardContent>

        <Button
          onClick={() => navigate("/trips/add")}
          className="h-9 w-auto shrink-0 gap-1.5 bg-blue-600 px-3 text-xs text-white hover:bg-blue-700 sm:h-10 sm:px-4 sm:text-sm"
        >
          <Plus size={15} />
          Add Trip
        </Button>
      </CardHeader>

      {loading ? (
        <CardContent className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
          Loading trips...
        </CardContent>
      ) : apiError ? (
        <CardContent className="rounded-xl border border-red-200 bg-white p-6 text-center text-red-600">
          {apiError}
        </CardContent>
      ) : trips.length === 0 ? (
        <CardContent className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
          No trips found. Add your first trip!
        </CardContent>
      ) : (
        <Card className="min-w-0 gap-0 overflow-hidden rounded-xl border border-slate-200 bg-white py-0 shadow-sm">
          <CardContent className="overflow-x-auto p-0">
            <Table className="min-w-[760px] w-full text-left">
              <TableHeader className="bg-slate-100">
                <TableRow>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    Trip Name
                  </TableHead>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    Destination
                  </TableHead>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    Start Date
                  </TableHead>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    End Date
                  </TableHead>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    Budget
                  </TableHead>
                  <TableHead className="p-4 font-semibold text-slate-700">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {trips.map((trip) => (
                  <TableRow key={trip.id} className="hover:bg-slate-50">
                    <TableCell className="p-4 font-medium text-slate-800">
                      {trip.name}
                    </TableCell>
                    <TableCell className="p-4 text-slate-600">
                      {trip.destination}
                    </TableCell>
                    <TableCell className="p-4 text-slate-600">
                      {formatDate(trip.start_date)}
                    </TableCell>
                    <TableCell className="p-4 text-slate-600">
                      {formatDate(trip.end_date)}
                    </TableCell>
                    <TableCell className="p-4 text-slate-600">
                      ₹{Number(trip.budget).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="p-4">
                      <Button
                        onClick={() => navigate(`/trips/${trip.id}/edit`)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </Card>
  );
}

export default Trips;
