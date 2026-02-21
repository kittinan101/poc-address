#!/usr/bin/env ts-node

/**
 * TypeScript CLI tool to get random test addresses
 * Usage: npx ts-node scripts/getRandomAddress.ts [count]
 */

import * as fs from 'fs';
import * as path from 'path';

// Read addresses from address-test.txt
const addressFilePath = path.join(__dirname, '..', 'address-test.txt');
const addresses = fs.readFileSync(addressFilePath, 'utf-8')
  .split('\n')
  .filter(line => {
    const trimmed = line.trim();
    // Filter out empty lines and comment lines (starting with #)
    return trimmed !== '' && !trimmed.startsWith('#');
  });

/**
 * Get random address(es)
 * @param count - Number of random addresses to return
 * @returns Array of random addresses
 */
function getRandomAddresses(count: number = 1): string[] {
  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * addresses.length);
    results.push(addresses[randomIndex]);
  }
  return results;
}

// Parse command line arguments
const args = process.argv.slice(2);
const count = args[0] ? parseInt(args[0], 10) : 1;

if (isNaN(count) || count < 1) {
  console.error('Error: Count must be a positive number');
  console.log('Usage: npx ts-node scripts/getRandomAddress.ts [count]');
  process.exit(1);
}

// Get and display random addresses
const randomAddresses = getRandomAddresses(count);

console.log('\n🎲 Random Test Address(es):\n');
randomAddresses.forEach((address, index) => {
  console.log(`${index + 1}. ${address}`);
});
console.log('');
