/**
 * TranslatableString represents a string that can be displayed in multiple languages.
 * Backend API returns objects with language codes as keys.
 *
 * Example: { "en": "Sofia", "bg": "София" }
 */
export interface TranslatableString {
  en: string;
  bg: string;
  [key: string]: string; // Allow additional language codes
}
