
import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function AddTrip() {
  const [startDate, setStartDate] = useState();
  const [endDate, setEndDate] = useState();

  return (
    <div className="w-full border rounded-lg p-6 bg-white">
      <h2 className="text-xl font-semibold mb-5">
        Add New Trip
      </h2>

      <form className="grid grid-cols-2 gap-5">
        <div>
          <Label>Trip Name</Label>
          <Input type="text" placeholder="Enter trip name" />
        </div>

        <div>
          <Label>Destination</Label>
          <Input type="text" placeholder="Enter destination" />
        </div>

        <div className="space-y-2">
          <Label>Start Date</Label>

          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                />
              }
            >
              <CalendarIcon />
              {startDate
                ? format(startDate, "PPP")
                : "Select start date"}
            </PopoverTrigger>

            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={setStartDate}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label>End Date</Label>

          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                />
              }
            >
              <CalendarIcon />
              {endDate
                ? format(endDate, "PPP")
                : "Select end date"}
            </PopoverTrigger>

            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={setEndDate}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label>Budget</Label>
          <Input type="number" placeholder="Enter budget" />
        </div>

        <div className="flex items-end">
          <Button type="button" className="w-full">
            Add Trip
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddTrip;
