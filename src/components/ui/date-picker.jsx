import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function DatePicker({ value, onChange, min, max }) {
  const selectedDate = value ? new Date(`${value}T00:00:00`) : undefined;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full justify-start text-left text-sm font-semibold"
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            {selectedDate ? format(selectedDate, "dd-MM-yyyy") : "Select date"}
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0" side="bottom" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(selected) => {
            if (selected) {
              onChange(format(selected, "yyyy-MM-dd"));
            }
          }}
          disabled={(day) => {
            const selected = format(day, "yyyy-MM-dd");
            return (min && selected < min) || (max && selected > max);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export default DatePicker;