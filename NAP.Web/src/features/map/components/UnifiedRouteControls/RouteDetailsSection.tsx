"use client";

import { useTranslations, useLocale } from "next-intl";
import { Clock, Ruler, Route as RouteIcon, Calendar, X } from "lucide-react";
import { useRoutingContext, getModeIcon, formatDuration, formatDistance, translatePlaceName, getModeColorHex, getModePrefix } from "@/features/map";
import {
  Card,
  CardContent,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Button,
} from "@/shared/components";

// Sofia Metro line colors
const METRO_LINE_COLORS: Record<string, string> = {
  '1': '#e92228',
  '2': '#1c75bb',
  '3': '#41b24b',
  '4': '#fdd304',
  '5': '#9a7455',
  '6': '#673091',
};

function getMetroLineNumber(shortName: string | undefined): string {
  if (!shortName) return '';
  // Handle both "1" and "M1" formats - extract the number
  const match = shortName.match(/(\d+)/);
  return match ? match[1] : shortName;
}

function getMetroLineColor(shortName: string | undefined): string {
  const lineNumber = getMetroLineNumber(shortName);
  if (!lineNumber) return '#2b3c8f'; // default metro blue
  return METRO_LINE_COLORS[lineNumber] || '#2b3c8f';
}

export function RouteDetailsSection() {
  const t = useTranslations("map.routing");
  const locale = useLocale();
  const {
    allItineraries,
    selectedItineraryIndex,
    setSelectedItineraryIndex,
    highlightedLegIndex,
    setHighlightedLegIndex,
    clearRoute,
  } = useRoutingContext();

  if (allItineraries.length === 0) {
    return null;
  }

  const selectedItinerary = allItineraries[selectedItineraryIndex];
  const totalDuration = Math.round(selectedItinerary.duration / 60);
  const totalDistance = selectedItinerary.legs.reduce((sum, leg) => sum + leg.distance, 0);

  // Get actual trip departure and arrival times
  const tripDepartureTime = new Date(selectedItinerary.startTime);
  const tripArrivalTime = new Date(selectedItinerary.endTime);

  return (
    <div className="pt-4">
      {/* Clear Route button */}
      <Button
        onClick={clearRoute}
        variant="outline"
        className="w-full h-9 mb-4 flex items-center justify-center gap-2"
      >
        <X className="h-4 w-4" />
        {t("clearRoute")}
      </Button>

      {/* Route selector */}
      {allItineraries.length > 1 && (
        <div className="mb-4 space-y-2">
          <Label className="text-sm">
            {t("selectRoute")}
          </Label>
          <Select
            value={selectedItineraryIndex.toString()}
            onValueChange={(value) => setSelectedItineraryIndex(Number(value))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {allItineraries.map((itinerary, index) => {
                const duration = Math.round(itinerary.duration / 60);
                const uniqueModes = itinerary.legs
                  .map((leg) => leg.mode)
                  .filter((mode, idx, arr) => arr.indexOf(mode) === idx);
                const modesText = uniqueModes
                  .map((mode) => t(`modes.${mode}`))
                  .join(", ");
                return (
                  <SelectItem key={index} value={index.toString()}>
                    {t("routeOption")} {index + 1}: {duration} {t("minutes")} ({modesText})
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Trip Departure and Arrival Times */}
      <div className="mb-4 p-3 bg-white  border border-primary/20 rounded-lg">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 text-primary mt-0.5" />
            <div>
              <div className="font-medium text-primary text-xs">{t('departure')}</div>
              <div className="font-semibold">
                {tripDepartureTime.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="font-semibold text-base">
                {tripDepartureTime.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 text-primary mt-0.5" />
            <div>
              <div className="font-medium text-primary text-xs">{t('arrival')}</div>
              <div className="font-semibold">
                {tripArrivalTime.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="font-semibold text-base">
                {tripArrivalTime.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trip Summary */}
      <div className="grid grid-cols-3 gap-3 text-sm mb-4 p-4 bg-muted/50 rounded-lg">
        <div>
          <div className="text-muted-foreground text-xs flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {t("duration")}
          </div>
          <div className="font-semibold">{totalDuration} {t("minutes")}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs flex items-center gap-1">
            <Ruler className="h-3 w-3" />
            {t("distance")}
          </div>
          <div className="font-semibold">{formatDistance(totalDistance, t)}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs flex items-center gap-1">
            <RouteIcon className="h-3 w-3" />
            {t("legs")}
          </div>
          <div className="font-semibold">{selectedItinerary.legs.length}</div>
        </div>
      </div>

      {/* Route Legs */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm">{t("routeLegs")}</h4>
        {selectedItinerary.legs.map((leg, index) => (
          <Card
            key={index}
            className={`cursor-pointer transition-colors duration-200 ${
              highlightedLegIndex === index
                ? "border-primary shadow-md bg-primary/5"
                : "hover:border-muted-foreground/30 hover:shadow-sm"
            }`}
            onMouseEnter={() => setHighlightedLegIndex(index)}
            onMouseLeave={() => setHighlightedLegIndex(null)}
            onClick={() =>
              setHighlightedLegIndex(highlightedLegIndex === index ? null : index)
            }
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1">
                  {getModeIcon(leg.mode)}
                  {(leg.route?.shortName || leg.mode === 'SUBWAY') && (
                    <span
                      className="font-semibold px-1.5 py-0.5 rounded-full text-white whitespace-nowrap"
                      style={{ backgroundColor: leg.mode === 'SUBWAY' ? '#2b3c8f' : getModeColorHex(leg.mode), fontFamily: 'Arial, system-ui, -apple-system, sans-serif', fontSize: '11px' }}
                    >
                      {leg.mode === 'SUBWAY'
                        ? (locale === 'bg' ? 'МЕТРО' : 'SUBWAY')
                        : `${getModePrefix(leg.mode)}${leg.route?.shortName}`}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">
                      {t("leg")} {index + 1}
                    </span>
                    <Badge
                      style={
                        leg.route || leg.mode === "WALK" || leg.mode === "SUBWAY"
                          ? {
                              backgroundColor: leg.mode === 'SUBWAY'
                                ? getMetroLineColor(leg.route?.shortName ?? undefined)
                                : getModeColorHex(leg.mode),
                              borderColor: "transparent",
                              color: leg.mode === 'SUBWAY' && getMetroLineNumber(leg.route?.shortName ?? undefined) === '4' ? '#000000' : 'white',
                            }
                          : undefined
                      }
                    >
                      {leg.mode === 'SUBWAY'
                        ? `M${getMetroLineNumber(leg.route?.shortName ?? undefined)}`
                        : leg.route?.shortName
                          ? `${t(`modes.${leg.mode}`)} ${leg.route.shortName}`
                          : t(`modes.${leg.mode}`)}
                    </Badge>
                  </div>

                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="truncate-scroll max-w-[45%]">
                        <span>
                          {translatePlaceName(leg.from.name, t) ||
                            `${leg.from.lat.toFixed(4)}, ${leg.from.lon.toFixed(4)}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-muted-foreground">{'>>'}</span>
                      <span className="truncate-scroll max-w-[45%]">
                        <span>
                          {translatePlaceName(leg.to.name, t) ||
                            `${leg.to.lat.toFixed(4)}, ${leg.to.lon.toFixed(4)}`}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>
                        {new Date(leg.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {' - '}
                        {new Date(leg.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(leg.duration, t)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Ruler className="h-3 w-3" />
                        {formatDistance(leg.distance, t)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
