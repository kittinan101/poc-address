/**
 * AI Address Parser Service
 * Uses Claude API (Anthropic) via Next.js API route to parse Thai addresses into structured format
 */

export interface ParsedAddress {
  houseNumber: string;
  moo: string;
  soi: string;
  road: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
}

export interface AIParseResponse {
  success: boolean;
  data?: ParsedAddress;
  error?: string;
}

/**
 * Parse Thai address using Claude API via Next.js API route
 * @param fullAddress - The full address text to parse
 * @returns Parsed address object with structured fields
 */
export async function parseAddressWithAI(
  fullAddress: string
): Promise<AIParseResponse> {
  try {
    if (!fullAddress || fullAddress.trim().length === 0) {
      return {
        success: false,
        error: 'Address text is required',
      };
    }

    // Call our Next.js API route (server-side proxy)
    const response = await fetch('/api/parse-address', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fullAddress }),
    });

    const data = await response.json();

    // Return the response from the API route
    return data;
  } catch (error) {
    console.error('AI address parsing error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Check if AI parsing is available
 * Note: Always returns true. The API route will handle whether the API key is configured.
 */
export function isAIParsingAvailable(): boolean {
  // Always return true - let the API route handle API key validation
  // This allows the UI to show the toggle, and errors will be displayed if key is not configured
  return true;
}
