"use client";

import * as React from "react";
import { CalendarDays, Clock } from "lucide-react";
import { format } from "date-fns";
import { bg } from "date-fns/locale/bg";
import { enUS } from "date-fns/locale/en-US";
import { useTranslations } from "next-intl";

import {
  Button,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components";
import { cn } from "@/shared/lib/utils";
import { useRoutingContext } from "@/features/map/contexts/RoutingContext";

function getCurrentTimeWithBuffer() {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 5);
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

function TimePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (time: string) => void;
}) {
  const [hour, minute] = value.split(':');
  const hourRef = React.useRef<HTMLDivElement>(null);
  const minuteRef = React.useRef<HTMLDivElement>(null);

  // Scroll selected hour/minute into view on mount
  React.useEffect(() => {
    const hourEl = hourRef.current?.querySelector('[data-selected="true"]');
    const minuteEl = minuteRef.current?.querySelector('[data-selected="true"]');
    hourEl?.scrollIntoView({ block: 'center' });
    minuteEl?.scrollIntoView({ block: 'center' });
  }, []);

  const handleHourSelect = (h: string) => {
    onChange(`${h}:${minute || '00'}`);
  };

  const handleMinuteSelect = (m: string) => {
    onChange(`${hour || '00'}:${m}`);
  };

  return (
    <div className="flex divide-x h-56">
      <div ref={hourRef} className="overflow-y-auto w-16 py-1 sidebar-scroll">
        {HOURS.map((h) => (
          <button
            key={h}
            type="button"
            data-selected={h === hour}
            onClick={() => handleHourSelect(h)}
            className={cn(
              "w-full py-1.5 text-sm text-center transition-colors",
              h === hour
                ? "bg-primary text-primary-foreground font-semibold"
                : "hover:bg-accent"
            )}
          >
            {h}
          </button>
        ))}
      </div>
      <div ref={minuteRef} className="overflow-y-auto w-16 py-1 sidebar-scroll">
        {MINUTES.map((m) => (
          <button
            key={m}
            type="button"
            data-selected={m === minute}
            onClick={() => handleMinuteSelect(m)}
            className={cn(
              "w-full py-1.5 text-sm text-center transition-colors",
              m === minute
                ? "bg-primary text-primary-foreground font-semibold"
                : "hover:bg-accent"
            )}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DateTimeSelector() {
  const t = useTranslations("map.routing");
  const {
    timeMode,
    selectedDate,
    selectedTime,
    locale,
    setTimeMode,
    setSelectedDate,
    setSelectedTime,
  } = useRoutingContext();

  const dateLocale = locale === 'bg' ? bg : enUS;
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const [isTimeOpen, setIsTimeOpen] = React.useState(false);

  const isScheduled = timeMode !== 'now';

  const handleModeSelect = (mode: 'now' | 'depart' | 'arrive') => {
    if (mode === 'now') {
      setTimeMode('now');
      setSelectedDate(undefined);
      setSelectedTime(getCurrentTimeWithBuffer());
    } else {
      setTimeMode(mode);
      if (!selectedDate) {
        setSelectedDate(new Date());
      }
      if (!selectedTime || timeMode === 'now') {
        setSelectedTime(getCurrentTimeWithBuffer());
      }
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };

  const options: { value: 'now' | 'depart' | 'arrive'; label: string }[] = [
    { value: 'now', label: t('leaveNow') },
    { value: 'depart', label: t('departAt') },
    { value: 'arrive', label: t('arriveBy') },
  ];

  return (
    <div className="space-y-3">
      {/* Radio-style mode selectors */}
      <div className="flex gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => handleModeSelect(option.value)}
            className={cn(
              "flex-1 flex items-center justify-center px-2 py-2 rounded-lg border-2 transition-all text-xs font-medium",
              timeMode === option.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-muted hover:border-muted-foreground/30 text-muted-foreground"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Inline date and time selectors */}
      {isScheduled && (
        <div className="flex gap-2">
          {/* Date Picker */}
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "flex-1 justify-start text-left font-normal h-9 text-sm",
                  !selectedDate && "text-muted-foreground"
                )}
              >
                <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                {selectedDate
                  ? format(selectedDate, 'd MMM yyyy', { locale: dateLocale })
                  : t('pickDate')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[1100]" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                locale={dateLocale}
                className="rounded-md border"
              />
            </PopoverContent>
          </Popover>

          {/* Time Picker */}
          <Popover open={isTimeOpen} onOpenChange={setIsTimeOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="justify-start text-left font-normal h-9 text-sm w-28"
              >
                <Clock className="mr-2 h-4 w-4 shrink-0" />
                {selectedTime || '00:00'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[1100]" align="end">
              <TimePicker
                value={selectedTime}
                onChange={setSelectedTime}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}
