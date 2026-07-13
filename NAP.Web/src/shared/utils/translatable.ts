import type { TranslatableString } from "@/shared/types";

/**
 * Extracts a localized string from a TranslatableString object based on the user's locale.
 *
 * @param translatable - The TranslatableString object or null/undefined
 * @param locale - The user's locale (e.g., "en", "bg")
 * @param fallbackLocale - The fallback locale to use if the requested locale is not available (default: "en")
 * @returns The localized string, or empty string if all options fail
 *
 * @example
 * const name = { en: "Sofia", bg: "София" };
 * getLocalizedString(name, "bg"); // Returns "София"
 * getLocalizedString(name, "fr"); // Returns "Sofia" (falls back to "en")
 * getLocalizedString(null, "en"); // Returns ""
 */
export function getLocalizedString(
  translatable: TranslatableString | null | undefined,
  locale: string,
  fallbackLocale: string = "en"
): string {
  if (!translatable) {
    return "";
  }

  // Try requested locale
  if (translatable[locale]) {
    return translatable[locale];
  }

  // Try fallback locale
  if (fallbackLocale && translatable[fallbackLocale]) {
    return translatable[fallbackLocale];
  }

  // Try English as final fallback
  if (translatable.en) {
    return translatable.en;
  }

  // Return first available language
  const firstKey = Object.keys(translatable)[0];
  return firstKey ? translatable[firstKey] : "";
}
