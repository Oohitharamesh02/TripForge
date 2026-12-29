
import { useEffect, useRef, useState } from "react";
import * as yup from "yup";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  MapPin,
  Search,
  Save,
  Loader2,
  MapPinned,
} from "lucide-react";

const DEFAULT_CENTER = [20.5937, 78.9629];

// Yup validation schema
const destinationSchema = yup.object({
  destination: yup
    .string()
    .trim()
    .required("Destination is required"),
});

function Destinations() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const [savedDestinations, setSavedDestinations] = useState([]);

  const [loadingTrips, setLoadingTrips] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [destinationError, setDestinationError] = useState("");

  const searchTimerRef = useRef(null);
  const searchControllerRef = useRef(null);

  // Fetch trips when the component loads.
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await api.get("/trips");
        setTrips(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load trips."
        );
      } finally {
        setLoadingTrips(false);
      }
    };

    fetchTrips();

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }

      searchControllerRef.current?.abort();
    };
  }, []);

  // Fetch destinations when the user selects a trip.
  const handleTripChange = async (event) => {
    const tripId = event.target.value;

    setSelectedTrip(tripId);
    setSearchText("");
    setSuggestions([]);
    setSelectedPlace(null);
    setSavedDestinations([]);
    setError("");
    setSuccess("");
    setDestinationError("");

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchControllerRef.current?.abort();
    setSearching(false);

    if (!tripId) {
      return;
    }

    try {
      const response = await api.get(
        `/destinations/${tripId}`
      );

      setSavedDestinations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load saved destinations."
      );
    }
  };

  // Search places with a 500ms debounce.
  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchText(value);
    setSelectedPlace(null);
    setSuggestions([]);
    setDestinationError("");
    setSuccess("");

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    // Cancel the previous autocomplete request.
    searchControllerRef.current?.abort();

    if (value.trim().length < 3) {
      setSearching(false);
      return;
    }

    searchTimerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      searchControllerRef.current = controller;

      try {
        setSearching(true);
        setError("");

        const response = await api.get("/places/autocomplete", {
          params: {
            q: value.trim(),
          },
          signal: controller.signal,
        });

        setSuggestions(response.data.results || []);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setSuggestions([]);

          setError(
            err.response?.data?.detail ||
              "Unable to search places. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 500);
  };

  // Select a place from autocomplete suggestions.
  const handlePlaceSelect = (place) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchControllerRef.current?.abort();

    setSearching(false);
    setSelectedPlace(place);
    setSearchText(place.name);
    setSuggestions([]);
    setDestinationError("");
    setError("");
    setSuccess("");
  };

  // Save destination with Yup validation.
  const handleSaveDestination = async () => {
    setDestinationError("");
    setError("");
    setSuccess("");

    try {
      await destinationSchema.validate({
        destination: selectedPlace?.name || "",
      });
    } catch (validationError) {
      setDestinationError(validationError.message);
      return;
    }

    if (!selectedTrip) {
      setError("Please select a trip first.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        trip_id: Number(selectedTrip),
        name: selectedPlace.name,
        address: selectedPlace.address,
        latitude: Number(selectedPlace.latitude),
        longitude: Number(selectedPlace.longitude),
      };

      const response = await api.post("/destinations", payload);

      setSavedDestinations((previous) => [
        ...previous,
        response.data,
      ]);

      setSelectedPlace(null);
      setSearchText("");
      setSuggestions([]);
      setDestinationError("");

      setSuccess("Destination saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to save destination."
      );
    } finally {
      setSaving(false);
    }
  };

  // Calculate map center from the selected or saved destination.
  const mapCenter = selectedPlace
    ? [
        Number(selectedPlace.latitude),
        Number(selectedPlace.longitude),
      ]
    : savedDestinations.length > 0
      ? [
          Number(savedDestinations[0].latitude),
          Number(savedDestinations[0].longitude),
        ]
      : DEFAULT_CENTER;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Destinations
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, explore and save destinations for your trips.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Destination search */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Add Destination
            </CardTitle>
            <CardDescription>
              Select a trip and search for places to visit.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="trip-select">Select Trip</Label>

              <select
                id="trip-select"
                value={selectedTrip}
                onChange={handleTripChange}
                disabled={loadingTrips || trips.length === 0}
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">
                  {loadingTrips
                    ? "Loading trips..."
                    : "Choose your trip"}
                </option>

                {trips.map((trip) => (
                  <option key={trip.id} value={String(trip.id)}>
                    {trip.name}
                  </option>
                ))}
              </select>

              {!loadingTrips && trips.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No trips found. Create a trip first.
                </p>
              )}
            </div>

            <div className="relative space-y-2">
              <Label>Search Destination</Label>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  className="h-11 pl-10 pr-10"
                  placeholder="Search city, place or landmark..."
                  value={searchText}
                  disabled={!selectedTrip}
                  onChange={handleSearchChange}
                />

                {searching && (
                  <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
              </div>

              {/* Yup validation message */}
              {destinationError && (
                <p className="text-sm text-destructive">
                  {destinationError}
                </p>
              )}

              {suggestions.length > 0 && (
                <div className="absolute z-[1000] mt-1 max-h-64 w-full overflow-y-auto rounded-lg border bg-background shadow-lg">
                  {suggestions.map((place, index) => (
                    <button
                      key={`${place.latitude}-${place.longitude}-${index}`}
                      type="button"
                      onClick={() => handlePlaceSelect(place)}
                      className="flex w-full items-start gap-3 border-b p-3 text-left last:border-b-0 hover:bg-muted"
                    >
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />

                      <span className="min-w-0">
                        <span className="block text-sm font-medium">
                          {place.name}
                        </span>

                        <span className="mt-1 block text-xs text-muted-foreground">
                          {place.address}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchText.trim().length > 0 &&
                searchText.trim().length < 3 && (
                  <p className="text-xs text-muted-foreground">
                    Enter at least 3 characters.
                  </p>
                )}
            </div>

            {selectedPlace && (
              <div className="rounded-lg border bg-muted/40 p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />

                  <div className="min-w-0">
                    <p className="font-semibold">
                      {selectedPlace.name}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedPlace.address}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-green-600">
                {success}
              </p>
            )}

            {/* Save Destination button */}
            <div className="flex justify-end">
              <Button
                className="bg-blue-600 text-white hover:bg-blue-700"
                onClick={handleSaveDestination}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Destination
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Map */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPinned className="h-5 w-5" />
              Destination Map
            </CardTitle>
            <CardDescription>
              Explore your selected and saved destinations.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="h-[400px] w-full overflow-hidden rounded-lg border">
              <MapContainer
                key={`${mapCenter[0]}-${mapCenter[1]}`}
                center={mapCenter}
                zoom={selectedPlace || savedDestinations.length > 0 ? 12 : 5}
                scrollWheelZoom
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {savedDestinations.map((destination) => (
                  <Marker
                    key={destination.id}
                    position={[
                      Number(destination.latitude),
                      Number(destination.longitude),
                    ]}
                  >
                    <Popup>
                      <strong>{destination.name}</strong>
                      <br />
                      {destination.address}
                    </Popup>
                  </Marker>
                ))}

                {selectedPlace && (
                  <Marker
                    position={[
                      Number(selectedPlace.latitude),
                      Number(selectedPlace.longitude),
                    ]}
                  >
                    <Popup>
                      <strong>{selectedPlace.name}</strong>
                      <br />
                      {selectedPlace.address}
                    </Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Saved destinations */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Destinations</CardTitle>
          <CardDescription>
            Destinations added to your selected trip.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!selectedTrip ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Select a trip to view its destinations.
            </p>
          ) : savedDestinations.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No destinations saved for this trip yet.
            </p>
          ) : (
            <div className="space-y-3">
              {savedDestinations.map((destination) => (
                <div
                  key={destination.id}
                  className="flex items-start gap-3 rounded-lg border p-3"
                >
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />

                  <div className="min-w-0">
                    <p className="font-medium">
                      {destination.name}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      {destination.address}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Destinations;
