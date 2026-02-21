import { useState, useEffect, useMemo } from 'react';
import type { ThaiAddressData, ThaiAddressFormData, AddressOption } from '@/types/address';

export function useThaiAddress(
  formData: ThaiAddressFormData,
  setFormData: React.Dispatch<React.SetStateAction<ThaiAddressFormData>>
) {
  const [addressData, setAddressData] = useState<ThaiAddressData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load address data on mount
  useEffect(() => {
    import('@/lib/thai-address-data.json')
      .then((module) => {
        setAddressData(module.default as ThaiAddressData[]);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load Thai address data:', err);
        setError('Failed to load address data. Please refresh the page.');
        setIsLoading(false);
      });
  }, []);

  // Get unique provinces
  const provinces = useMemo(() => {
    if (!addressData.length) return [];

    const uniqueProvinces = new Map<string, AddressOption>();
    addressData.forEach((item) => {
      if (!uniqueProvinces.has(item.provinceNameTh)) {
        uniqueProvinces.set(item.provinceNameTh, {
          value: item.provinceNameTh,
          label: item.provinceNameTh,
          code: item.provinceCode,
        });
      }
    });

    return Array.from(uniqueProvinces.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'th')
    );
  }, [addressData]);

  // Get districts for selected province
  const districts = useMemo(() => {
    if (!formData.province || !addressData.length) return [];

    const filtered = addressData.filter(
      (item) => item.provinceNameTh === formData.province
    );

    const uniqueDistricts = new Map<string, AddressOption>();
    filtered.forEach((item) => {
      if (!uniqueDistricts.has(item.districtNameTh)) {
        uniqueDistricts.set(item.districtNameTh, {
          value: item.districtNameTh,
          label: item.districtNameTh,
          code: item.districtCode,
        });
      }
    });

    return Array.from(uniqueDistricts.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'th')
    );
  }, [addressData, formData.province]);

  // Get subdistricts for selected province + district
  const subdistricts = useMemo(() => {
    if (!formData.province || !formData.amphoe || !addressData.length) return [];

    const filtered = addressData.filter(
      (item) =>
        item.provinceNameTh === formData.province &&
        item.districtNameTh === formData.amphoe
    );

    return filtered
      .map((item) => ({
        value: item.subdistrictNameTh,
        label: item.subdistrictNameTh,
        code: item.subdistrictCode,
        postalCode: item.postalCode,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'th'));
  }, [addressData, formData.province, formData.amphoe]);

  // Handle province selection (reset dependent fields)
  const handleProvinceSelect = (province: string) => {
    setFormData((prev) => ({
      ...prev,
      province,
      amphoe: '',
      tambon: '',
      postalCode: '',
    }));
  };

  // Handle district selection (reset dependent fields)
  const handleDistrictSelect = (amphoe: string) => {
    setFormData((prev) => ({
      ...prev,
      amphoe,
      tambon: '',
      postalCode: '',
    }));
  };

  // Handle subdistrict selection (auto-fill postal code)
  const handleSubdistrictSelect = (tambon: string) => {
    const subdistrictData = addressData.find(
      (item) =>
        item.provinceNameTh === formData.province &&
        item.districtNameTh === formData.amphoe &&
        item.subdistrictNameTh === tambon
    );

    setFormData((prev) => ({
      ...prev,
      tambon,
      postalCode: subdistrictData?.postalCode.toString() || '',
    }));
  };

  return {
    addressData,
    provinces,
    districts,
    subdistricts,
    handleProvinceSelect,
    handleDistrictSelect,
    handleSubdistrictSelect,
    isLoading,
    error,
  };
}
