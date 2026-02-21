// Raw data structure from thailand-geography-json
export interface ThaiAddressData {
  id: number;
  provinceCode: number;
  provinceNameEn: string;
  provinceNameTh: string;
  districtCode: number;
  districtNameEn: string;
  districtNameTh: string;
  subdistrictCode: number;
  subdistrictNameEn: string;
  subdistrictNameTh: string;
  postalCode: number;
}

// Form data structure
export interface ThaiAddressFormData {
  fullAddress: string;
  houseNumber: string;
  moo: string;
  soi: string;
  road: string;
  tambon: string;
  amphoe: string;
  province: string;
  postalCode: string;
}

// Autocomplete option format
export interface AddressOption {
  value: string;
  label: string;
  code?: number;
  postalCode?: number;
}

// Form validation errors
export interface FormErrors {
  [key: string]: string;
}

// Validation rule structure
export interface ValidationRule {
  required?: boolean;
  pattern?: RegExp;
  minLength?: number;
  maxLength?: number;
  message: string;
}
