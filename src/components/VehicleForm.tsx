import React, { useState, useEffect, useRef } from 'react';
import { apiFetchJson } from '../lib/apiFetch';
import { ParkingSpot, Vehicle } from '../types';
import { CarFront, User, Phone, Tag, Palette, MessageSquare, Loader2, AlertTriangle, BellRing } from 'lucide-react';
import { useViolations } from '../hooks/useViolations';
import { useParking } from '../hooks/useParking';
import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import { useSuppressGhostClick } from '../hooks/useSuppressGhostClick';
import { MobileStickyFooter } from './mobile/MobileStickyFooter';
import {
  mobileFormPaddingClassName,
  mobilePlateInputProps,
  mobileTelInputProps,
} from './mobile/mobileFormStyles';
import {
  AppFormMenuItem,
  AppFormSelect,
  AppFormStack,
  AppFormTextField,
} from './mui/AppForm';
import { FormFieldSuggestions } from './form/FormFieldSuggestions';
import {
  desktopDropdownItemClassName,
  desktopDropdownPanelClassName,
  desktopDropdownSearchClassName,
  desktopFieldClassName,
  desktopFieldErrorClassName,
  desktopLabelClassName,
  desktopPickerDisabledClassName,
  desktopPickerTriggerClassName,
  desktopSecondaryButtonClassName,
  desktopSuggestionPanelClassName,
  destructiveOutlinedButtonClassName,
  neutralCtaButtonLargeClassName,
} from './form/formFieldStyles';

const carManufacturers = [
  'Acura', 'Audi', 'BMW', 'Chevrolet', 'Chrysler', 'Dodge', 'Ford', 'Honda', 'Hyundai',
  'Jeep', 'Kia', 'Lexus', 'Lucid', 'Mazda', 'Mercedes', 'Nissan', 'Ram', 'Rivian', 'Subaru', 
  'Tesla', 'Toyota', 'Volkswagen', 'Volvo', 'Other'
];

const carModels: { [key: string]: string[] } = {
  'Acura': ['Integra', 'MDX', 'RDX', 'TLX', 'ZDX', 'ILX', 'NSX', 'TSX', 'Other'],
  'Audi': ['A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q3', 'Q4 e-tron', 'Q5', 'Q7', 'Q8', 'e-tron', 'e-tron GT', 'RS e-tron GT', 'Other'],
  'BMW': ['2 Series', '3 Series', '4 Series', '5 Series', '7 Series', '8 Series', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'i3', 'i4', 'i5', 'i7', 'iX', 'iX1', 'iX3', 'Z4', 'Other'],
  'Chevrolet': ['Blazer', 'Blazer EV', 'Bolt', 'Bolt EUV', 'Camaro', 'Colorado', 'Corvette', 'Equinox', 'Equinox EV', 'Malibu', 'Silverado', 'Silverado EV', 'Suburban', 'Tahoe', 'Trailblazer', 'Traverse', 'Trax', 'Other'],
  'Chrysler': ['300', 'Pacifica', 'Pacifica Hybrid', 'Voyager', 'Other'],
  'Dodge': ['Challenger', 'Charger', 'Durango', 'Hornet', 'Journey', 'Other'],
  'Ford': ['Bronco', 'Bronco Sport', 'E-Transit', 'Edge', 'Escape', 'Escape Plug-In Hybrid', 'EcoSport', 'Expedition', 'Explorer', 'F-150', 'F-150 Lightning', 'F-250', 'F-350', 'Flex', 'Focus', 'Fusion', 'Maverick', 'Mustang', 'Mustang Mach-E', 'Ranger', 'Taurus', 'Transit', 'Transit Connect', 'Other'],
  'Honda': ['Accord', 'Accord Hybrid', 'Civic', 'Clarity', 'CR-V', 'CR-V Hybrid', 'Fit', 'HR-V', 'Insight', 'Odyssey', 'Passport', 'Pilot', 'Prologue', 'Ridgeline', 'Other'],
  'Hyundai': ['Accent', 'Elantra', 'Ioniq 5', 'Ioniq 6', 'Kona', 'Kona Electric', 'Palisade', 'Santa Cruz', 'Santa Fe', 'Santa Fe Hybrid', 'Sonata', 'Tucson', 'Tucson Hybrid', 'Veloster', 'Venue', 'Other'],
  'Jeep': ['Cherokee', 'Compass', 'Gladiator', 'Grand Cherokee', 'Grand Cherokee 4xe', 'Grand Wagoneer', 'Renegade', 'Wagoneer', 'Wrangler', 'Wrangler 4xe', 'Other'],
  'Kia': ['Carnival', 'EV6', 'EV9', 'Forte', 'K5', 'Niro', 'Niro EV', 'Rio', 'Seltos', 'Sorento', 'Sorento Hybrid', 'Soul', 'Sportage', 'Sportage Hybrid', 'Stinger', 'Telluride', 'Other'],
  'Lexus': ['ES', 'ES 300h', 'ES 350', 'GS', 'GS 350', 'GX', 'GX 460', 'IS', 'IS 300', 'IS 350', 'IS 500', 'LC', 'LS', 'LX', 'NX', 'NX 250', 'NX 350', 'NX 350h', 'NX 450h+', 'RC', 'RX', 'RX 350', 'RX 450h', 'RX 500h', 'RZ 450e', 'TX', 'UX', 'UX 250h', 'Other'],
  'Lucid': ['Air', 'Air Pure', 'Air Touring', 'Air Grand Touring', 'Air Sapphire', 'Gravity', 'Other'],
  'Mazda': ['CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-70', 'CX-90', 'CX-9', 'Mazda3', 'Mazda6', 'MX-5 Miata', 'MX-30', 'Other'],
  'Mercedes': ['A-Class', 'C-Class', 'E-Class', 'S-Class', 'CLA', 'CLS', 'EQB', 'EQE', 'EQE SUV', 'EQS', 'EQS SUV', 'G-Class', 'GLA', 'GLA 250', 'GLB', 'GLB 250', 'GLC', 'GLC 300', 'GLE', 'GLE 350', 'GLS', 'GLS 450', 'Maybach', 'Other'],
  'Nissan': ['Altima', 'Ariya', 'Armada', 'Frontier', 'Kicks', 'Leaf', 'Maxima', 'Murano', 'Pathfinder', 'Rogue', 'Rogue Sport', 'Sentra', 'Titan', 'Versa', 'Z', 'Other'],
  'Ram': ['1500', '1500 TRX', '2500', '3500', 'ProMaster', 'ProMaster City', 'Other'],
  'Rivian': ['R1S', 'R1T', 'EDV', 'Other'],
  'Subaru': ['Ascent', 'BRZ', 'Crosstrek', 'Crosstrek Hybrid', 'Forester', 'Impreza', 'Legacy', 'Outback', 'Solterra', 'WRX', 'Other'],
  'Tesla': ['Model 3', 'Model S', 'Model X', 'Model Y', 'Cybertruck', 'Roadster', 'Other'],
  'Toyota': ['4Runner', 'bZ4X', 'C-HR', 'Camry', 'Camry Hybrid', 'Corolla', 'Corolla Cross', 'Corolla Hybrid', 'Crown', 'GR Corolla', 'GR Supra', 'GR86', 'Grand Highlander', 'Highlander', 'Highlander Hybrid', 'Land Cruiser', 'Mirai', 'Prius', 'Prius Prime', 'RAV4', 'RAV4 Hybrid', 'RAV4 Prime', 'Sequoia', 'Sienna', 'Tacoma', 'Tundra', 'Venza', 'Other'],
  'Volkswagen': ['Arteon', 'Atlas', 'Atlas Cross Sport', 'Golf', 'Golf GTI', 'ID.4', 'ID.Buzz', 'Jetta', 'Passat', 'Taos', 'Tiguan', 'Other'],
  'Volvo': ['C40 Recharge', 'S60', 'S90', 'V60', 'V90', 'XC40', 'XC40 Recharge', 'XC60', 'XC90', 'EX30', 'EX90', 'Other'],
  'Other': ['Other']
};

const carColors = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Silver', hex: '#C0C0C0' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Red', hex: '#FF0000' },
  { name: 'Blue', hex: '#0000FF' },
  { name: 'Brown', hex: '#964B00' },
  { name: 'Green', hex: '#008000' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Gold', hex: '#FFD700' },
  { name: 'Orange', hex: '#FFA500' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Purple', hex: '#800080' },
  { name: 'Other', hex: 'gradient' }
];


interface VehicleFormProps {
  spot: ParkingSpot;
  existingVehicle?: Vehicle;
  onSave: (vehicleData: Omit<Vehicle, 'id' | 'timeParked'>, spotId: string) => void;
  onCancel: () => void;
  onRemove?: (spotId: string) => void;
  knownVehicles: Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>[];
  variant?: 'default' | 'mobile';
  formId?: string;
  showChrome?: boolean;
  /** Full-screen mobile tasks: primary actions in {@link MobileStickyFooter}, not end of scroll. */
  pinActionsToFooter?: boolean;
}

const VehicleForm: React.FC<VehicleFormProps> = ({
  spot,
  existingVehicle,
  onSave,
  onCancel,
  onRemove,
  knownVehicles,
  variant = 'default',
  formId = 'vehicle-form',
  showChrome = true,
  pinActionsToFooter = false,
}) => {
  const { t } = useI18n();
  const { parkingLot } = useParking();
  const { getViolationCount } = useViolations(parkingLot?.id || null);
  
  const [formData, setFormData] = useState<Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>>({
    contact: '',
    phoneNumber: '',
    licensePlate: '',
    make: '',
    model: '',
    color: '',
    notifyOnArrival: false,
    arrivalNote: '',
  });

  const [suggestions, setSuggestions] = useState<typeof knownVehicles>([]);
  const [contactSuggestions, setContactSuggestions] = useState<typeof knownVehicles>([]);
  const [contactSuggestionAnchor, setContactSuggestionAnchor] = useState<'contact' | 'phone' | null>(
    null,
  );
  const [showMakeSuggestions, setShowMakeSuggestions] = useState(false);
  const [showModelSuggestions, setShowModelSuggestions] = useState(false);
  const [showColorSuggestions, setShowColorSuggestions] = useState(false);
  const [filteredManufacturers, setFilteredManufacturers] = useState(carManufacturers);
  const [filteredModels, setFilteredModels] = useState<string[]>([]);
  const [filteredColors, setFilteredColors] = useState(carColors);
  const [phoneError, setPhoneError] = useState('');
  const [makeSearch, setMakeSearch] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  const [colorSearch, setColorSearch] = useState('');
  const [isSendingReminder, setIsSendingReminder] = useState(false);
  const [reminderStatus, setReminderStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [violationCount, setViolationCount] = useState<number>(0);
  const [checkingViolations, setCheckingViolations] = useState(false);

  const isMobile = variant === 'mobile';
  const usePinnedFooter = isMobile && pinActionsToFooter;
  const { isGhostClick, interactionBlocked } = useSuppressGhostClick(700, spot.id);
  const blockMobileSelectPointer = isMobile && interactionBlocked;
  /** Controlled open — block ghost-tap from opening MUI menus after map → spot navigation. */
  const [mobileSelectOpen, setMobileSelectOpen] = useState<string | null>(null);

  const blockGhostSelectInteraction = (event: React.SyntheticEvent) => {
    if (!isGhostClick()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).blur();
  };

  const mobileSelectOpenProps = (fieldKey: string) => ({
    open: mobileSelectOpen === fieldKey,
    onOpen: () => {
      if (isGhostClick()) return;
      setMobileSelectOpen(fieldKey);
    },
    onClose: () => setMobileSelectOpen(null),
    // Ghost-tap after map navigation can focus the select without opening the menu (MUI "half" focused state).
    onMouseDown: blockGhostSelectInteraction,
    onTouchEnd: blockGhostSelectInteraction,
    onFocus: blockGhostSelectInteraction,
  });
  const desktopInputClass = desktopFieldClassName;
  const formRef = useRef<HTMLFormElement>(null);
  const licensePlateRef = useRef<HTMLDivElement>(null);
  const licensePlateInputRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const makeRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const colorRef = useRef<HTMLDivElement>(null);
  const makeSearchRef = useRef<HTMLInputElement>(null);
  const modelSearchRef = useRef<HTMLInputElement>(null);
  const colorSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (existingVehicle) {
      const { contact, phoneNumber, licensePlate, make, model, color, notifyOnArrival, arrivalNote } =
        existingVehicle;
      setFormData({
        contact,
        phoneNumber,
        licensePlate,
        make,
        model: model || '',
        color,
        notifyOnArrival: notifyOnArrival ?? false,
        arrivalNote: arrivalNote ?? '',
      });
    }
  }, [existingVehicle]);

  useEffect(() => {
    setShowMakeSuggestions(false);
    setShowModelSuggestions(false);
    setShowColorSuggestions(false);
    setMobileSelectOpen(null);
  }, [spot.id]);

  useEffect(() => {
    if (!isMobile) return;

    const blurStrayFocus = () => {
      const active = document.activeElement as HTMLElement | null;
      if (!active?.id) return;
      if (
        active.id === 'vehicle-make' ||
        active.id === 'vehicle-model' ||
        active.id === 'vehicle-color' ||
        active.id === 'vehicle-license-plate'
      ) {
        active.blur();
      }
    };

    blurStrayFocus();
    const timers = [0, 16, 50, 120, 300].map((ms) => window.setTimeout(blurStrayFocus, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [spot.id, isMobile]);

  useEffect(() => {
    // Parked spot: show existing data without stealing focus (avoids model select opening from ghost-tap).
    if (existingVehicle) {
      return;
    }

    let cancelled = false;
    const focusPlate = () => {
      if (!cancelled) {
        if (isMobile) {
          document.getElementById('vehicle-license-plate')?.focus();
        } else {
          licensePlateInputRef.current?.focus();
        }
      }
    };

    if (isMobile) {
      // After navigation ghost-tap window; avoids focusing the wrong control.
      const timer = window.setTimeout(focusPlate, 720);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(focusPlate);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
    };
  }, [isMobile, spot.id, existingVehicle]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (target instanceof Element && target.closest('[data-form-field-suggestions]')) {
        return;
      }
      if (licensePlateRef.current && !licensePlateRef.current.contains(target)) {
        setSuggestions([]);
      }
      const contactPanelOpen =
        contactRef.current?.contains(target) || phoneRef.current?.contains(target);
      if (!contactPanelOpen) {
        setContactSuggestions([]);
        setContactSuggestionAnchor(null);
      }
      if (makeRef.current && !makeRef.current.contains(event.target as Node)) {
        setShowMakeSuggestions(false);
        setMakeSearch('');
      }
      if (modelRef.current && !modelRef.current.contains(event.target as Node)) {
        setShowModelSuggestions(false);
        setModelSearch('');
      }
      if (colorRef.current && !colorRef.current.contains(event.target as Node)) {
        setShowColorSuggestions(false);
        setColorSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (formData.make) {
      const availableModels = carModels[formData.make] || carModels['Other'];
      setFilteredModels(availableModels);
    } else {
      setFilteredModels([]);
    }
  }, [formData.make]);

  useEffect(() => {
    const filtered = carManufacturers.filter(make => 
      make.toLowerCase().includes(makeSearch.toLowerCase())
    );
    setFilteredManufacturers(filtered.length > 0 ? filtered : carManufacturers);
  }, [makeSearch]);

  useEffect(() => {
    if (formData.make) {
      const availableModels = carModels[formData.make] || carModels['Other'];
      const filtered = availableModels.filter(model =>
        model.toLowerCase().includes(modelSearch.toLowerCase())
      );
      setFilteredModels(filtered.length > 0 ? filtered : availableModels);
    }
  }, [modelSearch, formData.make]);

  useEffect(() => {
    const filtered = carColors.filter(color =>
      color.name.toLowerCase().includes(colorSearch.toLowerCase())
    );
    setFilteredColors(filtered.length > 0 ? filtered : carColors);
  }, [colorSearch]);

  useEffect(() => {
    const checkViolations = async () => {
      if (formData.licensePlate.trim().length >= 3) {
        setCheckingViolations(true);
        const count = await getViolationCount(formData.licensePlate);
        setViolationCount(count);
        setCheckingViolations(false);
      } else {
        setViolationCount(0);
      }
    };

    const timeoutId = setTimeout(checkViolations, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.licensePlate, getViolationCount]);

  const handleChange = (
    e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    if (name === 'phoneNumber') {
      const digitsOnly = value.replace(/\D/g, '');

      if (digitsOnly.length > 10) {
        setPhoneError(t('vehicleForm.phoneMaxDigits'));
        return;
      }

      setPhoneError('');
      setFormData((prev) => ({ ...prev, [name]: digitsOnly }));

      if (digitsOnly.length < 10 && digitsOnly.length > 0) {
        setPhoneError(t('vehicleForm.phoneTenDigits'));
      }

      if (digitsOnly.trim()) {
        const matchingSuggestions = knownVehicles.filter(
          (v) =>
            v.contact.toLowerCase().includes(digitsOnly.toLowerCase()) ||
            v.phoneNumber.includes(digitsOnly),
        );
        setContactSuggestions(matchingSuggestions);
        setContactSuggestionAnchor('phone');
      } else {
        setContactSuggestions([]);
        setContactSuggestionAnchor(null);
      }

      return;
    }

    if (name === 'make' || name === 'model' || name === 'color') {
      return; // Prevent direct input for these fields
    }

    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'licensePlate') {
      const exactMatch = knownVehicles.find(
        (v) => v.licensePlate.toLowerCase() === value.trim().toLowerCase()
      );
      if (exactMatch) {
        setFormData((prev) => ({
          ...prev,
          notifyOnArrival: exactMatch.notifyOnArrival ?? false,
          arrivalNote: exactMatch.arrivalNote ?? '',
        }));
      }
    }

    if (name === 'licensePlate' && value.trim()) {
      const matchingSuggestions = knownVehicles.filter(v => 
        v.licensePlate.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(matchingSuggestions);
    } else if (name === 'licensePlate') {
      setSuggestions([]);
    } else if (name === 'contact' && value.trim()) {
      const matchingSuggestions = knownVehicles.filter(
        (v) =>
          v.contact.toLowerCase().includes(value.toLowerCase()) ||
          v.phoneNumber.includes(value),
      );
      setContactSuggestions(matchingSuggestions);
      setContactSuggestionAnchor('contact');
    } else if (name === 'contact') {
      setContactSuggestions([]);
      setContactSuggestionAnchor(null);
    }
  };

  const handleMakeClick = () => {
    if (isGhostClick()) return;
    setShowMakeSuggestions(true);
    setShowModelSuggestions(false);
    setShowColorSuggestions(false);
    setMakeSearch('');
    setTimeout(() => makeSearchRef.current?.focus(), 0);
  };

  const handleModelClick = () => {
    if (isGhostClick()) return;
    if (formData.make) {
      setShowModelSuggestions(true);
      setShowMakeSuggestions(false);
      setShowColorSuggestions(false);
      setModelSearch('');
      setTimeout(() => modelSearchRef.current?.focus(), 0);
    }
  };

  const handleColorClick = () => {
    if (isGhostClick()) return;
    setShowColorSuggestions(true);
    setShowMakeSuggestions(false);
    setShowModelSuggestions(false);
    setColorSearch('');
    setTimeout(() => colorSearchRef.current?.focus(), 0);
  };

  const handleSuggestionClick = (vehicle: typeof knownVehicles[0]) => {
    setFormData({
      contact: vehicle.contact,
      phoneNumber: vehicle.phoneNumber.replace(/\D/g, ''),
      licensePlate: vehicle.licensePlate,
      make: vehicle.make,
      model: vehicle.model || '',
      color: vehicle.color,
      notifyOnArrival: vehicle.notifyOnArrival ?? false,
      arrivalNote: vehicle.arrivalNote ?? '',
    });
    setSuggestions([]);
    setContactSuggestions([]);
    setContactSuggestionAnchor(null);
  };

  const suggestionItemClassName = isMobile
    ? 'cursor-pointer p-2 active:bg-hover'
    : desktopDropdownItemClassName;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.phoneNumber && formData.phoneNumber.length !== 10) {
      setPhoneError(t('vehicleForm.phoneTenDigits'));
      return;
    }

    onSave(
      {
        ...formData,
        licensePlate: formatLicensePlate(formData.licensePlate),
      },
      spot.id
    );
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove(spot.id);
    }
  };

  const isFormComplete = () => {
    if (formData.phoneNumber && formData.phoneNumber.length !== 10) {
      return false;
    }
    return formData.licensePlate.trim() !== '' && formData.make !== '' && formData.model !== '';
  };

  const handleSendReminder = async () => {
    if (!formData.phoneNumber || formData.phoneNumber.length !== 10) {
      setReminderStatus({ type: 'error', message: t('vehicleForm.reminderPhoneRequired') });
      return;
    }

    setIsSendingReminder(true);
    setReminderStatus(null);

    try {
      await apiFetchJson('/api/send-reminder', {
        method: 'POST',
        body: {
          phoneNumber: formData.phoneNumber,
          contact: formData.contact,
          licensePlate: formatLicensePlate(formData.licensePlate),
          spotLabel: spot.label,
        },
      });

      setReminderStatus({ type: 'success', message: t('vehicleForm.reminderSuccess') });
    } catch (error) {
      setReminderStatus({ 
        type: 'error', 
        message: error instanceof Error ? error.message : t('vehicleForm.reminderFailed'),
      });
    } finally {
      setIsSendingReminder(false);
    }
  };

  const showHeader = showChrome && !isMobile;

  const footerActionButtonClass = `w-full ${neutralCtaButtonLargeClassName}${
    isMobile ? '' : ' sm:w-auto'
  }`;

  const actionBar = (
    <div
      className={
        usePinnedFooter
          ? 'flex flex-col gap-2'
          : isMobile
            ? 'sticky bottom-0 -mx-4 mt-6 space-y-2 border-t border-weak bg-primary px-4 py-3'
            : 'mt-6 flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2'
      }
    >
      {!isMobile ? (
        <button type="button" onClick={onCancel} className={`shrink-0 ${footerActionButtonClass}`}>
          {t('common.cancel')}
        </button>
      ) : null}

      <div
        className={
          isMobile
            ? 'flex flex-col gap-2'
            : 'flex min-w-0 w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end sm:gap-2'
        }
      >
        {existingVehicle && formData.phoneNumber && formData.phoneNumber.length === 10 && (
          <button
            type="button"
            onClick={handleSendReminder}
            disabled={isSendingReminder}
            className={`flex w-full min-w-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 ${
              isMobile
                ? `min-h-11 text-base ${desktopSecondaryButtonClassName}`
                : `sm:w-auto ${desktopSecondaryButtonClassName}`
            }`}
          >
            {isSendingReminder ? (
              <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />
            ) : (
              <MessageSquare className="mr-2 h-4 w-4 shrink-0" />
            )}
            <span className="truncate sm:whitespace-normal">
              {isSendingReminder ? t('vehicleForm.sending') : t('vehicleForm.sendReminder')}
            </span>
          </button>
        )}

        {existingVehicle && onRemove && (
          <button
            type="button"
            onClick={handleRemove}
            className={`w-full ${
              isMobile
                ? `min-h-11 text-base ${destructiveOutlinedButtonClassName}`
                : `sm:w-auto ${destructiveOutlinedButtonClassName}`
            }`}
          >
            {t('common.remove')}
          </button>
        )}

        <button
          type="submit"
          form={usePinnedFooter ? formId : undefined}
          disabled={!isFormComplete()}
          className={footerActionButtonClass}
        >
          {existingVehicle ? t('common.update') : t('common.register')}
        </button>
      </div>
      {isMobile ? (
        <button type="button" onClick={onCancel} className={footerActionButtonClass}>
          {t('common.cancel')}
        </button>
      ) : null}
    </div>
  );

  return (
    <div
      className={`${
        usePinnedFooter ? 'flex min-h-0 flex-1 flex-col overflow-hidden bg-secondary' : 'overflow-visible'
      } ${isMobile && !usePinnedFooter ? 'bg-secondary' : !usePinnedFooter ? 'bg-primary' : ''}`}
    >
      {showHeader ? (
        <div className="border-b border-weak bg-primary px-4 py-4 text-primary">
          <h3 className="text-lg font-semibold flex items-center">
            <CarFront className="mr-2 shrink-0" size={20} aria-hidden />
            {spot.status === 'occupied' ? t('vehicleForm.editTitle') : t('vehicleForm.registerTitle')}
          </h3>
          <p className="text-sm opacity-90 mt-0.5">{t('vehicleForm.spot', { label: spot.label })}</p>
        </div>
      ) : null}

      <div className={usePinnedFooter ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain' : undefined}>
      <form
        id={formId}
        ref={formRef}
        onSubmit={handleSubmit}
        className={isMobile ? `${mobileFormPaddingClassName} space-y-4` : 'p-4'}
      >
        {violationCount > 0 && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  {t('vehicleForm.violationWarning', {
                    count: violationCount,
                    violationWord:
                      violationCount === 1 ? t('vehicleForm.violation') : t('vehicleForm.violations'),
                  })}
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{t('vehicleForm.violationHint')}</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="space-y-4">
          {isMobile ? (
              <AppFormStack>
                <div className="relative" ref={licensePlateRef}>
                  <AppFormTextField
                    id="vehicle-license-plate"
                    name="licensePlate"
                    label={t('vehicleForm.licensePlate')}
                    value={formData.licensePlate}
                    onChange={handleChange}
                    placeholder={t('vehicleForm.licensePlatePlaceholder')}
                    required
                    slotProps={{
                      htmlInput: {
                        ...mobilePlateInputProps,
                        style: { textTransform: 'uppercase' },
                      },
                    }}
                  />
                  <FormFieldSuggestions open={suggestions.length > 0} anchorRef={licensePlateRef}>
                    {suggestions.map((vehicle, index) => (
                      <div
                        key={index}
                        role="option"
                        className={suggestionItemClassName}
                        onClick={() => handleSuggestionClick(vehicle)}
                      >
                        <div className="font-medium text-primary">
                          {formatLicensePlate(vehicle.licensePlate)}
                        </div>
                        <div className="text-sm text-secondary">
                          {vehicle.contact} - {vehicle.make} {vehicle.model} (
                          {translateColorName(t, vehicle.color)})
                        </div>
                      </div>
                    ))}
                  </FormFieldSuggestions>
                </div>
                <div className="relative" ref={contactRef}>
                  <AppFormTextField
                    id="vehicle-contact"
                    name="contact"
                    label={t('vehicleForm.contact')}
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder={t('vehicleForm.contactPlaceholder')}
                  />
                  <FormFieldSuggestions
                    open={contactSuggestions.length > 0 && contactSuggestionAnchor === 'contact'}
                    anchorRef={contactRef}
                  >
                    {contactSuggestions.map((vehicle, index) => (
                      <div
                        key={index}
                        role="option"
                        className={suggestionItemClassName}
                        onClick={() => handleSuggestionClick(vehicle)}
                      >
                        <div className="font-medium text-primary">{vehicle.contact}</div>
                        <div className="text-sm text-secondary">
                          {vehicle.phoneNumber} - {formatLicensePlate(vehicle.licensePlate)}
                        </div>
                        <div className="text-xs text-secondary">
                          {vehicle.make} {vehicle.model} ({translateColorName(t, vehicle.color)})
                        </div>
                      </div>
                    ))}
                  </FormFieldSuggestions>
                </div>
                <div className="relative" ref={phoneRef}>
                  <AppFormTextField
                    id="vehicle-phone"
                    name="phoneNumber"
                    type="tel"
                    label={t('vehicleForm.phoneNumber')}
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder={t('vehicleForm.phonePlaceholder')}
                    error={Boolean(phoneError)}
                    helperText={phoneError || undefined}
                    slotProps={{ htmlInput: mobileTelInputProps }}
                  />
                  <FormFieldSuggestions
                    open={contactSuggestions.length > 0 && contactSuggestionAnchor === 'phone'}
                    anchorRef={phoneRef}
                  >
                    {contactSuggestions.map((vehicle, index) => (
                      <div
                        key={index}
                        role="option"
                        className={suggestionItemClassName}
                        onClick={() => handleSuggestionClick(vehicle)}
                      >
                        <div className="font-medium text-primary">{vehicle.contact}</div>
                        <div className="text-sm text-secondary">
                          {vehicle.phoneNumber} - {formatLicensePlate(vehicle.licensePlate)}
                        </div>
                        <div className="text-xs text-secondary">
                          {vehicle.make} {vehicle.model} ({translateColorName(t, vehicle.color)})
                        </div>
                      </div>
                    ))}
                  </FormFieldSuggestions>
                </div>
                <div className="rounded-sm border border-weak bg-secondary p-3">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={formData.notifyOnArrival ?? false}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, notifyOnArrival: e.target.checked }))
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded-xs border-weak accent-[var(--color-text-primary)]"
                    />
                    <span>
                      <span className="flex items-center text-sm font-medium text-primary">
                        <BellRing className="mr-1.5 shrink-0 text-secondary" size={14} aria-hidden />
                        {t('vehicleForm.notifyWelcomeTeam')}
                      </span>
                      <span className="mt-0.5 block text-xs text-secondary">
                        {t('vehicleForm.notifyWelcomeTeamHint')}
                      </span>
                    </span>
                  </label>
                  {formData.notifyOnArrival ? (
                    <AppFormTextField
                      className="mt-2"
                      name="arrivalNote"
                      label={t('vehicleForm.arrivalNotePlaceholder')}
                      value={formData.arrivalNote ?? ''}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, arrivalNote: e.target.value }))
                      }
                      slotProps={{ htmlInput: { maxLength: 200 } }}
                    />
                  ) : null}
                </div>
                <div
                  className={`flex flex-col gap-4 ${blockMobileSelectPointer ? 'pointer-events-none' : ''}`}
                >
                  <AppFormSelect
                    id="vehicle-make"
                    name="make"
                    label={t('vehicleForm.make')}
                    value={formData.make}
                    {...mobileSelectOpenProps('make')}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        make: e.target.value,
                        model: '',
                      }))
                    }
                  >
                    <AppFormMenuItem value="">{t('vehicleForm.selectManufacturer')}</AppFormMenuItem>
                    {carManufacturers.map((make) => (
                      <AppFormMenuItem key={make} value={make}>
                        {make}
                      </AppFormMenuItem>
                    ))}
                  </AppFormSelect>
                  <AppFormSelect
                    id="vehicle-model"
                    name="model"
                    label={t('vehicleForm.model')}
                    value={formData.model}
                    disabled={!formData.make}
                    {...mobileSelectOpenProps('model')}
                    onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                  >
                    <AppFormMenuItem value="">
                      {formData.make ? t('vehicleForm.selectModel') : t('vehicleForm.selectMakeFirst')}
                    </AppFormMenuItem>
                    {filteredModels.map((model) => (
                      <AppFormMenuItem key={model} value={model}>
                        {model}
                      </AppFormMenuItem>
                    ))}
                  </AppFormSelect>
                  <AppFormSelect
                    id="vehicle-color"
                    name="color"
                    label={t('vehicleForm.color')}
                    value={formData.color}
                    {...mobileSelectOpenProps('color')}
                    onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                  >
                  <AppFormMenuItem value="">{t('vehicleForm.selectColor')}</AppFormMenuItem>
                  {carColors.map((color) => (
                    <AppFormMenuItem key={color.name} value={color.name}>
                      {translateColorName(t, color.name)}
                    </AppFormMenuItem>
                  ))}
                </AppFormSelect>
                </div>
              </AppFormStack>
          ) : null}
          {!isMobile ? (
          <div className="relative" ref={licensePlateRef}>
            <label className={desktopLabelClassName}>
              <Tag className="mr-2 inline" size={16} />
              {t('vehicleForm.licensePlate')}
            </label>
            <input
              ref={licensePlateInputRef}
              type="text"
              name="licensePlate"
              value={formData.licensePlate}
              onChange={handleChange}
              className={desktopInputClass}
              data-testid="app-form-field"
              placeholder={t('vehicleForm.licensePlatePlaceholder')}
              required
            />
            {suggestions.length > 0 && (
              <div className={desktopSuggestionPanelClassName}>
                {suggestions.map((vehicle, index) => (
                  <div
                    key={index}
                    className={desktopDropdownItemClassName}
                    onClick={() => handleSuggestionClick(vehicle)}
                  >
                    <div className="font-medium text-primary">
                      {formatLicensePlate(vehicle.licensePlate)}
                    </div>
                    <div className="text-sm text-secondary">
                      {vehicle.contact} - {vehicle.make} {vehicle.model} (
                      {translateColorName(t, vehicle.color)})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          ) : null}
          {!isMobile ? (
          <div className="relative" ref={contactRef}>
            <label className={desktopLabelClassName}>
              <User className="mr-2 inline" size={16} />
              {t('vehicleForm.contact')}
            </label>
            <input
              type="text"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              className={desktopInputClass}
              data-testid="app-form-field"
              placeholder={t('vehicleForm.contactPlaceholder')}
            />
            {contactSuggestions.length > 0 && (
              <div className={desktopSuggestionPanelClassName}>
                {contactSuggestions.map((vehicle, index) => (
                  <div
                    key={index}
                    className={desktopDropdownItemClassName}
                    onClick={() => handleSuggestionClick(vehicle)}
                  >
                    <div className="font-medium text-primary">{vehicle.contact}</div>
                    <div className="text-sm text-secondary">
                      {vehicle.phoneNumber} - {formatLicensePlate(vehicle.licensePlate)}
                    </div>
                    <div className="text-xs text-secondary">
                      {vehicle.make} {vehicle.model} ({translateColorName(t, vehicle.color)})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          ) : null}
          {!isMobile ? (
          <div>
            <label className={desktopLabelClassName}>
              <Phone className="mr-2 inline" size={16} />
              {t('vehicleForm.phoneNumber')}
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className={`${desktopInputClass} ${phoneError ? desktopFieldErrorClassName : ''}`}
              data-testid="app-form-field"
              placeholder={t('vehicleForm.phonePlaceholder')}
            />
            {phoneError && (
              <p className="mt-1 text-sm text-danger">{phoneError}</p>
            )}
          </div>
          ) : null}

          {!isMobile ? (
          <div className="rounded-sm border border-weak bg-secondary p-3">
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={formData.notifyOnArrival ?? false}
                onChange={(e) => setFormData((prev) => ({ ...prev, notifyOnArrival: e.target.checked }))}
                className="mt-0.5 h-4 w-4 shrink-0 rounded-xs border-weak accent-[var(--color-text-primary)]"
              />
              <span>
                <span className="flex items-center text-sm font-medium text-primary">
                  <BellRing className="mr-1.5 shrink-0 text-secondary" size={14} aria-hidden />
                  {t('vehicleForm.notifyWelcomeTeam')}
                </span>
                <span className="mt-0.5 block text-xs text-secondary">{t('vehicleForm.notifyWelcomeTeamHint')}</span>
              </span>
            </label>
            {formData.notifyOnArrival && (
              <input
                type="text"
                value={formData.arrivalNote ?? ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, arrivalNote: e.target.value }))}
                className="mt-2 w-full rounded-xs border border-weak bg-primary px-3 py-2 text-sm text-primary placeholder:text-secondary focus:border-accent focus:outline-none"
                placeholder={t('vehicleForm.arrivalNotePlaceholder')}
                maxLength={200}
              />
            )}
          </div>
          ) : null}

          {!isMobile ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="relative" ref={makeRef}>
              <label className={desktopLabelClassName}>{t('vehicleForm.make')}</label>
              <div className={desktopPickerTriggerClassName} onClick={handleMakeClick}>
                {formData.make || t('vehicleForm.selectManufacturer')}
              </div>
              {showMakeSuggestions && (
                <div className={`${desktopDropdownPanelClassName} left-0 right-0 top-full`}>
                  <div className="border-b border-weak p-2">
                    <input
                      ref={makeSearchRef}
                      type="text"
                      value={makeSearch}
                      onChange={(e) => setMakeSearch(e.target.value)}
                      className={desktopDropdownSearchClassName}
                      placeholder={t('vehicleForm.searchManufacturer')}
                      autoFocus
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredManufacturers.map((make, index) => (
                      <div
                        key={index}
                        className={desktopDropdownItemClassName}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, make, model: '' }));
                          setShowMakeSuggestions(false);
                          setMakeSearch('');
                        }}
                      >
                        {make}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={modelRef}>
              <label className={desktopLabelClassName}>{t('vehicleForm.model')}</label>
              <div
                className={formData.make ? desktopPickerTriggerClassName : desktopPickerDisabledClassName}
                onClick={handleModelClick}
              >
                {formData.model ||
                  (formData.make ? t('vehicleForm.selectModel') : t('vehicleForm.selectMakeFirst'))}
              </div>
              {showModelSuggestions && formData.make && (
                <div className={`${desktopDropdownPanelClassName} left-0 right-0 top-full`}>
                  <div className="border-b border-weak p-2">
                    <input
                      ref={modelSearchRef}
                      type="text"
                      value={modelSearch}
                      onChange={(e) => setModelSearch(e.target.value)}
                      className={desktopDropdownSearchClassName}
                      placeholder={t('vehicleForm.searchModel')}
                      autoFocus
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredModels.map((model, index) => (
                      <div
                        key={index}
                        className={desktopDropdownItemClassName}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, model }));
                          setShowModelSuggestions(false);
                          setModelSearch('');
                        }}
                      >
                        {model}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative col-span-2" ref={colorRef}>
              <label className={desktopLabelClassName}>
                <Palette className="mr-2 inline" size={16} />
                {t('vehicleForm.color')}
              </label>
              <div className={desktopPickerTriggerClassName} onClick={handleColorClick}>
                {formData.color ? translateColorName(t, formData.color) : t('vehicleForm.selectColor')}
              </div>
              {showColorSuggestions && (
                <div className={`${desktopDropdownPanelClassName} left-0 right-0 top-full`}>
                  <div className="border-b border-weak p-2">
                    <input
                      ref={colorSearchRef}
                      type="text"
                      value={colorSearch}
                      onChange={(e) => setColorSearch(e.target.value)}
                      className={desktopDropdownSearchClassName}
                      placeholder={t('vehicleForm.searchColor')}
                      autoFocus
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredColors.map((color, index) => (
                      <div
                        key={index}
                        className={`${desktopDropdownItemClassName} flex items-center`}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, color: color.name }));
                          setShowColorSuggestions(false);
                          setColorSearch('');
                        }}
                      >
                        {color.name !== 'Other' && (
                          <div
                            className="mr-2 h-6 w-6 rounded-full"
                            style={{
                              backgroundColor: color.hex,
                              border: color.name === 'White' ? '1px solid var(--color-border-weak)' : 'none',
                            }}
                          />
                        )}
                        {translateColorName(t, color.name)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          ) : null}
        </div>
        
        {/* Reminder Status Message */}
        {reminderStatus && (
          <div className={`mt-4 p-3 rounded-md ${
            reminderStatus.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {reminderStatus.message}
          </div>
        )}

        {!usePinnedFooter ? actionBar : null}
      </form>
      </div>
      {usePinnedFooter ? <MobileStickyFooter>{actionBar}</MobileStickyFooter> : null}
    </div>
  );
};

export default VehicleForm;
