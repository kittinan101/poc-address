# Random Test Address Implementation Summary

## Overview
I've implemented a complete solution for randomly selecting Thai addresses from `address-test.txt` for testing purposes. The implementation includes multiple tools and utilities to make testing easy and convenient.

## What Was Created

### 1. **TypeScript Utility Module** 
**File:** `src/utils/randomAddress.ts`

A reusable utility module with the following functions:
- `getRandomTestAddress()` - Get a single random address
- `getAllTestAddresses()` - Get all test addresses
- `getTestAddressByIndex(index)` - Get a specific address by index
- `getTestAddressCount()` - Get the total count of addresses

### 2. **Enhanced Address Form**
**File:** `src/components/AddressForm.tsx`

Added a "🎲 Fill Random Test Address" button that:
- Randomly selects an address from the test data
- Fills it into the "Full Address" field
- Triggers the automatic address parsing (after 1 second debounce)
- Auto-fills all form fields (house number, province, district, sub-district, postal code)

### 3. **CLI Scripts**
**Files:** 
- `scripts/getRandomAddress.js` (JavaScript version)
- `scripts/getRandomAddress.ts` (TypeScript version)

Command-line tools to quickly generate random test addresses:

```bash
# JavaScript version
node scripts/getRandomAddress.js 5

# TypeScript version (if ts-node is installed)
npx ts-node scripts/getRandomAddress.ts 5
```

### 4. **Documentation**
**File:** `RANDOM_ADDRESS_GUIDE.md`

Comprehensive guide covering:
- All available tools and utilities
- Usage examples for each tool
- How to add more test addresses
- Integration details with the address form

## Current Test Addresses

The `address-test.txt` file contains **20 comprehensive Thai address formats**:

### Coverage:
- **Bangkok addresses** (10 formats): Various building types, word orders, abbreviations
- **Provincial addresses** (9 formats): Chiang Mai, Phuket, Khon Kaen, Nakhon Ratchasima, Pattaya, Samut Prakan, Ayutthaya, Hat Yai
- **Special formats** (1 format): English mixed format

### Format Variations:
- Different Bangkok abbreviations: กทม, กทม., กรุงเทพฯ, กรุงเทพมหานคร
- Building types: อาคาร, คอนโด, Tower, หมู่บ้าน
- Abbreviated formats: ม., ถ., ซ., ต., อ., จ.
- House number formats: 123/45, 88/1-2, 456, etc.
- With/without: moo (หมู่), soi (ซอย), road (ถนน)

These addresses thoroughly test the address parsing logic with real-world representative formats.

## How to Use

### In the UI (Easiest Method)
1. Navigate to `/address` page
2. Click the "🎲 Fill Random Test Address" button
3. Watch as the form automatically parses and fills all fields

### From Command Line
```bash
# Get 1 random address
node scripts/getRandomAddress.js

# Get 5 random addresses
node scripts/getRandomAddress.js 5
```

### In Your Code
```typescript
import { getRandomTestAddress } from '@/utils/randomAddress';

const testAddress = getRandomTestAddress();
console.log(testAddress);
```

## Adding More Test Addresses

To expand your test data:

1. **Add to `address-test.txt`:**
   - Open the file
   - Add new addresses (one per line)
   - Save the file

2. **Update the TypeScript utility:**
   - Open `src/utils/randomAddress.ts`
   - Update the `TEST_ADDRESSES` array with the new addresses
   - This ensures the UI button has access to all addresses

The CLI scripts automatically read from `address-test.txt`, so they'll pick up new addresses immediately.

## Benefits

✅ **Quick Testing** - No need to manually type addresses  
✅ **Consistent Test Data** - All tools use the same source  
✅ **Multiple Access Methods** - UI, CLI, and programmatic access  
✅ **Auto-parsing Verification** - Test the address parsing logic easily  
✅ **Easy to Extend** - Simple to add more test addresses  

## Example Workflow

1. Click "🎲 Fill Random Test Address" button
2. Wait 1 second for auto-parsing
3. Verify that all fields are correctly filled:
   - House Number: `146/55 อาคารไอ Ideo`
   - Province: `กรุงเทพมหานคร`
   - District: `ภาษีเจริญ`
   - Sub-district: `บางหว้า`
   - Postal Code: `10160`
4. Submit the form or make adjustments as needed

## Files Modified/Created

### Created:
- ✅ `src/utils/randomAddress.ts`
- ✅ `scripts/getRandomAddress.js`
- ✅ `scripts/getRandomAddress.ts`
- ✅ `RANDOM_ADDRESS_GUIDE.md`
- ✅ `IMPLEMENTATION_SUMMARY.md` (this file)

### Modified:
- ✅ `src/components/AddressForm.tsx` (added import, handler, and button)

## AI-Powered Address Parsing

### Overview
**NEW FEATURE:** The address form now supports AI-powered address parsing using Claude API (Anthropic) for more intelligent and accurate address extraction.

### What Was Added

#### 1. **Next.js API Route (Server-Side)**
**File:** `src/app/api/parse-address/route.ts`

Server-side API endpoint that:
- Receives address parsing requests from the client
- Securely calls Claude API with server-side API key
- Uses Claude Sonnet 4.5 model for language understanding
- Returns structured JSON with extracted address components
- Handles errors gracefully with detailed messages
- Prevents CORS issues and keeps API key secure

#### 2. **AI Parsing Service (Client-Side)**
**File:** `src/services/aiAddressParser.ts`

A service module that:
- Calls the Next.js API route (`/api/parse-address`)
- Returns parsed address data to the component
- Handles errors and network issues

**Key Functions:**
- `parseAddressWithAI(fullAddress)` - Parse address via API route
- `isAIParsingAvailable()` - Always returns true (API route handles validation)

#### 2.5. **Address Mapper Utility**
**File:** `src/utils/addressMapper.ts`

**NEW:** Validates and maps AI results against master data (96,670 Thai addresses):
- **Postal Code Lookup**: If AI finds postal code, lookup exact matches in master data
- **Geographic Matching**: Match province + district + subdistrict with fuzzy matching
- **Name Normalization**: Handles Bangkok variations, removes prefixes (จังหวัด, อำเภอ, etc.)
- **Auto-Fill Postal Codes**: Fills missing postal codes from matched records
- **Spelling Correction**: Corrects AI spelling mistakes against authoritative data

**Key Functions:**
- `mapToMasterData(aiData, masterData)` - Validates and corrects AI results
- `validateAddress(formData, masterData)` - Checks if address exists
- Normalization functions for Thai address components

**Benefits:**
- ✅ Ensures data consistency with master database
- ✅ Corrects AI spelling variations
- ✅ Fills missing postal codes automatically
- ✅ Handles Thai language variations

#### 3. **Environment Configuration**
**Files:** `.env.local` and `.env.example`

Environment variables for API key storage (server-side only):
```bash
ANTHROPIC_API_KEY=your_api_key_here
```

**Important:** Uses `ANTHROPIC_API_KEY` (not `NEXT_PUBLIC_*`) for server-side security.

#### 4. **Enhanced Form Component**
**File:** `src/components/AddressForm.tsx`

Added features:
- **AI Parsing Toggle** - Checkbox to enable/disable AI parsing
- **Loading Indicator** - Shows "AI is parsing..." with spinner
- **Error Handling** - Displays AI errors and falls back to regex parsing
- **API Key Warning** - Shows notice if API key not configured
- **State Management** - Manages AI parsing states (loading, error, toggle)

#### 4. **Comprehensive Documentation**
**File:** `AI_PARSING_GUIDE.md`

Complete guide covering:
- Setup instructions for getting Anthropic API key
- How AI parsing works
- Usage instructions
- API details and cost considerations
- Troubleshooting guide
- Comparison: AI vs Regex parsing

### How It Works

1. **User Input:** Type/paste address in "Full Address" field
2. **Debounce:** 1-second delay after typing stops
3. **AI Analysis:** If enabled:
   - Client sends address to Next.js API route (`/api/parse-address`)
   - API route calls Claude API from server (secure, no CORS)
   - Claude extracts structured components
   - Returns JSON with all fields
4. **Master Data Mapping:** AI results validated against database
   - Maps AI output to master data (96,670 records)
   - Corrects spelling variations
   - Fills missing postal codes
   - Ensures data consistency
5. **Auto-Fill:** Form fields populated with validated data
6. **Fallback:** If AI fails, automatically uses regex parsing

**Architecture:**
```
Browser → Next.js API Route → Claude API → Master Data Mapping → Form
        (client)         (server proxy)       (validation)
```

### Features

✅ **Intelligent Parsing** - Understands context and variations
✅ **Thai Language Optimized** - Trained on Thai address formats
✅ **Master Data Validation** - Validates against 96,670 Thai address records
✅ **Postal Code Auto-Fill** - Automatically fills postal codes from database
✅ **Spelling Correction** - Corrects AI mistakes against master data
✅ **Toggle Control** - Easy on/off in UI
✅ **Automatic Fallback** - Falls back to regex if AI fails
✅ **Error Handling** - Clear error messages
✅ **Loading States** - Visual feedback during parsing
✅ **Zero Configuration** - Works without API key (uses regex)

### Setup

1. Get API key from [console.anthropic.com](https://console.anthropic.com/)
2. Add to `.env.local` (server-side only):
   ```bash
   ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
   ```
3. Restart dev server: `npm run dev`
4. Navigate to `/address` and check "Use AI Parsing"

**Note:** The API key is now server-side only (no `NEXT_PUBLIC_` prefix) for better security.

### Comparison: AI vs Regex

| Feature | AI Parsing | Regex Parsing |
|---------|------------|---------------|
| **Accuracy** | High (context-aware) | Medium (pattern-based) |
| **Flexibility** | Very flexible | Rigid patterns |
| **Speed** | ~1-2 seconds | Instant |
| **Cost** | ~$0.001 per parse | Free |
| **Offline** | No | Yes |
| **Thai Support** | Excellent | Good |

### Cost

- Claude API: ~$0.001-0.002 per address
- Very minimal for typical usage
- Free tier available for testing

## Next Steps

Consider:
1. **Adding more diverse test addresses** with different formats and locations
2. **Creating a test suite** that uses these utilities for automated testing
3. **Adding edge cases** like addresses without buildings, different postal codes, etc.
4. **Implementing a "Clear Form" button** to reset between tests
5. **Caching AI results** to reduce API calls for common addresses
6. **A/B testing** to compare AI vs regex accuracy
7. **Server-side API calls** for better security (hide API key)

---

**Status:** ✅ Complete and Ready to Use

All tools are working and tested. Both regex-based and AI-powered parsing are fully implemented and functional.
