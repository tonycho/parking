/**
 * Classic Tailwind v3 green/orange (hex). C3 theme maps `green-*` / `orange-*`
 * utilities to darker tokens; use these for parking spot fills so the map
 * matches the original bright look.
 */
export const parkingSpotMapGreenClass =
  'bg-[#22c55e] border-[#16a34a]';
export const parkingSpotMapOrangeClass =
  'bg-[#fb923c] border-[#f97316]';

/** Occupied spot (red) and selected / highlighted spot (blue) — map status colors. */
export const parkingSpotMapOccupiedClass = 'bg-red-500 border-red-600';
export const parkingSpotMapSelectedClass = 'bg-blue-500 border-blue-600';
export const parkingSpotMapHighlightClass = 'bg-blue-400 border-blue-500';

/** Spot picker chips (light background + border) */
export const parkingSpotPickerGreenClass =
  'border-[#16a34a] bg-[#dcfce7] hover:bg-[#bbf7d0]';
export const parkingSpotPickerOrangeClass =
  'border-[#f97316] bg-[#ffedd5] hover:bg-[#fed7aa]';
