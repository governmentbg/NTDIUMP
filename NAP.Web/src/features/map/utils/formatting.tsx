import React from 'react';
import { PersonStanding } from 'lucide-react';
import { getVehicleMarkerConfig } from '../constants';
import { withBasePath } from '@/shared/utils';

// SVG icon paths for each transport mode (white icons inside colored circles)
const MODE_ICON_PATHS: Record<string, string> = {
  BUS: 'M4 16V6c0-2.2 3.6-4 8-4s8 1.8 8 4v10c0 1.1-.4 2.1-1 2.9V21a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H8v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-2.1c-.6-.8-1-1.8-1-2.9zm3-3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5 10h14V6H5v4z',
  TRAM: 'M5 18V8c0-1.7 1.3-3 3-3h8c1.7 0 3 1.3 3 3v10c0 .8-.3 1.6-.9 2.1l1.4 1.4a.5.5 0 01-.4.9l-2.1-.7-2 .7h-6l-2-.7-2.1.7a.5.5 0 01-.4-.9l1.4-1.4c-.6-.5-.9-1.3-.9-2.1zm3-2a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2zM6 11h12V8H6v3zM10 3V1h4v2',
  TROLLEYBUS: 'M8 1v3M16 1v3M4 16V7c0-1.7 1.3-3 3-3h10c1.7 0 3 1.3 3 3v9c0 1.1-.4 2.1-1 2.9V21a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H8v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-2.1c-.6-.8-1-1.8-1-2.9zm3-3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5 11h14V7H5v4z',
  FERRY: 'M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0M4 17l1.3-4.7c.2-.7.8-1.3 1.5-1.3H8V8a2 2 0 012-2h4a2 2 0 012 2v3h1.2c.7 0 1.3.6 1.5 1.3L20 17M12 6V3',
  AIRPLANE: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z',
  WALK: 'M12 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10.5 8a2.5 2.5 0 0 0-2.45 2.01L7.35 14H10v8h4v-8h2.65l-.7-3.99A2.5 2.5 0 0 0 13.5 8h-3Z',
  RAIL: 'M8 3.5A1.5 1.5 0 0 1 9.5 2h5A1.5 1.5 0 0 1 16 3.5V4h.5A1.5 1.5 0 0 1 18 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 15.5v-10A1.5 1.5 0 0 1 7.5 4H8V3.5ZM10 5H9v1h6V5h-5Zm-2 3v4h8V8H8Zm1 6a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM6 19l2 3M18 19l-2 3',
  SUBWAY: 'M8 3.5A1.5 1.5 0 0 1 9.5 2h5A1.5 1.5 0 0 1 16 3.5V4h.5A1.5 1.5 0 0 1 18 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 15.5v-10A1.5 1.5 0 0 1 7.5 4H8V3.5ZM10 5H9v1h6V5h-5Zm-2 3v4h8V8H8Zm1 6a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM6 19l2 3M18 19l-2 3',
  BICYCLE: 'M5.5 17.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M18.5 17.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h3',
};

export function getModeIcon(mode: string, size: number = 44): React.ReactElement {
  // SUBWAY uses the pre-made circular SVG image
  if (mode === 'SUBWAY') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={withBasePath('/esri/custom/subway.svg')}
        alt="Subway"
        width={size}
        height={size}
        className="shrink-0"
      />
    );
  }

  // WALK uses Lucide PersonStanding icon with white circle and gray icon/outline
  if (mode === 'WALK') {
    const iconSize = size * 0.6;
    return (
      <div
        className="shrink-0 relative flex items-center justify-center rounded-full"
        style={{
          width: size,
          height: size,
          backgroundColor: '#FFFFFF',
          border: '2px solid #808080',
        }}
      >
        <PersonStanding
          size={iconSize}
          color="#808080"
          strokeWidth={2}
        />
      </div>
    );
  }

  const config = getVehicleMarkerConfig(mode);
  const iconPath = MODE_ICON_PATHS[mode] || MODE_ICON_PATHS.BUS;
  const isBicycle = mode === 'BICYCLE';

  // Scale icon to fit inside circle (icon viewBox is 24x24)
  const iconScale = (size * 0.55) / 24;
  const iconOffset = (size - (24 * iconScale)) / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
    >
      {/* Background circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={size / 2 - 1}
        fill={config.circleColor}
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
      {/* Icon */}
      <g transform={`translate(${iconOffset}, ${iconOffset}) scale(${iconScale})`}>
        <path
          d={iconPath}
          fill={isBicycle ? 'none' : '#FFFFFF'}
          stroke="#FFFFFF"
          strokeWidth={isBicycle ? 1.5 : 0.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function formatDuration(durationSeconds: number, t: (key: string) => string): string {
  const minutes = Math.round(durationSeconds / 60);
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} ${t('hours')}`;
    }
    return `${hours} ${t('hours')} ${remainingMinutes} ${t('minutes')}`;
  }
  return `${minutes} ${t('minutes')}`;
}

export function formatDistance(meters: number, t: (key: string) => string): string {
  if (meters < 1000) {
    return `${Math.round(meters)} ${t('meters')}`;
  }
  return `${(meters / 1000).toFixed(1)} ${t('kilometers')}`;
}

export function translatePlaceName(name: string | null, t: (key: string) => string): string {
  if (!name) return '';
  if (name === 'Origin') return t('origin');
  if (name === 'Destination') return t('destination');
  return name;
}

export function getModePrefix(mode: string): string {
  switch (mode) {
    case "BUS": return "A";
    case "TRAM": return "TM";
    case "SUBWAY": return "M";
    case "TROLLEYBUS": return "TB";
    default: return "";
  }
}
