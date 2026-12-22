# Implementation Plan: Couples PWA Application

## Overview

This implementation plan breaks down the couples PWA application into discrete coding tasks organized into logical phases. The plan follows an incremental development approach: Firebase setup → core infrastructure → shared components → feature pages → integration and optimization.

**Important:** This is a personal-use PWA without authentication. The app uses a hardcoded coupleId from environment configuration, eliminating the need for login, user management, or authentication flows.

Each task builds on previous work to enable continuous testing and validation. The plan uses TypeScript throughout as specified in the design document.

## Tasks

### Phase 1: Project Setup and Firebase Configuration

- [x] 1.1 Configure Firebase project and environment files
  - Create Firebase project in Firebase Console
  - Set up Firestore database in test mode initially
  - Set up Firebase Storage with permissive rules for development
  - Create `src/environments/environment.ts` with Firebase config and hardcoded coupleId
  - Create `src/environments/environment.prod.ts` with production Firebase config and coupleId
  - Add coupleId constant (e.g., 'my-couple-id') to both environment files
  - Add Firebase configuration to `.gitignore` if needed
  - _Requirements: 1.1, 2.1_

- [x] 1.2 Install and configure AngularFire
  - Install @angular/fire package
  - Create `src/app/core/firebase/firebase.config.ts`
  - Configure Firebase providers (Firestore, Storage, Messaging)
  - Enable Firestore offline persistence with error handling
  - Register providers in `app.config.ts`
  - _Requirements: 1.1, 20.2, 20.3_

- [x] 1.3 Set up TypeScript models and interfaces
  - Create `src/app/core/models/couple.model.ts` with Couple interface
  - Create `src/app/core/models/shopping-item.model.ts` with ShoppingItem interface (no createdBy field)
  - Create `src/app/core/models/date-idea.model.ts` with DateIdea interface
  - Create `src/app/core/models/trip.model.ts` with Trip and Location interfaces
  - Create `src/app/core/models/photo.model.ts` with Photo interface
  - Create `src/app/core/models/expense.model.ts` with Expense and Balance interfaces
  - Create `src/app/core/models/key-date.model.ts` with KeyDate interface
  - Create `src/app/core/models/types.ts` with DateCategory, DateContext, ExpenseCategory type definitions
  - All models include: id, coupleId, createdAt, updatedAt (no createdBy/updatedBy)
  - _Requirements: 27.1, 27.2_

### Phase 2: Core Services Implementation

  - Create `src/app/core/services/couple.service.ts`
  - Inject environment configuration to get hardcoded coupleId
  - Implement couple signal loaded from Firestore using the hardcoded coupleId
  - Implement coupleId computed signal returning environment.coupleId
  - Implement loadCouple() to fetch couple document by hardcoded ID
  - Implement daysTogether computed signal using date-fns differenceInDays
  - Implement updateCoupleProfile() for name/photo updates
  - Use AngularFire docData() with toSignal() for reactive data
  - No authentication checks needed
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.5_

- [x] 2.2 Implement DateUtilsService for date calculations
  - Create `src/app/core/services/date-utils.service.ts`
  - Implement parseTimestamp() to convert Firestore Timestamp to Date
  - Implement formatDate() using date-fns format with Spanish locale
  - Implement formatDateRange() for trip date display
  - Implement daysBetween() for calculating day differences
  - Implement daysTogether() wrapper
  - Implement daysUntil() for countdowns
  - Implement parseISO() and toISOString() for date serialization
  - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.6_

- [x] 2.3 Implement GlobalErrorHandler for consistent error handling
  - Create `src/app/core/error/global-error-handler.ts`
  - Implement ErrorHandler interface
  - Map Firebase error codes to user-friendly Spanish messages
  - Show error toast notifications using Ionic ToastController
  - Log errors to console for debugging
  - Register in app.config.ts providers
  - _Requirements: 24.2, 24.3, 24.4_

- [x] 2.4 Implement NetworkService for offline detection
  - Create `src/app/core/services/network.service.ts`
  - Implement isOnline signal tracking navigator.onLine
  - Listen to window 'online' and 'offline' events
  - Provide readonly signal for components to check network status
  - _Requirements: 20.1, 20.5_

### Phase 3: Feature Services Implementation

- [x] 3.1 Implement ShoppingService for shopping list management
  - Create `src/app/features/home/services/shopping.service.ts`
  - Inject environment to get hardcoded coupleId
  - Implement items signal from Firestore real-time listener
  - Implement loading signal
  - Implement completedItems and pendingCount computed signals
  - Implement subscribeToItems() with Firestore query filtered by environment coupleId
  - Implement addItem() with coupleId, createdAt, updatedAt timestamps (no createdBy field)
  - Implement toggleComplete() to update completed field
  - Implement deleteItem() method
  - Handle Firestore errors with toast notifications
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 3.2 Implement DateIdeasService for leisure activities
  - Create `src/app/features/ocio/services/date-ideas.service.ts`
  - Inject environment to get hardcoded coupleId
  - Implement allIdeas signal from Firestore real-time listener
  - Implement filteredIdeas computed signal based on active filters
  - Implement loading signal
  - Implement subscribeToIdeas() with environment coupleId query
  - Implement addIdea() with category, context, title, icon, description
  - Implement filterByCategory() logic in computed signal
  - Implement filterByContext() logic in computed signal
  - Implement getRandomIdea() using Math.random() for roulette
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.2, 7.5_

- [x] 3.3 Implement TripService for travel memory management
  - Create `src/app/features/recuerdos/services/trip.service.ts`
  - Inject environment to get hardcoded coupleId
  - Implement trips signal from Firestore real-time listener
  - Implement selectedTrip signal
  - Implement loading signal
  - Implement subscribeToTrips() with environment coupleId query
  - Implement addTrip() with location (lat/lng), dates, title, description
  - Implement getTripById() to load single trip
  - Implement updateTrip() for denormalized field updates (photoCount, primaryPhotoUrl)
  - Implement deleteTrip() method
  - _Requirements: 9.2, 9.4, 10.1, 10.2, 10.3_

- [x] 3.4 Implement PhotoService for image upload and management
  - Create `src/app/features/recuerdos/services/photo.service.ts`
  - Inject environment to get hardcoded coupleId
  - Implement uploadProgress and uploading signals
  - Implement uploadPhoto() to Firebase Storage with path couples/{coupleId}/photos/{tripId}/
  - Implement compressImage() using canvas API for files > 2MB
  - Implement generateThumbnail() with max 400px dimension
  - Implement getPhotosForTrip() query from Firestore
  - Implement deletePhoto() to remove from Storage and Firestore
  - Update TripService denormalized fields after photo operations
  - Track upload progress with Storage uploadTask.on()
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 29.1, 29.2, 29.3, 29.4, 29.5_

- [x] 3.5 Implement ExpenseService for expense tracking and balance
  - Create `src/app/features/gastos/services/expense.service.ts`
  - Inject environment to get hardcoded coupleId
  - Implement expenses signal from Firestore real-time listener
  - Implement balance computed signal using calculateBalance()
  - Implement loading signal
  - Implement subscribeToExpenses() with environment coupleId query ordered by createdAt desc
  - Implement addExpense() with amount, category, description, paidBy
  - Implement calculateBalance() pure function: sum by paidBy, compute net difference
  - Implement settleDebts() to create settlement transaction with isSettlement flag
  - Format currency using Intl.NumberFormat with EUR locale
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 14.1, 14.2, 14.3, 14.4, 16.1, 16.2, 16.3_

- [ ]* 3.6 Implement NotificationService for push notifications
  - Create `src/app/core/services/notification.service.ts`
  - Implement permissionGranted and fcmToken signals
  - Implement requestPermission() using Notification API
  - Implement registerToken() to store FCM token in Firestore notification_tokens collection with coupleId
  - Implement listenForMessages() using onMessage from Firebase Messaging
  - Implement showInAppNotification() using Ionic toast
  - Handle permission denied and unsupported browsers gracefully
  - _Requirements: 22.1, 22.2, 22.6_

### Phase 4: Shared UI Components

- [x] 4.1 Create CoupleHeader component
  - Create `src/app/shared/components/couple-header/couple-header.component.ts`
  - Accept couple signal as input
  - Display partner names with "&" separator
  - Display couple photo with rounded styling (w-16 h-16 rounded-full)
  - Display days together counter with heart emoji
  - Use Tailwind gradient background (from-pink-50 to-purple-50)
  - Use generous padding and rounded-2xl styling
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 4.2 Create ShoppingCard component
  - Create `src/app/shared/components/shopping-card/shopping-card.component.ts`
  - Accept item signal as input
  - Output toggleComplete event with itemId
  - Display Ionic checkbox with completed state
  - Display description with line-through when completed
  - Display createdAt timestamp in small gray text (no createdBy name)
  - Use ion-card with rounded-xl and shadow-sm
  - Apply appropriate ARIA labels for accessibility
  - Ensure 44x44px touch target for checkbox
  - _Requirements: 4.3, 4.5, 17.6, 19.2, 25.2_

- [x] 4.3 Create DateIdeaCard component
  - Create `src/app/features/ocio/components/date-idea-card/date-idea-card.component.ts`
  - Accept idea signal as input
  - Display emoji icon at large size (text-5xl)
  - Display title and optional description
  - Use ion-card with rounded-2xl and shadow-md
  - Add hover:shadow-lg transition for desktop
  - Use text-center alignment and generous padding (p-6)
  - Ensure card is at least 44x44px for touch
  - _Requirements: 8.1, 8.2, 8.3, 19.2_

- [x] 4.4 Create TripCard component
  - Create `src/app/shared/components/trip-card/trip-card.component.ts`
  - Accept trip signal as input
  - Output tripSelected event with tripId
  - Display primary photo or placeholder with object-cover (h-48)
  - Display title, description, photo count with camera icon
  - Display formatted date range using DateUtilsService
  - Use ion-card with rounded-2xl, shadow-lg, overflow-hidden
  - Add click handler to emit tripSelected
  - Use thumbnail URL for performance
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 11.3_

- [x] 4.5 Create ExpenseCard component
  - Create `src/app/features/gastos/components/expense-card/expense-card.component.ts`
  - Accept expense and couple signals as inputs
  - Display category icon using Lucide icons (ShoppingCart, Film, UtensilsCrossed, Car, Receipt)
  - Display description and payer name
  - Display formatted amount in EUR using Intl.NumberFormat
  - Display formatted date using date-fns
  - Use ion-card with rounded-xl and shadow-sm
  - Use flex layout with items-center and gap-4
  - _Requirements: 15.1, 15.2, 15.3, 15.5_

- [x] 4.6 Create BalanceCard component
  - Create `src/app/features/gastos/components/balance-card/balance-card.component.ts`
  - Accept balance and couple signals as inputs
  - Output settleDebts event
  - Display celebration message when isBalanced is true
  - Display amount, owedBy/owedTo names when not balanced
  - Display "Saldar deudas" button (Ionic button with expand="block")
  - Use ion-card with gradient background (from-green-50 to-blue-50)
  - Use rounded-2xl and shadow-lg styling
  - Format currency with EUR symbol
  - _Requirements: 14.1, 14.3, 14.4, 14.5, 16.5_

- [x] 4.7 Create BottomNavigation component
  - Create `src/app/layout/bottom-navigation/bottom-navigation.component.ts`
  - Use ion-tabs with ion-tab-bar at slot="bottom"
  - Create four tabs: Inicio (home), Ocio (sparkles), Recuerdos (camera), Gastos (wallet)
  - Use Lucide icons for each tab
  - Set hrefs for each tab (/home, /ocio, /recuerdos, /gastos)
  - Add Spanish labels for each tab
  - Ensure 44x44px minimum touch targets
  - Style with h-16 for comfortable reach
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6_

- [x] 4.8 Create StoryViewer component with Swiper integration
  - Create `src/app/features/recuerdos/components/story-viewer/story-viewer.component.ts`
  - Accept photos signal and initialIndex as inputs
  - Output close event
  - Register Swiper web components in main.ts
  - Add CUSTOM_ELEMENTS_SCHEMA to component
  - Display progress bars at top showing current photo position
  - Use swiper-container with initialSlide and speed props
  - Create swiper-slide for each photo with full-screen image
  - Display optional caption at bottom in white text
  - Add close button (X) at top-right with white text
  - Handle slideChange event to update currentIndex signal
  - Use fixed inset-0 with bg-black z-50 for fullscreen
  - Support keyboard navigation with Swiper defaults
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

- [x] 4.9 Create TripMap component with MapLibre integration
  - Create `src/app/features/recuerdos/components/trip-map/trip-map.component.ts`
  - Accept trips signal as input
  - Lazy load maplibre-gl in ngAfterViewInit using dynamic import
  - Initialize Map with demo tiles or custom style
  - Add NavigationControl at top-right
  - Create effect to update markers when trips signal changes
  - Implement updateMarkers() to clear old markers and add new ones
  - Create Popup for each marker with trip title and description
  - Implement fitBounds() to zoom to show all trips
  - Use pink markers (#ec4899) for visual consistency
  - Dispose map in ngOnDestroy
  - Use w-full h-[300px] rounded-2xl for container
  - _Requirements: 9.1, 9.2, 9.3, 30.1, 30.2, 30.5_

### Phase 5: Feature Pages Implementation

- [x] 5.1 Implement HomePage with shopping list and key dates
  - Create `src/app/features/home/home.page.ts`
  - Inject ShoppingService and CoupleService
  - Display CoupleHeader component at top
  - Create "Fechas clave" card showing next key date with countdown
  - Display ShoppingCard components for all items
  - Add floating action button (bottom-right) to add items
  - Implement addItem() to show modal/alert for description input
  - Implement toggleComplete() handler calling ShoppingService
  - Subscribe to shopping items in ngOnInit (service uses environment coupleId)
  - Show loading spinner while loading
  - Display empty state when no items exist ("No hay artículos")
  - Use scrollable layout with generous spacing
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.4, 4.5, 4.6, 5.1, 24.1, 24.4_

- [x] 5.2 Implement OcioPage with categories, filters, and roulette
  - Create `src/app/features/ocio/ocio.page.ts`
  - Inject DateIdeasService
  - Create selectedCategory signal initialized to 'planes'
  - Create selectedContext signal for filter state
  - Create rouletteResult and rouletteSpinning signals
  - Display ion-segment for category tabs (Planes | Películas | Libros)
  - Display filter chips (ion-chip) for contexts (En casa | Fuera | Económico)
  - Display large circular "¡Girar Ruleta!" button with text-center
  - Implement spinRoulette() with 2-second animation then show result
  - Display DateIdeaCard components in grid below
  - Handle category change to filter ideas
  - Handle context chip toggle to filter ideas
  - Subscribe to date ideas in ngOnInit
  - Show empty state when no ideas match filters
  - Add CSS animation for roulette spinning (rotation with easing)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 8.1, 8.4, 26.2_

- [x] 5.3 Implement RecuerdosPage with map and trip cards
  - Create `src/app/features/recuerdos/recuerdos.page.ts`
  - Inject TripService and PhotoService
  - Create selectedTrip, selectedPhotos, showStoryViewer signals
  - Display TripMap component with trips signal
  - Display scrollable list of TripCard components below map
  - Implement openTripStory() to load trip and photos, show StoryViewer
  - Implement closeStoryViewer() handler
  - Subscribe to trips in ngOnInit
  - Show loading spinner while loading
  - Display empty state when no trips exist ("No hay viajes aún")
  - Conditionally render StoryViewer when showStoryViewer is true
  - Use viewChild for map container reference
  - Clean up map in ngOnDestroy
  - _Requirements: 9.1, 9.2, 9.3, 10.1, 10.3, 12.1, 24.1, 24.4_

- [x] 5.4 Implement GastosPage with balance and expense form
  - Create `src/app/features/gastos/gastos.page.ts`
  - Inject ExpenseService, CoupleService, FormBuilder
  - Create expenseForm with amount, category, description, paidBy controls
  - Add validators: required, min(0.01) for amount
  - Display BalanceCard at top with balance signal
  - Display collapsible expense form card
  - Create category select with icons for each category
  - Create "Pagado por" select with partner names from couple
  - Display ExpenseCard components for expense history
  - Implement addExpense() to validate and submit form
  - Implement settleDebts() with confirmation dialog
  - Subscribe to expenses in ngOnInit
  - Reset form after successful submission
  - Show validation errors inline
  - Display loading spinner and empty state
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 14.1, 15.1, 15.2, 15.4, 16.4, 16.5, 23.1, 23.2, 23.3, 23.4, 23.5, 23.6_

### Phase 6: Routing and Navigation

- [x] 6.1 Configure application routes with lazy loading
  - Update `src/app/app.routes.ts`
  - Add route: '' redirects to '/home'
  - Add route: '/home' with lazy-loaded HomePage (no auth guard needed)
  - Add route: '/ocio' with lazy-loaded OcioPage
  - Add route: '/recuerdos' with lazy-loaded RecuerdosPage
  - Add route: '/gastos' with lazy-loaded GastosPage
  - Add route: '**' redirects to '/home' (404 fallback)
  - Verify lazy loading with loadComponent() syntax
  - No authentication guards needed - this is a personal-use app
  - _Requirements: 18.1, 18.2, 18.4, 18.5_

- [x] 6.2 Integrate BottomNavigation into main app layout
  - Update `src/app/app.ts` to include BottomNavigation component
  - Position BottomNavigation to appear on all pages
  - Ensure navigation persists across route changes
  - Test active state highlighting for current route
  - Verify touch targets and accessibility
  - _Requirements: 17.1, 17.2, 17.3, 17.4_

### Phase 7: Firebase Security Rules

- [x] 7.1 Implement Firestore Security Rules for personal use
  - Create or update `firestore.rules` file
  - Implement simple rules allowing read/write access to data with matching coupleId
  - Create rules for couples collection: allow read/write for documents matching environment coupleId
  - Create rules for shopping_items: allow read/write where data.coupleId == request.resource.data.coupleId
  - Create rules for date_ideas: allow read/write where data.coupleId == request.resource.data.coupleId
  - Create rules for trips: allow read/write where data.coupleId == request.resource.data.coupleId
  - Create rules for photos: allow read/write where data.coupleId == request.resource.data.coupleId
  - Create rules for expenses: allow read/write where data.coupleId == request.resource.data.coupleId, amount > 0
  - Create rules for key_dates: allow read/write where data.coupleId == request.resource.data.coupleId
  - Create rules for notification_tokens: allow read/write where data.coupleId == request.resource.data.coupleId
  - Note: For development, can use test mode (allow read, write: if true) and tighten later
  - Deploy rules using `firebase deploy --only firestore:rules`
  - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_

- [x] 7.2 Implement Firebase Storage Security Rules for personal use
  - Create or update `storage.rules` file
  - Implement simple rules allowing read/write to paths containing the coupleId
  - Create rules for couples/{coupleId}/photos/{tripId}/{photoId}: allow read/write
  - Add size limit validation: max 10MB for photos
  - Add content type validation: image/* only
  - Create rules for couples/{coupleId}/profile/{filename}: allow read/write
  - Add size limit validation: max 5MB for profile photos
  - Note: For development, can use test mode (allow read, write: if true) and tighten later
  - Deploy rules using `firebase deploy --only storage`
  - _Requirements: 21.1, 21.2, 21.3, 21.5_

### Phase 8: PWA and Offline Support

- [x] 8.1 Configure Angular Service Worker
  - Verify `ngsw-config.json` exists and is configured
  - Configure "app" asset group with prefetch strategy for core files
  - Configure "assets" asset group with lazy strategy for images
  - Configure "api-firestore" data group with freshness strategy, 1h maxAge
  - Set appropriate cache sizes (maxSize: 100 for API responses)
  - Register service worker in app.config.ts for production builds
  - _Requirements: 20.1, 20.2_

- [x] 8.2 Create Web App Manifest for PWA
  - Verify `public/manifest.webmanifest` exists
  - Configure name: "Sadri - App para Parejas"
  - Configure short_name: "Sadri"
  - Configure display: "standalone"
  - Configure theme_color: "#ec4899" (pink from design)
  - Configure background_color: "#ffffff"
  - Configure icons array with multiple sizes (72px to 512px)
  - Set start_url: "/"
  - Set orientation: "portrait"
  - Link manifest in index.html
  - _Requirements: 20.1_

- [ ]* 8.3 Add offline state indicator
  - Create offline banner component
  - Use NetworkService isOnline signal
  - Display banner at top when offline with message "Sin conexión"
  - Style with subtle orange/yellow background
  - Hide when online
  - Test offline behavior in browser DevTools
  - _Requirements: 20.4, 20.5_

### Phase 9: Styling and Design System

- [x] 9.1 Configure Tailwind CSS with custom theme
  - Verify `tailwind.config.js` exists
  - Extend theme with primary colors (pink shades 50-900, #ec4899 as 500)
  - Extend theme with secondary colors (purple shades 50-900, #8b5cf6 as 500)
  - Add custom border radius values (2xl: 1rem, 3xl: 1.5rem)
  - Add custom box shadows (card, card-hover)
  - Configure content paths to include all Angular templates
  - _Requirements: 19.4_

- [x] 9.2 Configure Ionic theme variables
  - Update `src/theme/variables.css`
  - Set --ion-color-primary to #ec4899 with RGB and contrast variants
  - Set --ion-font-family to system font stack
  - Set --ion-touch-target-min to 44px
  - Define custom CSS variables for spacing scale (xs, sm, md, lg, xl)
  - Define custom CSS variables for border radius (sm, md, lg)
  - Add dark mode variables if needed (future enhancement)
  - _Requirements: 19.2, 19.4_

- [x] 9.3 Implement reduced motion accessibility support
  - Add CSS media query for prefers-reduced-motion
  - Disable non-essential animations when reduced motion is preferred
  - Set animation-duration to 0.01ms for all elements
  - Set transition-duration to 0.01ms for all elements
  - Limit animation-iteration-count to 1
  - Test with browser accessibility settings
  - _Requirements: 25.5, 26.6_

### Phase 10: Testing and Validation

- [ ]* 10.1 Write unit tests for core services
  - Test CoupleService: loading couple data with hardcoded coupleId, daysTogether calculation
  - Test DateUtilsService: date parsing, formatting, round-trip property
  - Test ExpenseService: calculateBalance() with various expense combinations
  - Test balance calculation edge cases (equal amounts, single payer, multiple expenses)
  - Use Vitest with Angular testing utilities
  - Mock Firebase dependencies
  - _Requirements: Testing strategy from design document_

- [ ]* 10.2 Write unit tests for utility functions
  - Test DateUtilsService.roundTripPreservesDate() property
  - Test currency formatting with various amounts
  - Test date range formatting with different date spans
  - Test daysBetween() with same day, adjacent days, month boundaries
  - Test getRandomIdea() returns items from input array
  - Verify null safety in all utility functions
  - _Requirements: 28.5_

- [ ]* 10.3 Write component behavior tests
  - Test HomePage: subscribes to items on init, calls toggleComplete
  - Test OcioPage: category filtering, context filtering, roulette selection
  - Test GastosPage: form validation, addExpense, settleDebts confirmation
  - Test ShoppingCard: emits toggleComplete with correct itemId
  - Test BalanceCard: displays correct messages, emits settleDebts
  - Mock service dependencies
  - Focus on behavior, not rendering
  - _Requirements: Testing strategy from design document_

- [ ]* 10.4 Perform accessibility testing
  - Test keyboard navigation through all pages
  - Verify all interactive elements are keyboard accessible
  - Test with screen reader (VoiceOver or NVDA)
  - Verify ARIA labels on icon-only buttons
  - Check color contrast with browser DevTools (min 4.5:1)
  - Test with browser zoom at 200%
  - Verify focus indicators are visible on all interactive elements
  - Test with reduced motion enabled
  - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7, 25.8_

### Phase 11: Cloud Functions for Notifications (Optional)

- [ ]* 11.1 Set up Firebase Cloud Functions project
  - Initialize Cloud Functions in Firebase project
  - Install firebase-functions and firebase-admin packages
  - Configure TypeScript for Cloud Functions
  - Set up deployment scripts
  - _Requirements: 22.1, 22.3_

- [ ]* 11.2 Implement notification triggers
  - Create onShoppingItemCreated trigger to send notification
  - Create onExpenseCreated trigger to send notification
  - Create onKeyDateReminder scheduled function (7 days before)
  - Create onPhotoAdded trigger to send notification
  - Query notification_tokens collection to get FCM token for the couple
  - Send notification using admin.messaging().send()
  - Handle missing tokens gracefully
  - Deploy functions using `firebase deploy --only functions`
  - _Requirements: 22.3, 22.4, 22.5_

### Phase 12: Production Build and Deployment

- [x] 12.1 Optimize production build
  - Run `ng build --configuration production`
  - Verify AOT compilation succeeds
  - Check bundle sizes with --stats-json
  - Verify tree-shaking removed unused code
  - Test service worker generation
  - Verify source maps are excluded from production
  - _Requirements: Design document deployment section_

- [x] 12.2 Configure Firebase Hosting
  - Run `firebase init hosting` if not initialized
  - Update `firebase.json` with correct public directory (dist/sadri2.0/browser)
  - Add rewrite rule for SPA: all routes to /index.html
  - Configure cache headers for static assets (max-age=31536000, immutable)
  - Configure cache headers for service worker (no-cache)
  - Configure cache headers for index.html (no-cache)
  - _Requirements: Design document deployment section_

- [x] 12.3 Deploy to Firebase Hosting
  - Deploy application: `firebase deploy --only hosting`
  - Deploy Firestore rules: `firebase deploy --only firestore:rules`
  - Deploy Storage rules: `firebase deploy --only storage`
  - Verify deployment URL is accessible
  - Test PWA installation on mobile device
  - Verify offline functionality works
  - Test authentication flow in production
  - _Requirements: Design document deployment section_

- [x] 12.4 Final verification checkpoint
  - Test all four main pages (Inicio, Ocio, Recuerdos, Gastos)
  - Verify bottom navigation works correctly
  - Test shopping list add/toggle/display
  - Test date ideas filtering and roulette
  - Test trip display and story viewer
  - Test expense tracking and balance calculation
  - Verify Firebase Security Rules are enforced (coupleId matching)
  - Test on multiple mobile devices and browsers
  - Verify accessibility with screen reader
  - Check Lighthouse PWA score (target >90)
  - Verify app works without authentication/login
  - _Requirements: All requirements_

## Notes

### Implementation Strategy

This task list follows an **incremental build approach**:

1. **Phase 1-2**: Establish foundation (Firebase, models, core services without auth)
2. **Phase 3**: Build feature-specific services with business logic
3. **Phase 4**: Create reusable UI components
4. **Phase 5**: Assemble feature pages using components and services
5. **Phase 6**: Wire routing and navigation (no auth guards)
6. **Phase 7**: Secure with simplified Firebase rules
7. **Phase 8**: Enable PWA capabilities
8. **Phase 9**: Polish visual design
9. **Phase 10**: Validate with tests
10. **Phase 11**: Add optional enhancements (notifications)
11. **Phase 12**: Deploy to production

### Authentication-Free Architecture

This application is designed for **personal use without authentication**:
- No login/logout functionality
- No user management or authentication state
- Uses a hardcoded `coupleId` from environment configuration
- All services inject environment configuration to get the coupleId
- Simplified Firebase Security Rules based on coupleId matching
- No `createdBy` or `updatedBy` fields in data models
- Direct access to all features from app start

### Task Marking Convention

- **Unmarked tasks**: Required for MVP functionality
- **Tasks marked with `*`**: Optional enhancements that can be skipped for faster delivery

### Testing Notes

Most tasks in this application involve **UI rendering, Firebase integration, and configuration** which are best tested through:
- Integration testing with representative examples (1-3 test cases)
- Manual testing on mobile devices
- Accessibility testing with assistive technologies

**Property-based testing is NOT recommended** for this application because:
- Most features are presentational UI components
- External services (Firebase) don't benefit from PBT
- Configuration and setup are one-time operations

**Unit tests ARE recommended** for:
- Pure calculation functions (balance calculation, date utilities)
- Business logic in services (filtering, roulette selection)
- Form validation rules

### TypeScript Implementation

All code uses **TypeScript** as the implementation language per the design document:
- Strict TypeScript mode enabled
- Explicit interfaces for all models
- No implicit `any` types
- Strong typing throughout services and components
- Models include: id, coupleId, createdAt, updatedAt (no user-related fields)

### Environment Configuration

The application uses environment files to configure the hardcoded coupleId:
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  coupleId: 'my-couple-id', // Hardcoded couple identifier
  firebase: {
    // Firebase configuration
  }
};
```

All services that need the coupleId inject the environment configuration rather than getting it from authentication state.

### Requirements Coverage

Every task explicitly references the requirements it implements using the notation `_Requirements: X.Y_`. This ensures full traceability from requirements through design to implementation tasks.

### Verification Steps

Each checkpoint task includes explicit verification steps:
- Test user flows end-to-end
- Verify Firebase security rules prevent unauthorized access (wrong coupleId)
- Check mobile responsiveness
- Validate accessibility compliance
- Measure performance metrics
- Confirm app starts directly without login screen

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1.1", "1.3"]
    },
    {
      "id": 1,
      "tasks": ["1.2", "2.1", "2.2", "2.3", "2.4"]
    },
    {
      "id": 2,
      "tasks": ["3.1", "3.2", "3.3"]
    },
    {
      "id": 3,
      "tasks": ["3.4", "3.5", "3.6", "4.1", "4.2", "4.3", "4.5", "4.7", "9.1", "9.2"]
    },
    {
      "id": 4,
      "tasks": ["4.4", "4.6", "4.8", "4.9", "5.1", "9.3"]
    },
    {
      "id": 5,
      "tasks": ["5.2", "5.3"]
    },
    {
      "id": 6,
      "tasks": ["5.4", "6.1"]
    },
    {
      "id": 7,
      "tasks": ["6.2", "7.1", "7.2", "8.1", "8.2"]
    },
    {
      "id": 8,
      "tasks": ["8.3", "10.1", "10.2", "10.3", "11.1"]
    },
    {
      "id": 9,
      "tasks": ["10.4", "11.2", "12.1"]
    },
    {
      "id": 10,
      "tasks": ["12.2", "12.3"]
    },
    {
      "id": 11,
      "tasks": ["12.4"]
    }
  ]
}
```

### Dependency Graph Explanation

**Wave 0 (Foundation)**: Firebase configuration and TypeScript models - no dependencies

**Wave 1 (Core Infrastructure)**: AngularFire setup and core services without authentication

**Wave 2 (Feature Services)**: Services that depend on Firebase setup and use environment coupleId

**Wave 3 (Services & Components)**: Complete feature services and begin shared components

**Wave 4 (Advanced Components)**: Components that depend on other components

**Wave 5 (Basic Pages)**: HomePage and OcioPage that use simpler components

**Wave 6 (Complex Pages & Routing)**: GastosPage and routing configuration (no auth guards)

**Wave 7 (Integration)**: Navigation integration, simplified security rules, PWA basics

**Wave 8 (Enhancement)**: Optional features and unit tests

**Wave 9 (Quality)**: Accessibility testing, notification functions, production build

**Wave 10 (Deployment)**: Firebase Hosting configuration and deployment

**Wave 11 (Verification)**: Final end-to-end testing

This dependency structure allows **parallel execution** within each wave while ensuring all prerequisites are met before dependent tasks begin. The authentication-free architecture simplifies the dependency graph by removing auth-related prerequisites.
