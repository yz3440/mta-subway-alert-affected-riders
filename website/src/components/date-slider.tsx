import { useMemo } from "react";

import { Slider } from "@/components/ui/slider";
import { formatDate } from "@/lib/utils";
import {
  addDays,
  daysBetween,
  MAX_DATE,
  MIN_DATE,
} from "../../shared/day-summary.ts";

const LAST_DAY = daysBetween(MIN_DATE, MAX_DATE);
const MIDDLE_DATE = addDays(MIN_DATE, Math.floor(LAST_DAY / 2));

export function DateSlider({
  date,
  onDateChange,
}: {
  date: string;
  onDateChange: (date: string) => void;
}) {
  const value = useMemo(() => [daysBetween(MIN_DATE, date)], [date]);

  return (
    <div className="convex-sm fixed bottom-0 left-0 right-0 z-10 mx-2 my-2 flex flex-col rounded-lg bg-background px-4 py-2 pt-3">
      <Slider
        showTooltip
        className="my-2"
        min={0}
        max={LAST_DAY}
        value={value}
        onValueCommit={([day]) => onDateChange(addDays(MIN_DATE, day!))}
        tooltipFormatter={(day) => formatDate(addDays(MIN_DATE, day))}
      />
      <div className="flex w-full justify-between text-sm text-foreground">
        <span>{formatDate(MIN_DATE)}</span>
        <span>{formatDate(MIDDLE_DATE)}</span>
        <span>{formatDate(MAX_DATE)}</span>
      </div>
    </div>
  );
}
