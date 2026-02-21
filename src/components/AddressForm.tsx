'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useThaiAddress } from '@/hooks/useThaiAddress';
import { getRandomTestAddress } from '@/utils/randomAddress';
import { parseAddressWithAI, isAIParsingAvailable } from '@/services/aiAddressParser';
import { mapToMasterData } from '@/utils/addressMapper';
import type {
  ThaiAddressFormData,
  FormErrors,
  ValidationRule,
  AddressOption,
} from '@/types/address';

// Autocomplete Component
interface AutocompleteProps {
  label: string;
  value: string;
  options: AddressOption[];
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  required?: boolean;
}

function Autocomplete({
  label,
  value,
  options,
  onChange,
  onSelect,
  disabled,
  error,
  placeholder,
  required,
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter options based on input value
  const filteredOptions = useMemo(() => {
    if (!value) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(value.toLowerCase())
    );
  }, [options, value]);

  // Reset highlighted index when filtered options change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [filteredOptions]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen && filteredOptions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          onSelect(filteredOptions[highlightedIndex].value);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          if (filteredOptions.length > 0) {
            setIsOpen(true);
          }
        }}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        className={`
          w-full px-4 py-2 rounded-lg border transition-colors
          ${error
            ? 'border-red-500'
            : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-950 dark:focus:border-zinc-50'
          }
          ${disabled
            ? 'bg-zinc-100 dark:bg-zinc-900 opacity-60 cursor-not-allowed'
            : 'bg-white dark:bg-black'
          }
          focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50
          text-zinc-950 dark:text-zinc-50
        `}
      />

      {isOpen && filteredOptions.length > 0 && !disabled && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-lg max-h-60 overflow-auto"
        >
          {filteredOptions.map((option, index) => (
            <div
              key={option.value}
              onClick={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={`
                px-4 py-2 cursor-pointer transition-colors
                ${index === highlightedIndex
                  ? 'bg-zinc-100 dark:bg-zinc-900'
                  : ''
                }
                hover:bg-zinc-100 dark:hover:bg-zinc-900
                text-zinc-950 dark:text-zinc-50
              `}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

// Main AddressForm Component
export default function AddressForm() {
  // Form state
  const [formData, setFormData] = useState<ThaiAddressFormData>({
    fullAddress: '',
    houseNumber: '',
    moo: '',
    soi: '',
    road: '',
    tambon: '',
    amphoe: '',
    province: '',
    postalCode: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAIParsing, setIsAIParsing] = useState(false);
  const [aiError, setAiError] = useState<string>('');
  const [useAIParsing, setUseAIParsing] = useState(true); // Toggle AI parsing
  const aiAvailable = isAIParsingAvailable();

  // Thai address autocomplete hook
  const {
    addressData,
    provinces,
    districts,
    subdistricts,
    handleProvinceSelect,
    handleDistrictSelect,
    handleSubdistrictSelect,
    isLoading,
    error: loadError,
  } = useThaiAddress(formData, setFormData);

  // Parse full address and auto-fill fields
  const parseFullAddress = (fullAddress: string) => {
    if (!fullAddress.trim() || !addressData.length) return;

    // Reset all fields except fullAddress before parsing
    const updates: Partial<ThaiAddressFormData> = {
      houseNumber: '',
      moo: '',
      soi: '',
      road: '',
      tambon: '',
      amphoe: '',
      province: '',
      postalCode: '',
    };

    const text = fullAddress.trim();
    let searchText = text.toLowerCase();

    // Handle Bangkok abbreviations
    const bangkokAbbreviations = ['กทม', 'กทม.', 'bkk'];
    const hasBangkokAbbr = bangkokAbbreviations.some(abbr =>
      searchText.includes(abbr)
    );
    if (hasBangkokAbbr) {
      searchText = searchText.replace(/กทม\.?|bkk/gi, 'กรุงเทพมหานคร');
    }

    // Extract postal code (5 digits)
    const postalMatch = text.match(/\b(\d{5})\b/);
    if (postalMatch) {
      updates.postalCode = postalMatch[1];
    }

    // Extract house number (various patterns)
    // Pattern includes house number + optional building name
    const housePatterns = [
      // Pattern 1: บ้านเลขที่ 146/55 อาคารไอ Ideo บางหว้า
      // Captures: "146/55 อาคารไอ Ideo" (stops at known location keywords)
      /(?:เลขที่|บ้านเลขที่|House No\.?|No\.?)\s*([0-9/\-]+(?:\s+(?:อาคาร|ตึก|หมู่บ้าน|คอนโด|Building|Tower|Condo)[^หมู่ซอยถนนแขวงเขตตำบลอำเภอจังหวัด,]+)?)/i,
      // Pattern 2: บ้านเลขที่ 146/55 (just number)
      /(?:เลขที่|บ้านเลขที่|House No\.?|No\.?)\s*([0-9/\-]+)/i,
      // Pattern 3: Starting with number
      /^([0-9/\-]+)(?:\s|,)/,
    ];
    for (const pattern of housePatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        // Clean up - trim and remove trailing spaces before location keywords
        updates.houseNumber = match[1]
          .trim()
          .replace(/\s+(?=(?:หมู่|ซอย|ถนน|แขวง|เขต|ตำบล|อำเภอ|จังหวัด))/, '');
        break;
      }
    }

    // Extract moo/หมู่
    const mooMatch = text.match(/(?:หมู่|หมู่ที่|ม\.|Moo|M\.)\s*(\d{1,2})/i);
    if (mooMatch) {
      updates.moo = mooMatch[1];
    }

    // Extract soi/ซอย
    const soiMatch = text.match(/(?:ซอย|Soi|ซ\.)\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
    if (soiMatch) {
      updates.soi = soiMatch[1];
    }

    // Extract road/ถนน
    const roadMatch = text.match(/(?:ถนน|ถ\.|Road|Rd\.?)\s*([^\s,]+(?:\s+[^\s,]+)?)/i);
    if (roadMatch) {
      updates.road = roadMatch[1];
    }

    // Find matching address in database using multiple strategies

    // Strategy 1: Try exact match with all three components
    let matchedAddress = addressData.find((item) => {
      const provinceName = item.provinceNameTh.toLowerCase();
      const districtName = item.districtNameTh.toLowerCase();
      const subdistrictName = item.subdistrictNameTh.toLowerCase();

      // Check if all three are present in the text
      const hasProvince = searchText.includes(provinceName) ||
        searchText.includes(provinceName.replace('จังหวัด', '').trim());
      const hasDistrict = searchText.includes(districtName) ||
        searchText.includes(districtName.replace('เขต', '').replace('อำเภอ', '').trim());
      const hasSubdistrict = searchText.includes(subdistrictName) ||
        searchText.includes(subdistrictName.replace('แขวง', '').replace('ตำบล', '').trim());

      return hasProvince && hasDistrict && hasSubdistrict;
    });

    // Strategy 2: If postal code is found, try to match by postal code + any district/subdistrict
    if (!matchedAddress && updates.postalCode) {
      matchedAddress = addressData.find((item) => {
        if (item.postalCode.toString() !== updates.postalCode) return false;

        const districtName = item.districtNameTh.toLowerCase();
        const subdistrictName = item.subdistrictNameTh.toLowerCase();

        const hasDistrict = searchText.includes(districtName) ||
          searchText.includes(districtName.replace('เขต', '').replace('อำเภอ', '').trim());
        const hasSubdistrict = searchText.includes(subdistrictName) ||
          searchText.includes(subdistrictName.replace('แขวง', '').replace('ตำบล', '').trim());

        return hasDistrict || hasSubdistrict;
      });
    }

    // Strategy 3: Try matching district + subdistrict without province requirement
    if (!matchedAddress) {
      matchedAddress = addressData.find((item) => {
        const districtName = item.districtNameTh.toLowerCase();
        const subdistrictName = item.subdistrictNameTh.toLowerCase();

        const hasDistrict = searchText.includes(districtName) ||
          searchText.includes(districtName.replace('เขต', '').replace('อำเภอ', '').trim());
        const hasSubdistrict = searchText.includes(subdistrictName) ||
          searchText.includes(subdistrictName.replace('แขวง', '').replace('ตำบล', '').trim());

        return hasDistrict && hasSubdistrict;
      });
    }

    if (matchedAddress) {
      // Found match
      updates.province = matchedAddress.provinceNameTh;
      updates.amphoe = matchedAddress.districtNameTh;
      updates.tambon = matchedAddress.subdistrictNameTh;
      if (!updates.postalCode) {
        updates.postalCode = matchedAddress.postalCode.toString();
      }
    } else {
      // Try to find at least province
      const provinceMatch = addressData.find((item) => {
        const provinceName = item.provinceNameTh.toLowerCase();
        return searchText.includes(provinceName) ||
          searchText.includes(provinceName.replace('จังหวัด', '').trim());
      });

      if (provinceMatch) {
        updates.province = provinceMatch.provinceNameTh;
      }
    }

    // Update form data with all extracted values
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  // Auto-parse full address when it changes (debounced)
  useEffect(() => {
    // If full address is empty, clear all fields
    if (!formData.fullAddress.trim()) {
      setFormData((prev) => ({
        ...prev,
        houseNumber: '',
        moo: '',
        soi: '',
        road: '',
        tambon: '',
        amphoe: '',
        province: '',
        postalCode: '',
      }));
      setAiError('');
      return;
    }

    if (!addressData.length) return;

    const timer = setTimeout(async () => {
      // Use AI parsing if enabled and available
      if (useAIParsing && aiAvailable) {
        setIsAIParsing(true);
        setAiError('');

        const result = await parseAddressWithAI(formData.fullAddress);

        if (result.success && result.data) {
          // Map AI parsed data to master data for validation and accuracy
          const aiParsedFormData: Partial<ThaiAddressFormData> = {
            houseNumber: result.data.houseNumber,
            moo: result.data.moo,
            soi: result.data.soi,
            road: result.data.road,
            tambon: result.data.subdistrict,
            amphoe: result.data.district,
            province: result.data.province,
            postalCode: result.data.postalCode,
          };

          // Validate and map against master data
          const mappedData = mapToMasterData(aiParsedFormData, addressData);

          // Update form with mapped data (validated against master data)
          setFormData((prev) => ({
            ...prev,
            houseNumber: mappedData.houseNumber || '',
            moo: mappedData.moo || '',
            soi: mappedData.soi || '',
            road: mappedData.road || '',
            tambon: mappedData.tambon || '',
            amphoe: mappedData.amphoe || '',
            province: mappedData.province || '',
            postalCode: mappedData.postalCode || '',
          }));
        } else {
          setAiError(result.error || 'Failed to parse address with AI');
          // Fall back to regex parsing on AI failure
          parseFullAddress(formData.fullAddress);
        }

        setIsAIParsing(false);
      } else {
        // Use regex-based parsing
        parseFullAddress(formData.fullAddress);
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timer);
  }, [formData.fullAddress, addressData, useAIParsing, aiAvailable]);

  // Validation rules
  const validationRules: Record<
    keyof ThaiAddressFormData,
    ValidationRule[]
  > = {
    fullAddress: [],
    houseNumber: [
      { required: true, message: 'House number is required' },
      { pattern: /^[0-9/\-]+$/, message: 'Invalid house number format' },
    ],
    moo: [
      { pattern: /^[0-9]*$/, message: 'Moo must be numeric' },
      { maxLength: 2, message: 'Moo cannot exceed 2 digits' },
    ],
    soi: [],
    road: [],
    tambon: [{ required: true, message: 'Sub-district is required' }],
    amphoe: [{ required: true, message: 'District is required' }],
    province: [{ required: true, message: 'Province is required' }],
    postalCode: [
      { required: true, message: 'Postal code is required' },
      { pattern: /^[0-9]{5}$/, message: 'Postal code must be 5 digits' },
    ],
  };

  // Generic field change handler
  const handleFieldChange =
    (field: keyof ThaiAddressFormData) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
          });
        }
      };

  // Validate a single field
  const validateField = (
    field: keyof ThaiAddressFormData,
    value: string
  ): string | null => {
    const rules = validationRules[field];

    for (const rule of rules) {
      if (rule.required && !value.trim()) {
        return rule.message;
      }
      if (rule.pattern && value && !rule.pattern.test(value)) {
        return rule.message;
      }
      if (rule.minLength && value.length < rule.minLength) {
        return rule.message;
      }
      if (rule.maxLength && value.length > rule.maxLength) {
        return rule.message;
      }
    }

    return null;
  };

  // Validate entire form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    (Object.keys(formData) as Array<keyof ThaiAddressFormData>).forEach(
      (field) => {
        const error = validateField(field, formData[field]);
        if (error) {
          newErrors[field] = error;
        }
      }
    );

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      // Focus first error field
      const firstErrorField = Object.keys(errors)[0];
      const element = document.querySelector(
        `[name="${firstErrorField}"]`
      ) as HTMLInputElement;
      element?.focus();
      return;
    }

    setIsSubmitting(true);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Show success message
    setShowSuccess(true);
    setIsSubmitting(false);

    // Auto-hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);

    // Log form data (for demo purposes)
    console.log('Address saved:', formData);
  };

  // Handle filling random test address
  const handleFillRandomAddress = () => {
    const randomAddress = getRandomTestAddress();
    setFormData((prev) => ({ ...prev, fullAddress: randomAddress }));
  };

  if (loadError) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-500 rounded-lg">
        <p className="text-red-700 dark:text-red-300">{loadError}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-zinc-600 dark:text-zinc-400">
          Loading address data...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Success Message */}
      {showSuccess && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-950 border border-green-500 rounded-lg">
          <p className="text-green-700 dark:text-green-300 font-medium">
            Address saved successfully!
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Full Address */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Full Address
          </label>
          <textarea
            name="fullAddress"
            value={formData.fullAddress}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, fullAddress: e.target.value }));
              if (errors.fullAddress) {
                setErrors((prev) => {
                  const newErrors = { ...prev };
                  delete newErrors.fullAddress;
                  return newErrors;
                });
              }
            }}
            rows={3}
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-black focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 text-zinc-950 dark:text-zinc-50 transition-colors resize-none"
            placeholder="Enter full address in one field (optional)"
          />
          <button
            type="button"
            onClick={handleFillRandomAddress}
            className="mt-2 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-300 dark:border-zinc-700"
          >
            🎲 Fill Random Test Address
          </button>

          {/* AI Parsing Toggle */}
          <div className="mt-4 flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useAIParsing}
                onChange={(e) => setUseAIParsing(e.target.checked)}
                disabled={!aiAvailable}
                className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-zinc-50 focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 disabled:opacity-50"
              />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Use AI Parsing
              </span>
            </label>
            {isAIParsing && (
              <span className="text-sm text-zinc-600 dark:text-zinc-400 flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                AI is parsing...
              </span>
            )}
          </div>

          {/* AI Parsing Error */}
          {aiError && (
            <div className="mt-3 p-3 bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-lg">
              <p className="text-sm text-red-800 dark:text-red-200">
                <strong>AI Parsing Error:</strong> {aiError}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                {aiError.includes('API key') ? (
                  <>Set <code className="px-1 py-0.5 bg-red-100 dark:bg-red-900 rounded">ANTHROPIC_API_KEY</code> in .env.local and restart the server. Get your key from <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="underline">console.anthropic.com</a></>
                ) : (
                  'Falling back to pattern-based parsing...'
                )}
              </p>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-800"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white dark:bg-black text-zinc-500 dark:text-zinc-400">
              Or fill in detailed address below
            </span>
          </div>
        </div>

        {/* House Number */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            House Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="houseNumber"
            value={formData.houseNumber}
            onChange={handleFieldChange('houseNumber')}
            className={`
              w-full px-4 py-2 rounded-lg border transition-colors
              ${errors.houseNumber
                ? 'border-red-500'
                : 'border-zinc-300 dark:border-zinc-700'
              }
              bg-white dark:bg-black
              focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50
              text-zinc-950 dark:text-zinc-50
            `}
            placeholder="e.g., 123/45"
          />
          {errors.houseNumber && (
            <p className="mt-1 text-sm text-red-500">{errors.houseNumber}</p>
          )}
        </div>

        {/* Moo (Village) */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Moo (Village)
          </label>
          <input
            type="text"
            name="moo"
            value={formData.moo}
            onChange={handleFieldChange('moo')}
            className={`
              w-full px-4 py-2 rounded-lg border transition-colors
              ${errors.moo
                ? 'border-red-500'
                : 'border-zinc-300 dark:border-zinc-700'
              }
              bg-white dark:bg-black
              focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50
              text-zinc-950 dark:text-zinc-50
            `}
            placeholder="e.g., 5"
          />
          {errors.moo && (
            <p className="mt-1 text-sm text-red-500">{errors.moo}</p>
          )}
        </div>

        {/* Soi (Lane) */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Soi (Lane)
          </label>
          <input
            type="text"
            name="soi"
            value={formData.soi}
            onChange={handleFieldChange('soi')}
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-black focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 text-zinc-950 dark:text-zinc-50 transition-colors"
            placeholder="e.g., Sukhumvit 21"
          />
        </div>

        {/* Road */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Road
          </label>
          <input
            type="text"
            name="road"
            value={formData.road}
            onChange={handleFieldChange('road')}
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-black focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 text-zinc-950 dark:text-zinc-50 transition-colors"
            placeholder="e.g., Sukhumvit Road"
          />
        </div>

        {/* Province (Autocomplete) */}
        <Autocomplete
          label="Province"
          value={formData.province}
          options={provinces}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, province: value }))
          }
          onSelect={handleProvinceSelect}
          error={errors.province}
          placeholder="Select or type province"
          required
        />

        {/* Amphoe (District) - Autocomplete */}
        <Autocomplete
          label="Amphoe (District)"
          value={formData.amphoe}
          options={districts}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, amphoe: value }))
          }
          onSelect={handleDistrictSelect}
          disabled={!formData.province}
          error={errors.amphoe}
          placeholder="Select or type district"
          required
        />

        {/* Tambon (Sub-district) - Autocomplete */}
        <Autocomplete
          label="Tambon (Sub-district)"
          value={formData.tambon}
          options={subdistricts}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, tambon: value }))
          }
          onSelect={handleSubdistrictSelect}
          disabled={!formData.amphoe}
          error={errors.tambon}
          placeholder="Select or type sub-district"
          required
        />

        {/* Postal Code */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Postal Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="postalCode"
            value={formData.postalCode}
            onChange={handleFieldChange('postalCode')}
            className={`
              w-full px-4 py-2 rounded-lg border transition-colors
              ${errors.postalCode
                ? 'border-red-500'
                : 'border-zinc-300 dark:border-zinc-700'
              }
              bg-white dark:bg-black
              focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50
              text-zinc-950 dark:text-zinc-50
            `}
            placeholder="e.g., 10110"
            maxLength={5}
          />
          {errors.postalCode && (
            <p className="mt-1 text-sm text-red-500">{errors.postalCode}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 rounded-full bg-foreground text-background font-medium transition-colors hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : 'Save Address'}
        </button>
      </form>
    </div>
  );
}
