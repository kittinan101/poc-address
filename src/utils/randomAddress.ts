/**
 * Utility to get random test addresses from address-test.txt
 */

// Test addresses from address-test.txt (20 different formats)
const TEST_ADDRESSES = [
  // Format 1: With building name, Bangkok abbreviation
  'บ้านเลขที่ 146/55 อาคารไอ Ideo บางหว้า ภาษีเจริญ กทม 10160',
  
  // Format 2: Different order (province in middle)
  'บ้านเลขที่ 146/55 อาคารไอ Ideo กทม บางหว้า ภาษีเจริญ 10160',
  
  // Format 3: Full province name, with moo and soi
  'เลขที่ 123/45 หมู่ 5 ซอยสุขุมวิท 21 ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพมหานคร 10110',
  
  // Format 4: Condo building
  '88/234 คอนโดเดอะไพรม์ ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310',
  
  // Format 5: Tower building
  '456/12 Tower Building A ถนนสาทรเหนือ แขวงสีลม เขตบางรัก กทม 10500',
  
  // Format 6: Village (หมู่บ้าน)
  '99/88 หมู่บ้านเมืองทอง ถนนบรมราชชนนี แขวงบางบำหรุ เขตบางพลัด กรุงเทพมหานคร 10700',
  
  // Format 7: Provincial address (Chiang Mai)
  '234/67 หมู่ 3 ซอยสุเทพ 2 ถนนห้วยแก้ว ตำบลสุเทพ อำเภอเมืองเชียงใหม่ จังหวัดเชียงใหม่ 50200',
  
  // Format 8: Provincial address (Phuket)
  '789/1 ถนนราชดำเนิน ตำบลตลาดใหญ่ อำเภอเมืองภูเก็ต จังหวัดภูเก็ต 83000',
  
  // Format 9: Provincial address (Khon Kaen)
  '45/23 หมู่ 7 ตำบลในเมือง อำเภอเมืองขอนแก่น จังหวัดขอนแก่น 40000',
  
  // Format 10: Short format with abbreviations
  '567/89 อาคารสยามทาวเวอร์ สีลม บางรัก กทม. 10500',
  
  // Format 11: English mixed format
  '100/5 Building One Wireless Road Lumpini Pathumwan Bangkok 10330',
  
  // Format 12: Provincial with moo and road
  '321/11 ม. 12 ถ.เลี่ยงเมือง ต.หนองหอย อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50000',
  
  // Format 13: Bangkok with area name
  '55/123 ถนนพหลโยธิน จตุจักร กรุงเทพฯ 10900',
  
  // Format 14: Provincial full format (Nakhon Ratchasima)
  '188/76 หมู่ 9 ตำบลในเมือง อำเภอเมืองนครราชสีมา จังหวัดนครราชสีมา 30000',
  
  // Format 15: Bangkok residential area
  '777/55 หมู่บ้านพฤกษาวิลล์ ซอยรามคำแหง 164 ถนนรามคำแหง แขวงมีนบุรี เขตมีนบุรี กรุงเทพมหานคร 10510',
  
  // Format 16: Short format without building
  '22/33 ลาดพร้าว วังทองหลาง กทม 10310',
  
  // Format 17: Pattaya format
  '369/12 ถนนพัทยาสายสอง ต.หนองปรือ อ.บางละมุง จ.ชลบุรี 20150',
  
  // Format 18: Samut Prakan (near Bangkok)
  '456 ซ.สุขสวัสดิ์ ถ.สุขุมวิท ต.บางปูใหม่ อ.เมืองสมุทรปราการ จ.สมุทรปราการ 10280',
  
  // Format 19: Ayutthaya
  '199 หมู่ 5 ต.บ้านใหม่ อ.พระนครศรีอยุธยา จ.พระนครศรีอยุธยา 13000',
  
  // Format 20: Hat Yai, Songkhla
  '88/1-2 ถ.ทุ่งโฮเต็ล ต.หาดใหญ่ อ.หาดใหญ่ จ.สงขลา 90110',
];

/**
 * Get a random address from the test addresses
 * @returns A random test address string
 */
export function getRandomTestAddress(): string {
  const randomIndex = Math.floor(Math.random() * TEST_ADDRESSES.length);
  return TEST_ADDRESSES[randomIndex];
}

/**
 * Get all test addresses
 * @returns Array of all test addresses
 */
export function getAllTestAddresses(): string[] {
  return [...TEST_ADDRESSES];
}

/**
 * Get a specific test address by index
 * @param index - The index of the address to retrieve
 * @returns The test address at the specified index, or undefined if out of bounds
 */
export function getTestAddressByIndex(index: number): string | undefined {
  return TEST_ADDRESSES[index];
}

/**
 * Get the total number of test addresses
 * @returns The count of test addresses
 */
export function getTestAddressCount(): number {
  return TEST_ADDRESSES.length;
}
