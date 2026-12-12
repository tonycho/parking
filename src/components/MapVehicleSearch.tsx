import React from 'react';
import { Vehicle, ParkingSpot } from '../types';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import SearchBar from './SearchBar';

type MapVehicleSearchProps = {
  value: string;
  onChange: (value: string) => void;
  vehicles: Vehicle[];
  spots: ParkingSpot[];
  onSelectVehicle: (spotId: string) => void;
  className?: string;
};

export function MapVehicleSearch({
  value,
  onChange,
  vehicles,
  spots,
  onSelectVehicle,
  className = '',
}: MapVehicleSearchProps) {
  const showResults = value.trim().length > 0 && vehicles.length > 0;
  const spotLabel = (spotId: string) => spots.find((s) => s.id === spotId)?.label;

  return (
    <div className={`relative ${className}`}>
      <SearchBar value={value} onChange={onChange} />
      {showResults ? (
        <ul
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-sm border border-weak bg-primary py-1 shadow-lg"
          role="listbox"
        >
          {vehicles.slice(0, 8).map((vehicle) => (
            <li key={vehicle.id} role="presentation">
              <button
                type="button"
                role="option"
                className="flex w-full flex-col gap-0.5 px-3 py-2.5 text-left text-sm hover:bg-hover"
                onClick={() => onSelectVehicle(vehicle.parkingSpotId)}
              >
                <span className="font-medium text-primary">
                  {formatLicensePlate(vehicle.licensePlate)}
                  {spotLabel(vehicle.parkingSpotId)
                    ? ` · ${spotLabel(vehicle.parkingSpotId)}`
                    : ''}
                </span>
                <span className="text-xs text-secondary">
                  {vehicle.contact} — {vehicle.make} {vehicle.model}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}