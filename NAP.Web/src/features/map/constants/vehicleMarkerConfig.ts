/**
 * Vehicle marker configuration for map display
 * Defines icons, colors, and styling for each transport mode
 */

export interface VehicleMarkerConfig {
  circleColor: string;
  iconColor: string;
  iconType: 'svg-path' | 'lucide' | 'image-fill';
  iconPath?: string; // SVG path or file path
  lucideIcon?: string; // Lucide icon name
}

// Lucide icon SVG paths for inline rendering
export const LUCIDE_ICONS = {
  // person-standing icon path
  'person-standing': 'M12 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10.5 8a2.5 2.5 0 0 0-2.45 2.01L7.35 14H10v8h4v-8h2.65l-.7-3.99A2.5 2.5 0 0 0 13.5 8h-3Z',
  // train-front icon path
  'train-front': 'M8 3.5A1.5 1.5 0 0 1 9.5 2h5A1.5 1.5 0 0 1 16 3.5V4h.5A1.5 1.5 0 0 1 18 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 15.5v-10A1.5 1.5 0 0 1 7.5 4H8V3.5ZM10 5H9v1h6V5h-5Zm-2 3v4h8V8H8Zm1 6a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM6 19l2 3M18 19l-2 3',
};

// Vehicle mode marker configurations
export const VEHICLE_MARKER_CONFIG: Record<string, VehicleMarkerConfig> = {
  // Airplane - dark blue circle with white airplane icon
  AIRPLANE: {
    circleColor: '#1a237e', // dark blue
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/images/airplane.svg',
  },

  // Bus - red circle with white bus icon
  BUS: {
    circleColor: '#fa0202', // red
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/esri/custom/bus.svg',
  },

  // Walk - gray circle with white person-standing icon
  WALK: {
    circleColor: '#808080', // gray
    iconColor: '#FFFFFF',
    iconType: 'lucide',
    lucideIcon: 'person-standing',
  },

  // Tram - orange circle with white tram icon
  TRAM: {
    circleColor: '#FF8C00', // orange
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/esri/custom/tram.svg',
  },

  // Subway - white circle with default (blueish) subway icon spanning entire circle
  SUBWAY: {
    circleColor: '#FFFFFF', // white
    iconColor: 'default', // use original icon color
    iconType: 'image-fill',
    iconPath: '/esri/custom/subway.svg',
  },

  // Train - dark green circle with white train icon
  RAIL: {
    circleColor: '#1b5e20', // dark green
    iconColor: '#FFFFFF',
    iconType: 'lucide',
    lucideIcon: 'train-front',
  },

  // Ship - turquoise circle with white ship icon
  FERRY: {
    circleColor: '#40E0D0', // turquoise
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/images/ship.svg',
  },

  // Bike - green circle with white bike icon
  BICYCLE: {
    circleColor: '#00C853', // green
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/esri/custom/bike.svg',
  },

  // Trolleybus - blue circle with white trolley icon
  TROLLEYBUS: {
    circleColor: '#1E90FF', // blue
    iconColor: '#FFFFFF',
    iconType: 'svg-path',
    iconPath: '/esri/custom/trolley.svg',
  },
};

// Get marker config for a mode, with fallback
export function getVehicleMarkerConfig(mode: string): VehicleMarkerConfig {
  return VEHICLE_MARKER_CONFIG[mode] || {
    circleColor: '#808080', // gray fallback
    iconColor: '#FFFFFF',
    iconType: 'lucide',
    lucideIcon: 'person-standing',
  };
}
