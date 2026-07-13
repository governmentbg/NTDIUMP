import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ["en", "bg"],

  // Used when no locale matches - Bulgarian is the default
  defaultLocale: "bg",

  // Disable automatic locale detection from browser headers
  // This ensures users always land on Bulgarian initially
  localeDetection: false,
});
