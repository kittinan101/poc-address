# Random Test Address Utilities

This project includes utilities to randomly select Thai addresses from `address-test.txt` for testing purposes.

## Available Tools

### 1. **TypeScript Utility Module** (`src/utils/randomAddress.ts`)

A utility module that can be imported into your React components or other TypeScript files.

#### Functions:

- **`getRandomTestAddress()`** - Returns a random address string
- **`getAllTestAddresses()`** - Returns all test addresses as an array
- **`getTestAddressByIndex(index)`** - Returns a specific address by index
- **`getTestAddressCount()`** - Returns the total number of test addresses

#### Usage Example:

```typescript
import { getRandomTestAddress } from '@/utils/randomAddress';

const randomAddress = getRandomTestAddress();
console.log(randomAddress);
// Output: "บ้านเลขที่ 146/55 อาคารไอ Ideo บางหว้า ภาษีเจริญ กทม 10160"
```

### 2. **UI Button in AddressForm**

The address form now includes a "🎲 Fill Random Test Address" button that automatically fills the full address field with a random test address.

**How to use:**
1. Navigate to the address form page
2. Click the "🎲 Fill Random Test Address" button
3. The form will automatically parse and fill in the address fields

### 3. **CLI Script** (`scripts/getRandomAddress.js`)

A command-line tool to quickly get random test addresses.

#### Usage:

```bash
# Get 1 random address (default)
node scripts/getRandomAddress.js

# Get 5 random addresses
node scripts/getRandomAddress.js 5

# Get 10 random addresses
node scripts/getRandomAddress.js 10
```

#### Example Output:

```
🎲 Random Test Address(es):

1. บ้านเลขที่ 146/55 อาคารไอ Ideo บางหว้า ภาษีเจริญ กทม 10160
2. บ้านเลขที่ 146/55 อาคารไอ Ideo กทม บางหว้า ภาษีเจริญ  10160
```

## Test Addresses

The test addresses are stored in `address-test.txt` and currently include **20 different address formats** covering:

### Bangkok Addresses (Formats 1-6, 10, 13, 15-16)
- With building names (Ideo, condos, towers)
- Different word orders
- With/without moo, soi, road
- Abbreviated formats (กทม, กทม., กรุงเทพฯ)
- Full format (กรุงเทพมหานคร)

### Provincial Addresses (Formats 7-9, 12, 14, 17-20)
- Chiang Mai (2 formats)
- Phuket
- Khon Kaen
- Nakhon Ratchasima
- Pattaya (Chonburi)
- Samut Prakan
- Ayutthaya
- Hat Yai (Songkhla)

### Special Formats
- English mixed format (Format 11)
- Abbreviated Thai formats (ม., ถ., ต., อ., จ.)
- Various house number formats (123/45, 88/1-2, etc.)

All addresses are real-world representative formats to thoroughly test the address parsing logic.

## Adding More Test Addresses

To add more test addresses:

1. Open `address-test.txt`
2. Add new addresses, one per line
3. Update the `TEST_ADDRESSES` array in `src/utils/randomAddress.ts` to match

## Integration with Address Form

The random address feature is integrated with the Thai Address Form's auto-parsing functionality. When you click the "Fill Random Test Address" button:

1. A random address is selected from the test data
2. The address is placed in the "Full Address" field
3. After 1 second (debounced), the form automatically parses the address
4. All fields (house number, province, district, sub-district, postal code) are auto-filled

This makes it easy to test the address parsing and autocomplete features!
