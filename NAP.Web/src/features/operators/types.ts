import type { Dataset } from "@/features/catalog/types";

/**
 * Operator entity representing a transit or traffic data provider.
 *
 * Note: The backend API returns `name` as a TranslatableString object,
 * but the BFF proxy transforms it to a localized string based on user's locale.
 */
export interface Operator {
  id: string;
  code: string;
  /** Localized operator name (transformed from TranslatableString by BFF) */
  name: string;
  organization_type: string;
  region: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  datasets?: Dataset[];
}
