# Requirements Document

## Introduction

This document specifies the requirements for a mobile-first Progressive Web Application (PWA) designed for couples to share their daily life, leisure activities, memories, and expenses. The application provides four main feature areas: Home (Inicio), Leisure (Ocio), Memories (Recuerdos), and Expenses (Gastos), with a unified navigation and authentication system.

## Glossary

- **Couple**: Two authenticated users sharing a private digital space
- **User**: An individual person authenticated in the system
- **Shopping_Item**: An item in the shared shopping list
- **Date_Idea**: A leisure activity suggestion (plan, movie, or book)
- **Trip**: A travel experience with associated photos and location
- **Photo**: An image file stored with metadata
- **Expense**: A monetary transaction shared between couple members
- **Key_Date**: An important date like an anniversary
- **PWA**: Progressive Web Application
- **Home_Page**: The main landing page showing shopping list and key dates
- **Leisure_Page**: The page displaying date ideas and roulette feature
- **Memories_Page**: The page showing trips, map, and photo galleries
- **Expenses_Page**: The page displaying expense tracking and balance
- **Bottom_Navigation**: The persistent navigation bar across all pages
- **Date_Roulette**: A feature that randomly selects a date idea
- **Story_Viewer**: An Instagram-style photo viewer with swipe navigation
- **Balance_Calculator**: Component that calculates who owes whom

## Requirements

### Requirement 1: User Authentication

**User Story:** As a user, I want to authenticate securely, so that only my partner and I can access our shared data.

#### Acceptance Criteria

1. THE Authentication_System SHALL use Firebase Authentication
2. WHEN a user is not authenticated, THE Application SHALL redirect to the login page
3. WHEN a user successfully authenticates, THE Application SHALL load the Home_Page
4. THE Authentication_System SHALL maintain session state across page refreshes
5. THE Application SHALL provide a logout mechanism accessible from the user interface

### Requirement 2: Couple Relationship Management

**User Story:** As a user, I want to establish a couple relationship with my partner, so that we can share our digital space.

#### Acceptance Criteria

1. THE Application SHALL associate each User with exactly one Couple via a coupleId field
2. WHEN a Couple is created, THE Application SHALL generate a unique coupleId
3. THE Application SHALL store both partner names and a couple photo
4. WHEN a User authenticates, THE Application SHALL load the associated Couple data
5. THE Application SHALL restrict data access to Users belonging to the same Couple

### Requirement 3: Couple Header Display

**User Story:** As a user, I want to see our names and photo at the top of the Home page, so that the app feels personalized.

#### Acceptance Criteria

1. THE Home_Page SHALL display a header component showing both partner names
2. THE Home_Page SHALL display the Couple photo in the header
3. THE Header SHALL display a "days together" counter with a heart icon
4. WHEN the Couple data changes, THE Header SHALL update reactively
5. THE Application SHALL calculate days together from the relationship start date stored in Firestore

### Requirement 4: Shopping List Management

**User Story:** As a user, I want to maintain a shared shopping list with my partner, so that we can coordinate purchases.

#### Acceptance Criteria

1. THE Home_Page SHALL display all Shopping_Items for the current Couple
2. WHEN a User adds a Shopping_Item, THE Application SHALL store it in Firestore with coupleId, createdBy, and createdAt fields
3. THE Shopping_List SHALL display checkboxes for each item
4. WHEN a User checks a Shopping_Item, THE Application SHALL mark it as completed
5. THE Shopping_List SHALL display who created each item
6. THE Home_Page SHALL provide a floating action button to add new Shopping_Items

### Requirement 5: Key Dates Display

**User Story:** As a user, I want to see important dates like our anniversary, so that I never forget them.

#### Acceptance Criteria

1. THE Home_Page SHALL display a "Fechas clave" section with a calendar icon
2. THE Key_Dates_Section SHALL show the next upcoming Key_Date
3. WHEN a Key_Date is approaching, THE Application SHALL display a countdown in days
4. THE Application SHALL store Key_Date entries in Firestore with coupleId, title, date, and type fields
5. THE Application SHALL calculate countdown by comparing Key_Date with current date

### Requirement 6: Leisure Categories and Filtering

**User Story:** As a user, I want to browse leisure ideas by category and context, so that I can find appropriate activities.

#### Acceptance Criteria

1. THE Leisure_Page SHALL display tabs for three categories: Planes, Películas, Libros
2. WHEN a User selects a tab, THE Application SHALL display Date_Ideas for that category
3. THE Leisure_Page SHALL provide filter chips for contexts: "En casa", "Fuera", "Económico"
4. WHEN a User applies a filter, THE Application SHALL display only Date_Ideas matching that context
5. THE Application SHALL store Date_Ideas in Firestore with coupleId, category, context, title, and icon fields

### Requirement 7: Date Roulette Feature

**User Story:** As a user, I want to spin a roulette to randomly select a date activity, so that we can make spontaneous decisions.

#### Acceptance Criteria

1. THE Leisure_Page SHALL display a prominent circular "¡Girar Ruleta!" button
2. WHEN a User taps the roulette button, THE Date_Roulette SHALL randomly select one Date_Idea from the active category and filters
3. THE Date_Roulette SHALL display an animation while selecting
4. WHEN selection completes, THE Date_Roulette SHALL prominently display the chosen Date_Idea
5. THE Date_Roulette SHALL only select from Date_Ideas belonging to the current Couple

### Requirement 8: Date Idea Suggestions Display

**User Story:** As a user, I want to see suggestion cards for leisure activities, so that I can browse available options.

#### Acceptance Criteria

1. THE Leisure_Page SHALL display Date_Idea cards below the roulette button
2. THE Date_Idea_Card SHALL display an emoji icon, title, and optional description
3. THE Cards SHALL use rounded corners and generous spacing for mobile touch
4. WHEN no Date_Ideas match the current filters, THE Application SHALL display an empty state message
5. THE Date_Idea_Cards SHALL be scrollable vertically on mobile viewports

### Requirement 9: Trip Management with Map

**User Story:** As a user, I want to see our trips displayed on a map, so that I can visualize our travel memories geographically.

#### Acceptance Criteria

1. THE Memories_Page SHALL display an interactive map using MapLibre GL JS
2. WHEN Trips exist, THE Map SHALL display markers at each Trip location
3. WHEN a User taps a map marker, THE Application SHALL display trip summary information
4. THE Application SHALL store Trip entries in Firestore with coupleId, location (lat/lng), title, dates, and description fields
5. THE Map SHALL only load when the Memories_Page is active

### Requirement 10: Trip Card Display

**User Story:** As a user, I want to see trip cards with photos and details, so that I can browse our travel memories.

#### Acceptance Criteria

1. THE Memories_Page SHALL display Trip cards below the map
2. THE Trip_Card SHALL display a primary photo, photo count with camera icon, trip title, description, and dates
3. WHEN a User taps a Trip_Card, THE Application SHALL navigate to the trip detail view
4. THE Trip_Cards SHALL use rounded corners and shadow for premium aesthetic
5. THE Application SHALL load Photo metadata from Firestore and images from Firebase Storage

### Requirement 11: Photo Storage and Thumbnails

**User Story:** As a user, I want photos to load efficiently on mobile, so that the app feels fast and responsive.

#### Acceptance Criteria

1. THE Application SHALL store Photo files in Firebase Storage, not Firestore
2. THE Application SHALL store Photo metadata in Firestore with coupleId, tripId, url, thumbnailUrl, and createdAt fields
3. WHEN displaying Photo grids, THE Application SHALL use thumbnail URLs
4. WHEN a User uploads a Photo, THE Application SHALL generate a thumbnail version
5. THE Application SHALL compress images client-side before upload when file size exceeds 2MB

### Requirement 12: Story Viewer for Photos

**User Story:** As a user, I want to view trip photos in a story format with swipe navigation, so that I can relive memories like Instagram Stories.

#### Acceptance Criteria

1. WHEN a User taps a Trip_Card, THE Application SHALL open the Story_Viewer
2. THE Story_Viewer SHALL display photos in full-screen mode
3. THE Story_Viewer SHALL support swipe gestures to navigate between photos using Swiper library
4. THE Story_Viewer SHALL display progress indicators showing current photo position
5. THE Story_Viewer SHALL display optional captions, timestamps, and locations for each Photo
6. THE Story_Viewer SHALL provide tap-to-close gesture
7. THE Story_Viewer SHALL support tap left/right to navigate previous/next

### Requirement 13: Expense Tracking

**User Story:** As a user, I want to record shared expenses, so that we can track who paid for what.

#### Acceptance Criteria

1. THE Expenses_Page SHALL provide a form to add new Expense entries
2. THE Application SHALL store Expense entries in Firestore with coupleId, amount, category, description, paidBy, and createdAt fields
3. THE Expense_Form SHALL include category selection with appropriate icons (🛒 Súper, 🎬 Cine, etc.)
4. THE Expense_Form SHALL include amount input with euro currency formatting
5. THE Expense_Form SHALL include selection of which partner paid

### Requirement 14: Balance Calculation and Display

**User Story:** As a user, I want to see who owes whom and how much, so that we can settle debts fairly.

#### Acceptance Criteria

1. THE Expenses_Page SHALL display a Balance card at the top
2. THE Balance_Calculator SHALL calculate net balance from all Expense entries for the Couple
3. THE Balance_Card SHALL display which partner owes the other and the amount in euros
4. WHEN balance is zero, THE Balance_Card SHALL display "¡Todo saldado! 🎉"
5. THE Balance_Card SHALL provide a "Saldar deudas" button

### Requirement 15: Expense History Display

**User Story:** As a user, I want to see a history of our expenses, so that I can review past transactions.

#### Acceptance Criteria

1. THE Expenses_Page SHALL display Expense entries in reverse chronological order
2. THE Expense_Entry SHALL display category icon, description, who paid, and individual amount
3. THE Expense_History SHALL be scrollable on mobile viewports
4. WHEN no Expenses exist, THE Application SHALL display an empty state message
5. THE Expense_Entry SHALL use consistent iconography from Lucide icons

### Requirement 16: Debt Settlement

**User Story:** As a user, I want to settle our debts, so that we can start fresh with a zero balance.

#### Acceptance Criteria

1. WHEN a User taps "Saldar deudas", THE Application SHALL create a settlement transaction
2. THE Settlement_Transaction SHALL record which partner paid to settle the balance
3. AFTER settlement, THE Balance_Calculator SHALL show zero balance
4. THE Application SHALL store settlement transactions in Firestore for audit trail
5. THE Application SHALL require confirmation before settling debts

### Requirement 17: Bottom Navigation

**User Story:** As a user, I want persistent navigation at the bottom, so that I can easily switch between main areas.

#### Acceptance Criteria

1. THE Application SHALL display Bottom_Navigation on all four main pages
2. THE Bottom_Navigation SHALL include four items: Inicio, Ocio, Recuerdos, Gastos
3. WHEN a User taps a navigation item, THE Application SHALL navigate to the corresponding route
4. THE Bottom_Navigation SHALL highlight the currently active page
5. THE Bottom_Navigation SHALL use consistent icons from Lucide icon library
6. THE Bottom_Navigation touch targets SHALL be at least 44x44 CSS pixels

### Requirement 18: Routing and Lazy Loading

**User Story:** As a developer, I want feature routes to be lazy-loaded, so that initial app load is fast.

#### Acceptance Criteria

1. THE Application SHALL define routes: /home, /ocio, /recuerdos, /gastos
2. THE Application SHALL lazy-load feature modules for Ocio, Recuerdos, and Gastos
3. WHEN a User is not authenticated, THE Application SHALL redirect to /login
4. WHEN authentication completes, THE Application SHALL redirect to /home
5. THE Application SHALL use Angular Router with standalone component lazy loading

### Requirement 19: Mobile-First Responsive Design

**User Story:** As a mobile user, I want the app to work perfectly on my phone, so that I can use it anywhere.

#### Acceptance Criteria

1. THE Application SHALL optimize layouts for mobile viewports first
2. THE Application SHALL use large touch targets of at least 44x44 CSS pixels
3. THE Application SHALL use rounded cards with generous spacing
4. THE Application SHALL use Tailwind for layout and Ionic components for mobile primitives
5. THE Application SHALL test all interactions on mobile viewport sizes

### Requirement 20: Offline Capabilities

**User Story:** As a user, I want to view cached data when offline, so that the app remains useful without connectivity.

#### Acceptance Criteria

1. THE Application SHALL register a service worker for PWA capabilities
2. THE Application SHALL enable Firestore offline persistence
3. WHEN offline, THE Application SHALL display cached Shopping_Items, Date_Ideas, Trips, and Expenses
4. WHEN offline, THE Application SHALL queue write operations for sync when online
5. THE Application SHALL indicate sync status when relevant

### Requirement 21: Firebase Security Rules

**User Story:** As a security-conscious user, I want my data protected by server-side rules, so that unauthorized access is impossible.

#### Acceptance Criteria

1. THE Application SHALL enforce Firebase Security Rules on all Firestore collections
2. THE Security_Rules SHALL require authentication for all read and write operations
3. THE Security_Rules SHALL restrict access to documents where coupleId matches the authenticated user's coupleId
4. THE Security_Rules SHALL prevent users from modifying coupleId fields
5. THE Security_Rules SHALL enforce least privilege access patterns

### Requirement 22: Push Notifications

**User Story:** As a user, I want to receive notifications for important events, so that I stay connected with my partner.

#### Acceptance Criteria

1. THE Application SHALL use Firebase Cloud Messaging for push notifications
2. THE Application SHALL request notification permission from the user
3. WHEN a partner adds a Shopping_Item, THE Application SHALL send a notification to the other partner
4. WHEN a Key_Date is approaching (within 7 days), THE Application SHALL send a reminder notification
5. WHEN a partner adds an Expense, THE Application SHALL send a notification to the other partner
6. THE Application SHALL gracefully handle denied notification permissions

### Requirement 23: Form Validation

**User Story:** As a user, I want helpful validation messages, so that I know how to correctly fill out forms.

#### Acceptance Criteria

1. THE Application SHALL use Angular Reactive Forms for all input forms
2. THE Application SHALL validate required fields before submission
3. WHEN validation fails, THE Application SHALL display user-friendly error messages
4. THE Application SHALL validate numeric amounts to be positive numbers
5. THE Application SHALL validate date fields to be valid dates
6. THE Application SHALL display validation errors near the relevant input field

### Requirement 24: Loading and Error States

**User Story:** As a user, I want to see loading indicators and helpful error messages, so that I understand what the app is doing.

#### Acceptance Criteria

1. WHILE data is loading from Firestore, THE Application SHALL display loading spinners
2. IF a Firestore operation fails, THEN THE Application SHALL display a user-friendly error message
3. THE Application SHALL log errors for diagnostic purposes without exposing sensitive information
4. WHEN a page has no data, THE Application SHALL display contextual empty state messages
5. THE Application SHALL never display raw Firebase error messages to users

### Requirement 25: Accessibility Compliance

**User Story:** As a user relying on assistive technology, I want the app to be accessible, so that I can use all features.

#### Acceptance Criteria

1. THE Application SHALL use semantic HTML elements
2. THE Application SHALL provide accessible labels for all interactive elements
3. THE Application SHALL maintain sufficient color contrast ratios for text
4. THE Application SHALL provide visible focus states for keyboard navigation
5. THE Application SHALL respect prefers-reduced-motion preferences for animations
6. THE Application SHALL not encode information through color alone

### Requirement 26: Animation and Transitions

**User Story:** As a user, I want subtle animations that make the app feel polished, so that the experience feels premium.

#### Acceptance Criteria

1. THE Application SHALL animate page transitions using Angular/CSS animations
2. THE Date_Roulette SHALL display a spinning animation when selecting
3. THE Story_Viewer SHALL transition smoothly between photos
4. THE Application SHALL animate shopping item completion with subtle feedback
5. THE Application SHALL use animations that do not delay user interaction
6. THE Application SHALL respect reduced-motion preferences

### Requirement 27: Data Model Consistency

**User Story:** As a developer, I want consistent data models across the application, so that code is maintainable.

#### Acceptance Criteria

1. THE Application SHALL use TypeScript interfaces for all data models
2. THE Application SHALL include standard fields on all documents: id, coupleId, createdAt, updatedAt
3. THE Application SHALL include audit fields: createdBy, updatedBy where appropriate
4. THE Application SHALL use Firestore server timestamps for createdAt and updatedAt
5. THE Application SHALL avoid using 'any' type in TypeScript code

### Requirement 28: Parser and Serialization for Date Calculations

**User Story:** As a developer, I want reliable date parsing and formatting, so that dates are handled correctly across timezones.

#### Acceptance Criteria

1. THE Application SHALL use date-fns library for all date calculations
2. THE Date_Parser SHALL parse ISO 8601 date strings from Firestore timestamps
3. THE Date_Formatter SHALL format dates for display in the user's locale
4. THE Pretty_Printer SHALL format Date objects back into ISO 8601 strings for storage
5. FOR ALL valid Date objects, parsing then formatting then parsing SHALL produce an equivalent date (round-trip property)
6. WHEN calculating "days together", THE Application SHALL account for timezone boundaries

### Requirement 29: Image Upload and Compression

**User Story:** As a user, I want to upload photos efficiently, so that uploads are fast even on mobile networks.

#### Acceptance Criteria

1. WHEN a User uploads a Photo larger than 2MB, THE Application SHALL compress it client-side
2. THE Application SHALL resize uploaded Photos to a maximum dimension of 1920px
3. THE Application SHALL generate thumbnail images with maximum dimension of 400px
4. THE Application SHALL use efficient image formats (WebP where supported, JPEG fallback)
5. THE Application SHALL display upload progress during Photo uploads

### Requirement 30: Map Performance Optimization

**User Story:** As a user, I want the map to load quickly and not slow down the app, so that navigation remains smooth.

#### Acceptance Criteria

1. THE Application SHALL only initialize MapLibre when Memories_Page is displayed
2. THE Application SHALL dispose of map resources when navigating away from Memories_Page
3. THE Application SHALL limit the number of map markers to 50 most recent trips
4. THE Map SHALL use clustering when more than 50 Trip locations exist
5. THE Application SHALL not bundle MapLibre in the main application bundle

## Implementation Notes

This requirements document focuses on WHAT the system shall do, not HOW it will be implemented. The design phase will specify the technical implementation details including:

- Angular component architecture
- Service layer design
- Firestore collection schemas
- Firebase Security Rules implementation
- State management patterns using Angular signals
- Specific UI component choices from Ionic library
- Tailwind utility class patterns

The requirements prioritize:
1. Correctness of business logic
2. Security through Firebase rules
3. Mobile-first user experience
4. Performance on mobile networks
5. Accessibility for all users
