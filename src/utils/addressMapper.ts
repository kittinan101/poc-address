/**
 * Address Mapper Utility
 * Maps and validates AI-parsed addresses against master data (thai-address-data.json)
 */

import type { ThaiAddressData, ThaiAddressFormData } from '@/types/address';

/**
 * Normalize Thai province name to handle variations
 */
function normalizeProvinceName(name: string): string {
  const normalized = name.toLowerCase().trim();

  // Bangkok variations
  const bangkokVariations = [
    'กทม',
    'กทม.',
    'กรุงเทพฯ',
    'กรุงเทพ',
    'bangkok',
    'bkk',
  ];

  if (bangkokVariations.some((v) => normalized.includes(v))) {
    return 'กรุงเทพมหานคร';
  }

  // Remove common prefixes
  return normalized
    .replace(/^จังหวัด/, '')
    .replace(/^จ\./, '')
    .trim();
}

/**
 * Normalize district name to handle variations
 */
function normalizeDistrictName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/^อำเภอ/, '')
    .replace(/^อ\./, '')
    .replace(/^เขต/, '')
    .trim();
}

/**
 * Normalize subdistrict name to handle variations
 */
function normalizeSubdistrictName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/^ตำบล/, '')
    .replace(/^ต\./, '')
    .replace(/^แขวง/, '')
    .trim();
}

/**
 * Find best matching address from master data
 */
export function mapToMasterData(
  aiParsedData: Partial<ThaiAddressFormData>,
  masterData: ThaiAddressData[]
): Partial<ThaiAddressFormData> {
  if (!masterData || masterData.length === 0) {
    return aiParsedData;
  }

  const result = { ...aiParsedData };

  // Strategy 1: If postal code exists, use it as primary lookup
  if (aiParsedData.postalCode && aiParsedData.postalCode.length === 5) {
    const matchesByPostalCode = masterData.filter(
      (item) => item.postalCode.toString() === aiParsedData.postalCode
    );

    if (matchesByPostalCode.length > 0) {
      // Try to find best match with district/subdistrict if provided
      let bestMatch = matchesByPostalCode[0];

      if (aiParsedData.amphoe || aiParsedData.tambon) {
        const normalizedDistrict = aiParsedData.amphoe
          ? normalizeDistrictName(aiParsedData.amphoe)
          : '';
        const normalizedSubdistrict = aiParsedData.tambon
          ? normalizeSubdistrictName(aiParsedData.tambon)
          : '';

        const betterMatch = matchesByPostalCode.find((item) => {
          const itemDistrict = normalizeDistrictName(item.districtNameTh);
          const itemSubdistrict = normalizeSubdistrictName(
            item.subdistrictNameTh
          );

          const districtMatch =
            !normalizedDistrict ||
            itemDistrict.includes(normalizedDistrict) ||
            normalizedDistrict.includes(itemDistrict);
          const subdistrictMatch =
            !normalizedSubdistrict ||
            itemSubdistrict.includes(normalizedSubdistrict) ||
            normalizedSubdistrict.includes(itemSubdistrict);

          return districtMatch && subdistrictMatch;
        });

        if (betterMatch) {
          bestMatch = betterMatch;
        }
      }

      // Use master data values
      result.province = bestMatch.provinceNameTh;
      result.amphoe = bestMatch.districtNameTh;
      result.tambon = bestMatch.subdistrictNameTh;
      result.postalCode = bestMatch.postalCode.toString();

      return result;
    }
  }

  // Strategy 2: Match by province + district + subdistrict
  if (aiParsedData.province || aiParsedData.amphoe || aiParsedData.tambon) {
    const normalizedProvince = aiParsedData.province
      ? normalizeProvinceName(aiParsedData.province)
      : '';
    const normalizedDistrict = aiParsedData.amphoe
      ? normalizeDistrictName(aiParsedData.amphoe)
      : '';
    const normalizedSubdistrict = aiParsedData.tambon
      ? normalizeSubdistrictName(aiParsedData.tambon)
      : '';

    // Find exact or partial matches
    const matches = masterData.filter((item) => {
      const itemProvince = normalizeProvinceName(item.provinceNameTh);
      const itemDistrict = normalizeDistrictName(item.districtNameTh);
      const itemSubdistrict = normalizeSubdistrictName(item.subdistrictNameTh);

      const provinceMatch =
        !normalizedProvince ||
        itemProvince.includes(normalizedProvince) ||
        normalizedProvince.includes(itemProvince);

      const districtMatch =
        !normalizedDistrict ||
        itemDistrict.includes(normalizedDistrict) ||
        normalizedDistrict.includes(itemDistrict);

      const subdistrictMatch =
        !normalizedSubdistrict ||
        itemSubdistrict.includes(normalizedSubdistrict) ||
        normalizedSubdistrict.includes(itemSubdistrict);

      // Require at least 2 matches, or 1 match if only 1 field provided
      const matchCount = [provinceMatch, districtMatch, subdistrictMatch].filter(
        Boolean
      ).length;
      const providedCount = [
        normalizedProvince,
        normalizedDistrict,
        normalizedSubdistrict,
      ].filter(Boolean).length;

      return matchCount >= Math.min(2, providedCount);
    });

    if (matches.length > 0) {
      // Prefer matches with more fields matching
      const bestMatch = matches.reduce((best, current) => {
        const bestScore = scoreMatch(
          best,
          normalizedProvince,
          normalizedDistrict,
          normalizedSubdistrict
        );
        const currentScore = scoreMatch(
          current,
          normalizedProvince,
          normalizedDistrict,
          normalizedSubdistrict
        );
        return currentScore > bestScore ? current : best;
      });

      // Use master data values
      result.province = bestMatch.provinceNameTh;
      result.amphoe = bestMatch.districtNameTh;
      result.tambon = bestMatch.subdistrictNameTh;
      result.postalCode = bestMatch.postalCode.toString();

      return result;
    }
  }

  // Strategy 3: If only province is provided, try to match it
  if (aiParsedData.province && !aiParsedData.amphoe && !aiParsedData.tambon) {
    const normalizedProvince = normalizeProvinceName(aiParsedData.province);
    const match = masterData.find((item) => {
      const itemProvince = normalizeProvinceName(item.provinceNameTh);
      return (
        itemProvince.includes(normalizedProvince) ||
        normalizedProvince.includes(itemProvince)
      );
    });

    if (match) {
      result.province = match.provinceNameTh;
      // Don't fill other fields if we only matched province
    }
  }

  return result;
}

/**
 * Score a match based on how many fields match exactly
 */
function scoreMatch(
  item: ThaiAddressData,
  province: string,
  district: string,
  subdistrict: string
): number {
  let score = 0;

  const itemProvince = normalizeProvinceName(item.provinceNameTh);
  const itemDistrict = normalizeDistrictName(item.districtNameTh);
  const itemSubdistrict = normalizeSubdistrictName(item.subdistrictNameTh);

  // Exact matches worth more
  if (province && itemProvince === province) score += 3;
  else if (province && itemProvince.includes(province)) score += 2;
  else if (province && province.includes(itemProvince)) score += 1;

  if (district && itemDistrict === district) score += 3;
  else if (district && itemDistrict.includes(district)) score += 2;
  else if (district && district.includes(itemDistrict)) score += 1;

  if (subdistrict && itemSubdistrict === subdistrict) score += 3;
  else if (subdistrict && itemSubdistrict.includes(subdistrict)) score += 2;
  else if (subdistrict && subdistrict.includes(itemSubdistrict)) score += 1;

  return score;
}

/**
 * Validate if parsed address exists in master data
 */
export function validateAddress(
  formData: Partial<ThaiAddressFormData>,
  masterData: ThaiAddressData[]
): boolean {
  if (!formData.province || !formData.amphoe || !formData.tambon) {
    return false;
  }

  const normalizedProvince = normalizeProvinceName(formData.province);
  const normalizedDistrict = normalizeDistrictName(formData.amphoe);
  const normalizedSubdistrict = normalizeSubdistrictName(formData.tambon);

  const match = masterData.find((item) => {
    const itemProvince = normalizeProvinceName(item.provinceNameTh);
    const itemDistrict = normalizeDistrictName(item.districtNameTh);
    const itemSubdistrict = normalizeSubdistrictName(item.subdistrictNameTh);

    return (
      itemProvince === normalizedProvince &&
      itemDistrict === normalizedDistrict &&
      itemSubdistrict === normalizedSubdistrict
    );
  });
  console.log('match', match);
  return !!match;
}
