# AI Address Parsing Guide

This guide explains how to use the AI-powered address parsing feature in the POC Address application.

## Overview

The AI parsing feature uses Claude API (Anthropic) to intelligently parse Thai addresses from unstructured text into structured fields. This provides more accurate and flexible parsing compared to traditional regex-based methods.

## Features

- **Intelligent Parsing**: Uses Claude's language understanding to extract address components
- **Thai Language Support**: Optimized for Thai address formats and conventions
- **Automatic Fallback**: Falls back to regex-based parsing if AI parsing fails
- **Toggle Control**: Easy on/off toggle in the UI
- **Error Handling**: Clear error messages with automatic fallback

## Setup Instructions

### 1. Get Your Anthropic API Key

1. Visit [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy your API key (it starts with `sk-ant-...`)

### 2. Configure Environment Variables

1. Open the `.env.local` file in the project root
2. Replace `your_api_key_here` with your actual API key:

```bash
ANTHROPIC_API_KEY=sk-ant-api03-your-actual-key-here
```

**Important:** Use `ANTHROPIC_API_KEY` (server-side only), NOT `NEXT_PUBLIC_ANTHROPIC_API_KEY`. This keeps your API key secure on the server.

3. Save the file
4. Restart your development server:

```bash
npm run dev
```

## How It Works

### Parsing Process

1. **User Input**: Enter a full Thai address in the "Full Address" textarea
2. **Debounce**: The system waits 1 second after you stop typing
3. **AI Analysis**: If AI parsing is enabled:
   - Client sends address to Next.js API route (`/api/parse-address`)
   - Server-side API route calls Claude API (secure, no CORS issues)
   - Claude analyzes the text and extracts structured components
   - Returns JSON with parsed fields
4. **Master Data Mapping**: AI results are validated and mapped to master data
   - If postal code exists, lookup exact match in database (96,670 Thai addresses)
   - Validate province, district, subdistrict names against master data
   - Correct spelling variations and normalize names
   - Fill missing postal codes from matched records
5. **Auto-Fill**: The form fields are automatically filled with validated data
6. **Fallback**: If AI parsing fails, the system automatically falls back to regex-based parsing

**Architecture:**
```
Browser → Next.js API Route → Claude API → Master Data Mapping → Auto-fill Form
         (client)         (server proxy)      (validation)
```

This server-side approach provides better security by keeping your API key on the server and avoids CORS issues. The master data mapping ensures accuracy and consistency.

### Extracted Fields

The AI parser extracts the following fields:

- **houseNumber**: House/building number (e.g., "123", "45/6", "อาคารสยามทาวเวอร์")
- **moo**: Village number (just the number)
- **soi**: Soi/lane name or number
- **road**: Road name
- **subdistrict**: Sub-district/Tambon (ตำบล, แขวง)
- **district**: District/Amphoe (อำเภอ, เขต)
- **province**: Province (จังหวัด)
- **postalCode**: 5-digit postal code

### Master Data Mapping Strategies

After AI extraction, the system validates results against the master database:

**Strategy 1: Postal Code Lookup (Highest Priority)**
- If AI found a 5-digit postal code, search master data for matching records
- If district/subdistrict are also provided, find best match within postal code results
- Use master data values for province, district, subdistrict, and postal code
- **Example:** Postal code "10110" → Auto-fills correct district/subdistrict names

**Strategy 2: Geographic Matching**
- Match province + district + subdistrict combination
- Handles spelling variations (e.g., "กรุงเทพมหานคร" = "กทม" = "กรุงเทพฯ")
- Removes prefixes (e.g., "จังหวัด", "อำเภอ", "ตำบล")
- Uses fuzzy matching for partial names
- Scores matches and selects best result

**Strategy 3: Province Only**
- If only province is identified, validate against master data
- Normalizes Bangkok variations

**Benefits:**
- ✅ Corrects AI spelling mistakes
- ✅ Fills missing postal codes
- ✅ Ensures data consistency with master database
- ✅ Handles Thai language variations and abbreviations

## Usage

### Enable/Disable AI Parsing

1. Navigate to `/address` page
2. Look for the "Use AI Parsing" checkbox below the "Full Address" field
3. Check the box to enable AI parsing
4. Uncheck to use traditional regex-based parsing

### Testing AI Parsing

1. Click "🎲 Fill Random Test Address" button to load a sample address
2. The AI will automatically parse the address after 1 second
3. Watch as the form fields are populated
4. A loading spinner appears during parsing: "AI is parsing..."

### UI Indicators

**Loading State:**
```
☑ Use AI Parsing  ⟳ AI is parsing...
```

**API Key Not Configured:**
```
⚠️ AI Parsing Unavailable: Please set your Anthropic API key in .env.local
Get your API key from console.anthropic.com
```

**Parsing Error:**
```
AI Parsing Error: [error message]
Falling back to pattern-based parsing...
```

## API Details

### Endpoint

```
POST https://api.anthropic.com/v1/messages
```

### Model

```
claude-3-5-sonnet-20241022
```

### Request Format

The service sends a request with:
- Clear instructions for Thai address parsing
- The full address text to parse
- Structured JSON output format specification

### Response Format

```json
{
  "houseNumber": "123/45",
  "moo": "5",
  "soi": "สุขุมวิท 21",
  "road": "สุขุมวิท",
  "subdistrict": "คลองเตยเหนือ",
  "district": "วัฒนา",
  "province": "กรุงเทพมหานคร",
  "postalCode": "10110"
}
```

## Implementation Details

### API Route (Server-Side)

**Location:** `src/app/api/parse-address/route.ts`

**Purpose:** Server-side proxy for Claude API calls
- Handles POST requests with address data
- Validates API key from environment variables
- Calls Anthropic API securely
- Returns parsed address JSON or error messages
- Prevents CORS issues and keeps API key secure

### Service File (Client-Side)

**Location:** `src/services/aiAddressParser.ts`

**Key Functions:**
- `parseAddressWithAI(fullAddress)` - Calls Next.js API route
- `isAIParsingAvailable()` - Always returns true (API route handles validation)

### Address Mapper Utility

**Location:** `src/utils/addressMapper.ts`

**Key Functions:**
- `mapToMasterData(aiData, masterData)` - Validates and maps AI results to master data
- `validateAddress(formData, masterData)` - Checks if address exists in database
- `normalizeProvinceName()` - Handles Bangkok and province name variations
- `normalizeDistrictName()` - Removes district prefixes
- `normalizeSubdistrictName()` - Removes subdistrict prefixes

**Features:**
- 3-tier matching strategy (postal code → geographic → province)
- Fuzzy matching with scoring algorithm
- Thai language normalization
- Automatic postal code filling

### Component Integration

**Location:** `src/components/AddressForm.tsx`

**Key Features:**
- AI parsing toggle state management
- Loading state during API calls
- Error handling with fallback
- 1-second debounce on address input
- Smart error messages (API key vs other errors)
- Master data mapping after AI parsing
- Validated results auto-fill

## Cost Considerations

- Claude API charges per token (input + output)
- Each address parsing request uses approximately:
  - ~300 input tokens (prompt + address)
  - ~100 output tokens (JSON response)
- Estimated cost: ~$0.001-0.002 per address parse
- Total: Very minimal cost for typical usage

## Troubleshooting

### AI Parsing Not Working

1. **Check API Key**: Ensure `.env.local` has valid API key
2. **Restart Server**: After adding API key, restart dev server
3. **Check Console**: Open browser dev tools for error messages
4. **Toggle**: Try unchecking and re-checking "Use AI Parsing"

### API Key Invalid

Error: `API error: 401 - Invalid API key`

**Solution:**
- Verify your API key is correct in `.env.local`
- Ensure key starts with `sk-ant-`
- Check if key is active in Anthropic console

### Rate Limiting

Error: `API error: 429 - Rate limit exceeded`

**Solution:**
- Wait a few minutes before trying again
- Consider upgrading your Anthropic API plan
- Disable AI parsing temporarily and use regex-based parsing

### Network Errors

Error: `Failed to fetch` or `Network error`

**Solution:**
- Check your internet connection
- Verify Anthropic API is not blocked by firewall
- Try again after a few seconds

## Comparison: AI vs Regex Parsing

| Feature | AI Parsing | Regex Parsing |
|---------|------------|---------------|
| Accuracy | High - understands context | Medium - pattern matching |
| Flexibility | Very flexible with formats | Rigid patterns |
| Speed | ~1-2 seconds (API call) | Instant (client-side) |
| Cost | Minimal API costs | Free |
| Offline | No - requires internet | Yes - works offline |
| Thai Language | Excellent understanding | Good with known patterns |
| Complex Formats | Handles variations well | May miss edge cases |

## Best Practices

1. **Enable AI Parsing**: For production use with real user data
2. **Keep Regex Fallback**: Ensures parsing always works
3. **Monitor Costs**: Track API usage in Anthropic console
4. **Test Both**: Verify both AI and regex parsing work correctly
5. **Error Logging**: Check console logs for debugging

## Security Notes

- API key stored in `.env.local` (not committed to git)
- **Server-side only** - API key never exposed to browser (no `NEXT_PUBLIC_` prefix)
- API calls proxied through Next.js API route for security
- Never commit `.env.local` to version control
- Rotate API keys regularly
- Monitor usage in Anthropic console
- No CORS issues - all API calls happen server-side

## Future Enhancements

Potential improvements:
- Cache common addresses to reduce API calls
- Batch processing for multiple addresses
- Custom prompts for specific address formats
- A/B testing between AI and regex accuracy
- Server-side API calls for better security
- Support for English addresses

## Support

For issues or questions:
- Check Anthropic API documentation: [https://docs.anthropic.com/](https://docs.anthropic.com/)
- Review error messages in browser console
- Test with regex parsing to isolate AI-specific issues
