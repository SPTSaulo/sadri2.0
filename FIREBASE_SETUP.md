# Firebase Setup Instructions

## Overview

This document provides step-by-step instructions for configuring your Firebase project for the Sadri Couples PWA application.

## Prerequisites

- A Google account
- Access to [Firebase Console](https://console.firebase.google.com/)

## Step 1: Create Firebase Project

1. Navigate to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** (or select an existing project if you prefer)
3. Enter project name: `sadri-couples-app` (or your preferred name)
4. **Optional**: Enable Google Analytics (recommended for production monitoring)
5. Click **"Create project"** and wait for it to complete

## Step 2: Set Up Firestore Database

1. In your Firebase project, navigate to **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. **Select location**: Choose a location close to your users (e.g., `europe-west1` for Europe)
4. **Start mode**: Select **"Test mode"** for now (we'll add security rules later in Phase 7)
   - Test mode allows read/write access for 30 days
   - We'll implement proper security rules before deployment
5. Click **"Enable"**
6. Wait for the database to be created

## Step 3: Set Up Firebase Storage

1. Navigate to **"Build"** → **"Storage"**
2. Click **"Get started"**
3. **Security rules**: Start in **"Test mode"** (we'll add proper rules later)
4. **Storage location**: Use the same location as Firestore for consistency
5. Click **"Done"**

## Step 4: Register Web App and Get Configuration

1. In Firebase Console, click the **gear icon** (⚙️) → **"Project settings"**
2. Scroll down to **"Your apps"** section
3. Click the **Web icon** (`</>`) to add a web app
4. **App nickname**: Enter `Sadri PWA`
5. ✅ Check **"Also set up Firebase Hosting"** (we'll use this later)
6. Click **"Register app"**
7. **Copy the Firebase configuration object** - it will look like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "sadri-couples-app.firebaseapp.com",
  projectId: "sadri-couples-app",
  storageBucket: "sadri-couples-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
  measurementId: "G-XXXXXXXXXX"
};
```

## Step 5: Update Environment Files

Now you need to update the environment files with your actual Firebase configuration:

### 5.1 Update Development Environment

Open `src/environments/environment.development.ts` and replace the placeholder values:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: 'YOUR_ACTUAL_API_KEY',           // Replace this
    authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',  // Replace this
    projectId: 'YOUR_ACTUAL_PROJECT_ID',     // Replace this
    storageBucket: 'YOUR_PROJECT_ID.appspot.com',   // Replace this
    messagingSenderId: 'YOUR_SENDER_ID',     // Replace this
    appId: 'YOUR_APP_ID',                    // Replace this
    measurementId: 'YOUR_MEASUREMENT_ID'     // Replace this
  },
  coupleId: 'my-couple-id'  // Keep this as is (you can customize later)
};
```

### 5.2 Update Production Environment

Open `src/environments/environment.ts` and `src/environments/environment.prod.ts` with the same values.

**Note**: If you want separate Firebase projects for development and production (recommended), create two Firebase projects and use different configs.

## Step 6: Install Firebase CLI (Optional - for deployment)

If you want to deploy to Firebase Hosting later:

```bash
npm install -g firebase-tools
firebase login
firebase init
```

Select:
- ✅ Firestore
- ✅ Storage  
- ✅ Hosting

## Step 7: Verify Configuration

After updating your environment files, verify the configuration works:

```bash
ng serve
```

Check the browser console for any Firebase connection errors.

## Security Notes

⚠️ **Important Security Considerations**:

1. **Test Mode**: Firestore and Storage are currently in TEST MODE
   - This allows anyone to read/write your data
   - We'll add security rules in Phase 7 of the implementation
   - **Do not deploy to production in test mode!**

2. **API Keys**: Firebase API keys are safe to commit (they identify your project, not authenticate)
   - However, if you prefer to keep them private, uncomment the environment files in `.gitignore`

3. **CoupleId**: The hardcoded `coupleId` is used throughout the app
   - You can change `'my-couple-id'` to any string you prefer
   - This same ID will be used to filter all data in Firestore

## Next Steps

Once Firebase is configured:
1. ✅ Mark task 1.1 as complete
2. Continue with task 1.2: Install and configure AngularFire
3. Create initial data in Firestore (we'll do this in later tasks)

## Troubleshooting

### "Permission denied" errors
- Make sure Firestore and Storage are in test mode
- Check that the Firebase project is active
- Verify your API key is correct

### "Firebase not initialized" errors
- Ensure environment files are properly imported
- Check that AngularFire is configured in app.config.ts (task 1.2)

### Build errors
- Make sure all environment files have the same structure
- Verify there are no syntax errors in the configuration

## References

- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [AngularFire Documentation](https://github.com/angular/angularfire)
