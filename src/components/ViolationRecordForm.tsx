import React, { useState, useEffect } from 'react';
import { AlertTriangle, Tag, CarFront, Palette, FileText } from 'lucide-react';
import { Vehicle, Violation } from '../types';
import { formatLicensePlate } from '../lib/formatLicensePlate';
import { useI18n } from '../i18n/I18nProvider';
import { translateColorName } from '../i18n/translateColor';
import { useSuppressGhostClick } from '../hooks/useSuppressGhostClick';
import {
  AppFormMenuItem,
  AppFormSelect,
  AppFormStack,
  AppFormTextField,
} from './mui/AppForm';
import { mobileFieldClassName } from './mobile/mobileFormStyles';
import {
  desktopDropdownItemClassName,
  desktopDropdownPanelClassName,
  desktopDropdownSearchClassName,
  desktopFieldClassName,
  desktopLabelClassName,
  desktopPickerDisabledClassName,
  desktopPickerTriggerClassName,
  destructiveOutlinedButtonClassName,
  desktopSecondaryButtonClassName,
  desktopSuggestionPanelClassName,
  slideUpSecondaryActionButtonClassName,
  slideUpDestructiveActionButtonClassName,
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
  'Black', 'White', 'Silver', 'Gray', 'Red', 'Blue', 'Brown', 'Green', 
  'Beige', 'Gold', 'Orange', 'Yellow', 'Purple', 'Other'
];

const mobileFieldClass = mobileFieldClassName;

interface ViolationRecordFormProps {
  onSubmit: (violationData: {
    licensePlate: string;
    make?: string;
    model?: string;
    color?: string;
    notes?: string;
  }) => Promise<void>;
  onCancel: () => void;
  knownVehicles: Omit<Vehicle, 'id' | 'timeParked' | 'parkingSpotId'>[];
  violations: Violation[];
  variant?: 'default' | 'mobile';
  formId?: string;
  /** When false, parent renders submit/cancel (e.g. sticky footer). */
  showActions?: boolean;
}

const ViolationRecordForm: React.FC<ViolationRecordFormProps> = ({
  onSubmit,
  onCancel,
  knownVehicles,
  violations,
  variant = 'default',
  formId = 'violation-record-form',
  showActions = true,
}) => {
  const { t } = useI18n();
  const { isGhostClick } = useSuppressGhostClick();
  const [formData, setFormData] = useState({
    licensePlate: '',
    make: '',
    model: '',
    color: '',
    notes: '',
  });

  const [suggestions, setSuggestions] = useState<Array<{
    licensePlate: string;
    make?: string;
    model?: string;
    color?: string;
    contact?: string;
    source: 'vehicle' | 'violation';
  }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [showMakeDropdown, setShowMakeDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [makeSearch, setMakeSearch] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  const [colorSearch, setColorSearch] = useState('');
  const [filteredMakes, setFilteredMakes] = useState(carManufacturers);
  const [filteredModels, setFilteredModels] = useState<string[]>([]);
  const [filteredColors, setFilteredColors] = useState(carColors);

  const handleChange = (
    e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'licensePlate' && value.trim()) {
      // Get suggestions from both known vehicles and previous violations
      const vehicleSuggestions = knownVehicles
        .filter(v => v.licensePlate.toLowerCase().includes(value.toLowerCase()))
        .map(v => ({ ...v, source: 'vehicle' as const }));
      
      // Get unique violations by license plate
      const violationMap = new Map<string, Violation>();
      violations.forEach(v => {
        const key = v.licensePlate.toLowerCase();
        if (key.includes(value.toLowerCase())) {
          // Keep the most recent violation for each license plate
          if (!violationMap.has(key) || new Date(v.violationTime) > new Date(violationMap.get(key)!.violationTime)) {
            violationMap.set(key, v);
          }
        }
      });
      
      const violationSuggestions = Array.from(violationMap.values()).map(v => ({
        licensePlate: v.licensePlate,
        make: v.make,
        model: v.model,
        color: v.color,
        contact: v.contact,
        source: 'violation' as const,
      }));
      
      // Combine and deduplicate by license plate (prefer vehicle directory over violations)
      const combinedMap = new Map();
      violationSuggestions.forEach(v => combinedMap.set(v.licensePlate.toLowerCase(), v));
      vehicleSuggestions.forEach(v => combinedMap.set(v.licensePlate.toLowerCase(), v));
      
      setSuggestions(Array.from(combinedMap.values()));
    } else if (name === 'licensePlate') {
      setSuggestions([]);
    }
  };

  useEffect(() => {
    setShowMakeDropdown(false);
    setShowModelDropdown(false);
    setShowColorDropdown(false);
  }, []);

  const handleMakeClick = () => {
    if (isGhostClick()) return;
    setShowMakeDropdown(true);
    setShowModelDropdown(false);
    setShowColorDropdown(false);
    setMakeSearch('');
  };

  const handleModelClick = () => {
    if (isGhostClick()) return;
    if (formData.make) {
      setShowModelDropdown(true);
      setShowMakeDropdown(false);
      setShowColorDropdown(false);
      setModelSearch('');
    }
  };

  const handleColorClick = () => {
    if (isGhostClick()) return;
    setShowColorDropdown(true);
    setShowMakeDropdown(false);
    setShowModelDropdown(false);
    setColorSearch('');
  };

  const handleMakeSelect = (make: string) => {
    setFormData(prev => ({ ...prev, make, model: '' }));
    const models = carModels[make] || [];
    setAvailableModels(models);
    setFilteredModels(models);
    setShowMakeDropdown(false);
    setMakeSearch('');
  };

  const handleModelSelect = (model: string) => {
    setFormData(prev => ({ ...prev, model }));
    setShowModelDropdown(false);
    setModelSearch('');
  };

  const handleColorSelect = (color: string) => {
    setFormData(prev => ({ ...prev, color }));
    setShowColorDropdown(false);
    setColorSearch('');
  };

  useEffect(() => {
    const filtered = carManufacturers.filter(make => 
      make.toLowerCase().includes(makeSearch.toLowerCase())
    );
    setFilteredMakes(filtered.length > 0 ? filtered : carManufacturers);
  }, [makeSearch]);

  useEffect(() => {
    if (formData.make) {
      const models = carModels[formData.make] || [];
      const filtered = models.filter(model =>
        model.toLowerCase().includes(modelSearch.toLowerCase())
      );
      setFilteredModels(filtered.length > 0 ? filtered : models);
    }
  }, [modelSearch, formData.make]);

  useEffect(() => {
    const filtered = carColors.filter(color =>
      color.toLowerCase().includes(colorSearch.toLowerCase())
    );
    setFilteredColors(filtered.length > 0 ? filtered : carColors);
  }, [colorSearch]);

  const handleSuggestionClick = (suggestion: typeof suggestions[0]) => {
    const models = carModels[suggestion.make || ''] || [];
    setAvailableModels(models);
    setFilteredModels(models);
    
    setFormData({
      licensePlate: suggestion.licensePlate,
      make: suggestion.make || '',
      model: suggestion.model || '',
      color: suggestion.color || '',
      notes: '',
    });
    setSuggestions([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit({
        licensePlate: formatLicensePlate(formData.licensePlate),
        make: formData.make || undefined,
        model: formData.model || undefined,
        color: formData.color || undefined,
        notes: formData.notes || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.licensePlate.trim() !== '';
  const isMobile = variant === 'mobile';
  const fieldClass = isMobile ? mobileFieldClass : desktopFieldClassName;

  return (
    <div className="bg-primary">
      {!isMobile ? (
        <div className="border-b border-weak bg-primary px-4 py-4 text-primary">
          <h3 className="text-lg font-semibold flex items-center">
            <AlertTriangle className="mr-2 shrink-0" size={20} aria-hidden />
            {t('violationForm.title')}
          </h3>
          <p className="text-sm opacity-90 mt-0.5">{t('violationForm.subtitle')}</p>
        </div>
      ) : null}

      <form id={formId} onSubmit={handleSubmit} className={isMobile ? 'space-y-5 px-4 pb-4' : 'p-4'}>
        <div className="space-y-4">
          {isMobile ? (
            <div className="relative">
              <AppFormStack>
                <AppFormTextField
                  id="violation-license-plate"
                  name="licensePlate"
                  label={t('violationForm.licensePlate')}
                  value={formData.licensePlate}
                  onChange={handleChange}
                  placeholder={t('violationForm.licensePlatePlaceholder')}
                  required
                  slotProps={{ htmlInput: { style: { textTransform: 'uppercase' } } }}
                />
                <AppFormSelect
                  id="violation-make"
                  name="make"
                  label={t('vehicleForm.make')}
                  value={formData.make}
                  onChange={(e) => {
                    const make = e.target.value;
                    const models = carModels[make] || [];
                    setAvailableModels(models);
                    setFilteredModels(models);
                    setFormData((prev) => ({ ...prev, make, model: '' }));
                  }}
                >
                  <AppFormMenuItem value="">{t('violationForm.selectMake')}</AppFormMenuItem>
                  {carManufacturers.map((make) => (
                    <AppFormMenuItem key={make} value={make}>
                      {make}
                    </AppFormMenuItem>
                  ))}
                </AppFormSelect>
                <AppFormSelect
                  id="violation-model"
                  name="model"
                  label={t('vehicleForm.model')}
                  value={formData.model}
                  disabled={!formData.make}
                  onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                >
                  <AppFormMenuItem value="">
                    {formData.make ? t('violationForm.selectModel') : t('violationForm.selectMakeFirst')}
                  </AppFormMenuItem>
                  {filteredModels.map((model) => (
                    <AppFormMenuItem key={model} value={model}>
                      {model}
                    </AppFormMenuItem>
                  ))}
                </AppFormSelect>
                <AppFormSelect
                  id="violation-color"
                  name="color"
                  label={t('vehicleForm.color')}
                  value={formData.color}
                  onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                >
                  <AppFormMenuItem value="">{t('violationForm.selectColor')}</AppFormMenuItem>
                  {carColors.map((color) => (
                    <AppFormMenuItem key={color} value={color}>
                      {translateColorName(t, color)}
                    </AppFormMenuItem>
                  ))}
                </AppFormSelect>
                <AppFormTextField
                  id="violation-notes"
                  name="notes"
                  label={t('common.notes')}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder={t('violationForm.notesPlaceholder')}
                  multiline
                  minRows={3}
                />
              </AppFormStack>
              {suggestions.length > 0 ? (
                <div className={`${desktopSuggestionPanelClassName} mt-1`}>
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className="cursor-pointer p-2 active:bg-black/5 dark:active:bg-white/10"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-primary">
                          {formatLicensePlate(suggestion.licensePlate)}
                        </div>
                        <span className="rounded bg-tertiary px-2 py-0.5 text-xs text-secondary">
                          {suggestion.source === 'vehicle'
                            ? t('violationForm.sourceRegistered')
                            : t('violationForm.sourceViolation')}
                        </span>
                      </div>
                      {(suggestion.make || suggestion.model) && (
                        <div className="text-sm text-secondary">
                          {suggestion.make} {suggestion.model}{' '}
                          {suggestion.color && `(${suggestion.color})`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
          <div className="relative">
            <label className={desktopLabelClassName}>
              <Tag className="mr-2 inline" size={16} />
              {t('violationForm.licensePlate')} *
            </label>
            <input
              type="text"
              name="licensePlate"
              value={formData.licensePlate}
              onChange={handleChange}
              className={fieldClass}
              data-testid="app-form-field"
              placeholder={t('violationForm.licensePlatePlaceholder')}
              required
            />
            {suggestions.length > 0 && (
              <div className={desktopSuggestionPanelClassName}>
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className={desktopDropdownItemClassName}
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-primary">
                        {formatLicensePlate(suggestion.licensePlate)}
                      </div>
                      <span className="rounded bg-tertiary px-2 py-0.5 text-xs text-secondary">
                        {suggestion.source === 'vehicle'
                          ? t('violationForm.sourceRegistered')
                          : t('violationForm.sourceViolation')}
                      </span>
                    </div>
                    {(suggestion.make || suggestion.model) && (
                      <div className="text-sm text-secondary">
                        {suggestion.make} {suggestion.model} {suggestion.color && `(${suggestion.color})`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {!isMobile ? (
          <>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className={desktopLabelClassName}>
                <CarFront className="mr-2 inline" size={16} />
                {t('vehicleForm.make')}
              </label>
              <div className={desktopPickerTriggerClassName} onClick={handleMakeClick}>
                {formData.make || t('violationForm.selectMake')}
              </div>
              {showMakeDropdown && (
                <div className={`${desktopDropdownPanelClassName} top-full`}>
                  <div className="border-b border-weak p-2">
                    <input
                      type="text"
                      value={makeSearch}
                      onChange={(e) => setMakeSearch(e.target.value)}
                      className={desktopDropdownSearchClassName}
                      placeholder={t('violationForm.searchMake')}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredMakes.map((make) => (
                      <div
                        key={make}
                        className={desktopDropdownItemClassName}
                        onClick={() => handleMakeSelect(make)}
                      >
                        {make}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <label className={desktopLabelClassName}>{t('vehicleForm.model')}</label>
              <div
                className={formData.make ? desktopPickerTriggerClassName : desktopPickerDisabledClassName}
                onClick={handleModelClick}
              >
                {formData.model ||
                  (formData.make ? t('violationForm.selectModel') : t('violationForm.selectMakeFirst'))}
              </div>
              {showModelDropdown && formData.make && (
                <div className={`${desktopDropdownPanelClassName} top-full`}>
                  <div className="border-b border-weak p-2">
                    <input
                      type="text"
                      value={modelSearch}
                      onChange={(e) => setModelSearch(e.target.value)}
                      className={desktopDropdownSearchClassName}
                      placeholder={t('violationForm.searchModel')}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredModels.map((model) => (
                      <div
                        key={model}
                        className={desktopDropdownItemClassName}
                        onClick={() => handleModelSelect(model)}
                      >
                        {model}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <label className={desktopLabelClassName}>
              <Palette className="mr-2 inline" size={16} />
              {t('vehicleForm.color')}
            </label>
            <div className={desktopPickerTriggerClassName} onClick={handleColorClick}>
              {formData.color ? translateColorName(t, formData.color) : t('violationForm.selectColor')}
            </div>
            {showColorDropdown && (
              <div className={`${desktopDropdownPanelClassName} top-full`}>
                <div className="border-b border-weak p-2">
                  <input
                    type="text"
                    value={colorSearch}
                    onChange={(e) => setColorSearch(e.target.value)}
                    className={desktopDropdownSearchClassName}
                    placeholder={t('violationForm.searchColor')}
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {filteredColors.map((color) => (
                    <div
                      key={color}
                      className={desktopDropdownItemClassName}
                      onClick={() => handleColorSelect(color)}
                    >
                      {translateColorName(t, color)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className={desktopLabelClassName}>
              <FileText className="mr-2 inline" size={16} />
              {t('common.notes')}
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className={fieldClass}
              data-testid="app-form-field"
              placeholder={t('violationForm.notesPlaceholder')}
            />
          </div>
            </>
          ) : null}
          </div>
        
        {showActions ? (
          <div
            className={
              isMobile
                ? 'sticky bottom-0 -mx-4 mt-6 border-t border-weak bg-primary px-4 py-3'
                : 'mt-6 flex justify-end gap-2'
            }
          >
            <button
              type="button"
              onClick={onCancel}
              className={
                isMobile
                  ? `mb-2 w-full ${slideUpSecondaryActionButtonClassName}`
                  : desktopSecondaryButtonClassName
              }
              disabled={isSubmitting}
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className={
                isMobile
                  ? `w-full ${
                      isFormValid && !isSubmitting
                        ? slideUpDestructiveActionButtonClassName
                        : 'min-h-11 cursor-not-allowed rounded-xs border border-weak bg-tertiary text-base font-medium text-secondary'
                    }`
                  : isFormValid && !isSubmitting
                    ? destructiveOutlinedButtonClassName
                    : 'cursor-not-allowed rounded-xs border border-weak bg-tertiary px-4 py-2 text-sm text-secondary'
              }
            >
              {isSubmitting ? t('violationForm.recording') : t('violationForm.record')}
            </button>
          </div>
        ) : null}
      </form>
    </div>
  );
};

export default ViolationRecordForm;
