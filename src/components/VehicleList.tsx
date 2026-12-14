import React from 'react';
import { Vehicle, ParkingSpot } from '../types';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import { CarFront, User, Phone, Clock } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import { spotBadgeClassName } from './form/formFieldStyles';

interface VehicleListProps {
  vehicles: Vehicle[];
  onVehicleClick: (spotId: string) => void;
  spots: ParkingSpot[];
}

const VehicleList: React.FC<VehicleListProps> = ({ vehicles, onVehicleClick, spots }) => {
  const { t, dateLocale } = useI18n();

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleString(dateLocale);
  };

  const getSpot = (spotId: string): ParkingSpot | undefined => {
    return spots.find((s) => s.id === spotId);
  };

  const getColorHex = (colorName: string): string => {
    const colorMap: { [key: string]: string } = {
      Black: '#000000',
      White: '#FFFFFF',
      Silver: '#C0C0C0',
      Gray: '#808080',
      Red: '#FF0000',
      Blue: '#0000FF',
      Brown: '#964B00',
      Green: '#008000',
      Beige: '#F5F5DC',
      Gold: '#FFD700',
      Orange: '#FFA500',
      Yellow: '#FFFF00',
      Purple: '#800080',
    };
    return colorMap[colorName] || '#808080';
  };

  const formatPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) return '';
    const cleaned = phoneNumber.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneNumber;
  };

  const sortedVehicles = [...vehicles].sort((a, b) => {
    const spotA = getSpot(a.parkingSpotId);
    const spotB = getSpot(b.parkingSpotId);

    if (!spotA && !spotB) return 0;
    if (!spotA) return 1;
    if (!spotB) return -1;

    return spotA.order - spotB.order;
  });

  if (vehicles.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-secondary">{t('vehicleList.empty')}</p>
    );
  }

  return (
    <ul className="list-none text-primary">
      {sortedVehicles.map((vehicle, index) => {
        const spot = getSpot(vehicle.parkingSpotId);
        const colorHex = getColorHex(vehicle.color);
        const formattedPhone = formatPhoneNumber(vehicle.phoneNumber);

        return (
          <li
            key={vehicle.id}
            className={`cursor-pointer px-4 py-4 transition-colors hover:bg-hover active:bg-hover ${
              index > 0 ? 'border-t border-weak' : ''
            }`}
            onClick={() => onVehicleClick(vehicle.parkingSpotId)}
          >
            <div className="flex min-w-0 items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center">
                <CarFront className="mr-2 h-5 w-5 shrink-0 text-secondary" aria-hidden />
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center">
                    <p className="truncate font-medium text-primary">
                      {vehicle.make} {vehicle.model}
                    </p>
                    <div
                      className="ml-2 h-4 w-4 shrink-0 rounded-full"
                      style={{
                        backgroundColor: colorHex,
                        border: vehicle.color === 'White' ? '1px solid var(--color-border-weak)' : 'none',
                      }}
                      title={translateColorName(t, vehicle.color)}
                    />
                  </div>
                  <p className="text-sm text-secondary">{formatLicensePlate(vehicle.licensePlate)}</p>
                </div>
              </div>
              <span className={spotBadgeClassName}>
                {t('common.spotLabel', { label: spot?.label ?? '' })}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-secondary">
              <div className="flex min-w-0 items-center">
                <User className="mr-1 h-4 w-4 shrink-0 opacity-70" aria-hidden />
                <span className="truncate">{vehicle.contact}</span>
              </div>
              <div
                className="flex min-w-0 items-center"
                onClick={(e) => {
                  e.stopPropagation();
                  if (vehicle.phoneNumber) {
                    window.location.href = `tel:${vehicle.phoneNumber}`;
                  }
                }}
              >
                <Phone className="mr-1 h-4 w-4 shrink-0 opacity-70" aria-hidden />
                {vehicle.phoneNumber ? (
                  <a
                    href={`tel:${vehicle.phoneNumber}`}
                    className="truncate text-primary underline-offset-2 hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {formattedPhone}
                  </a>
                ) : (
                  <span>-</span>
                )}
              </div>
              <div className="col-span-2 flex items-center">
                <Clock className="mr-1 h-4 w-4 shrink-0 opacity-70" aria-hidden />
                {formatTime(vehicle.timeParked)}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default VehicleList;