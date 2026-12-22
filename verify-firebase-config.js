#!/usr/bin/env node

/**
 * Firebase Configuration Verification Script
 * 
 * Run this script to verify your Firebase environment configuration is valid.
 * Usage: node verify-firebase-config.js
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_FIELDS = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId'
];

const ENVIRONMENT_FILES = [
  'src/environments/environment.development.ts',
  'src/environments/environment.ts',
  'src/environments/environment.prod.ts'
];

console.log('🔥 Firebase Configuration Verification\n');

let allValid = true;

ENVIRONMENT_FILES.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  
  console.log(`Checking: ${filePath}`);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`  ❌ File not found\n`);
    allValid = false;
    return;
  }
  
  const content = fs.readFileSync(fullPath, 'utf8');
  
  // Check for placeholder values
  if (content.includes('YOUR_API_KEY') || 
      content.includes('YOUR_PROJECT_ID') ||
      content.includes('YOUR_SENDER_ID')) {
    console.log(`  ⚠️  Contains placeholder values - needs to be updated\n`);
    allValid = false;
    return;
  }
  
  // Check for required fields
  let missingFields = [];
  REQUIRED_FIELDS.forEach(field => {
    if (!content.includes(`${field}:`)) {
      missingFields.push(field);
    }
  });
  
  if (missingFields.length > 0) {
    console.log(`  ❌ Missing fields: ${missingFields.join(', ')}\n`);
    allValid = false;
    return;
  }
  
  // Check for coupleId
  if (!content.includes('coupleId:')) {
    console.log(`  ⚠️  Missing coupleId field\n`);
    allValid = false;
    return;
  }
  
  console.log(`  ✅ Valid configuration\n`);
});

if (allValid) {
  console.log('✨ All environment files are properly configured!\n');
  console.log('Next steps:');
  console.log('1. Run: ng serve');
  console.log('2. Check browser console for Firebase connection');
  console.log('3. Continue with task 1.2: Install AngularFire\n');
  process.exit(0);
} else {
  console.log('❌ Some environment files need attention\n');
  console.log('Please update the placeholder values with your actual Firebase configuration.');
  console.log('See FIREBASE_SETUP.md for detailed instructions.\n');
  process.exit(1);
}
