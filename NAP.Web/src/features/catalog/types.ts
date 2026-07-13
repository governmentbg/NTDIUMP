export type SubsetType =
  | "unknown"
  | "trip_updates"
  | "alerts"
  | "vehicle_positions"
  | "estimated_timetable"
  | "vehicle_monitoring"
  | "situation_exchange"
  // DATEX II publication types
  | "roadworks"
  | "incidents"
  | "disruptions"
  | "weather_conditions"
  | "meteorological"
  | "geographic_visualization"
  | "route_management"
  | "parking"
  | "energy_charging"
  | "facilities"
  | "regulations"
  | string;

export type SubsetFormat = "gtfs-static" | "gtfs-realtime" | "siri" | "netex" | "datex" | string;

/** Lightweight subset summary for display on dataset cards */
export interface SubsetSummary {
  format: SubsetFormat;
  type: SubsetType;
}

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
  region?: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Dataset entity representing a collection of transit or traffic data.
 *
 * Note: The backend API returns `name`, `description`, and `regions` as TranslatableString objects,
 * but the BFF proxy transforms them to localized strings based on user's locale.
 */
export interface Dataset {
  id: string;
  operator_id: string;
  /** Localized dataset name (transformed from TranslatableString by BFF) */
  name: string;
  /** Localized dataset description (transformed from TranslatableString by BFF) */
  description: string;
  /** Localized region names (transformed from TranslatableString[] by BFF) */
  regions: string[];
  is_active: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  operator: Operator;
}

export interface Subset {
  id: string;
  dataset_id: string;
  category: string;
  type: SubsetType;
  format: SubsetFormat;
  is_active: boolean;
  is_realtime: boolean;
  data_quality_statement?: string;
  created_at: string;
  dataset: Dataset;
}

export interface SubsetFile {
  id: string;
  file_id: string;
  subset_id: string;
  file_type: string;
  filename: string;
  bucket_name: string;
  storage_path: string;
  size_bytes: number;
  checksum: string;
  profile?: string;
  is_latest: boolean;
  created_at: string;
  updated_at: string;
}
