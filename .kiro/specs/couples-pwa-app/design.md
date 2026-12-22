# Technical Design Document: Couples PWA Application

## Overview

This document specifies the technical architecture for a mobile-first Progressive Web Application (PWA) built with Angular, designed for couples to share their daily life, leisure activities, memories, and expenses. The application leverages Firebase as its backend, uses standalone Angular components, and employs signals for reactive state management.

### Design Goals

1. **Mobile-First Experience**: Optimize all interactions for touch-based mobile devices
2. **Security**: Enforce couple-based data isolation through Firebase Security Rules
3. **Performance**: Lazy-load features and optimize media handling for mobile networks
4. **Offline Capability**: Support offline viewing and queued writes using Firestore persistence
5. **Maintainability**: Use feature-based organization with clear separation of concerns
6. **Accessibility**: Ensure WCAG compliance for all interactive elements

### Technology Stack

- **Framework**: Angular 21+ with standalone components
- **UI Library**: Ionic 9+ for mobile primitives
- **Styling**: Tailwind CSS 4+ for utility-first styling
- **Icons**: Lucide Angular for consistent iconography
- **Backend**: Firebase (Auth, Firestore, Storage, FCM)
- **Maps**: MapLibre GL JS for trip visualization
- **Carousel**: Swiper for story viewer
- **Date Utilities**: date-fns for date calculations
- **PWA**: Angular Service Worker for offline support

## Architecture

### High-Level Structure

```
src/app/
├── core/                    # Singleton services and core functionality
│   ├── auth/               # Authentication logic
│   ├── firebase/           # Firebase configuration and providers
│   ├── guards/             # Route guards
│   ├── models/             # TypeScript interfaces and types
│   └── services/           # Core business services
├── features/               # Lazy-loaded feature modules
│   ├── home/              # Shopping list and key dates
│   ├── ocio/              # Leisure activities and roulette
│   ├── recuerdos/         # Trips, map, and photo stories
│   └── gastos/            # Expense tracking and balance
├── shared/                # Reusable components and utilities
│   ├── components/        # Shared UI components
│   └── utils/            # Helper functions and utilities
└── layout/               # Layout components (bottom nav, headers)
```

### Design Principles

1. **Standalone Components**: All components use Angular standalone API
2. **Signal-Based State**: Use signals for reactive local state, computed signals for derived values
3. **Service Layer**: Isolate Firebase operations behind domain services
4. **Feature Isolation**: Features should be self-contained with minimal cross-dependencies
5. **Type Safety**: Strict TypeScript with no implicit `any`
6. **Couple Boundary**: All data operations enforce `coupleId` security boundary

## Components and Interfaces

### Core Services

#### AuthService

Manages Firebase Authentication and user session state.

**Location**: `src/app/core/auth/auth.service.ts`

**Responsibilities**:
- Authenticate users with Firebase Auth
- Maintain user authentication state using signals
- Provide auth state observables for guards and components
- Handle login, logout, and session persistence

**Interface**:
```typescript
interface AuthService {
  // Signals
  readonly user: Signal<User | null>;
  readonly isAuthenticated: Signal<boolean>;
  
  // Methods
  loginWithEmailPassword(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  getCurrentUser(): User | null;
}
```

**Implementation Notes**:
- Use AngularFire `Auth` for Firebase integration
- Convert Firebase auth state to signals using `toSignal()`
- Store user credentials securely (Firebase handles token management)

#### CoupleService

Manages couple relationship data and access.

**Location**: `src/app/core/services/couple.service.ts`

**Responsibilities**:
- Load couple data for authenticated user
- Provide couple information as signals
- Calculate "days together" from relationship start date
- Manage couple profile updates (names, photo)

**Interface**:
```typescript
interface CoupleService {
  // Signals
  readonly couple: Signal<Couple | null>;
  readonly coupleId: Signal<string | null>;
  readonly daysTogether: Signal<number>;
  
  // Methods
  loadCoupleForUser(userId: string): Promise<void>;
  updateCoupleProfile(updates: Partial<Couple>): Promise<void>;
}
```

**Implementation Notes**:
- Query Firestore `couples` collection by user membership
- Use computed signal for `daysTogether` based on `couple.startDate`
- Cache couple data in component-level signal

#### ShoppingService

Manages shared shopping list operations.

**Location**: `src/app/features/home/services/shopping.service.ts`

**Responsibilities**:
- CRUD operations for shopping items
- Real-time sync of shopping list for couple
- Mark items as completed/incomplete
- Track who created each item

**Interface**:
```typescript
interface ShoppingService {
  // Signals
  readonly items: Signal<ShoppingItem[]>;
  readonly loading: Signal<boolean>;
  
  // Methods
  addItem(description: string): Promise<void>;
  toggleComplete(itemId: string): Promise<void>;
  deleteItem(itemId: string): Promise<void>;
  subscribeToItems(coupleId: string): void;
}
```

**Firestore Schema**:
```typescript
interface ShoppingItem {
  id: string;
  coupleId: string;
  description: string;
  completed: boolean;
  createdBy: string;        // userId
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Implementation Notes**:
- Use Firestore real-time listeners with `collectionData()`
- Convert observables to signals using `toSignal()`
- Automatically include `coupleId` in all writes
- Use Firestore server timestamps for `createdAt`/`updatedAt`

#### DateIdeasService

Manages leisure activity suggestions.

**Location**: `src/app/features/ocio/services/date-ideas.service.ts`

**Responsibilities**:
- CRUD operations for date ideas
- Filter by category (planes, películas, libros) and context (en casa, fuera, económico)
- Provide random selection for roulette feature
- Real-time sync of date ideas

**Interface**:
```typescript
interface DateIdeasService {
  // Signals
  readonly allIdeas: Signal<DateIdea[]>;
  readonly filteredIdeas: Signal<DateIdea[]>;
  readonly loading: Signal<boolean>;
  
  // Methods
  addIdea(idea: Omit<DateIdea, 'id' | 'coupleId' | 'createdAt'>): Promise<void>;
  filterByCategory(category: DateCategory): void;
  filterByContext(context: DateContext): void;
  getRandomIdea(ideas: DateIdea[]): DateIdea | null;
  subscribeToIdeas(coupleId: string): void;
}
```

**Firestore Schema**:
```typescript
interface DateIdea {
  id: string;
  coupleId: string;
  category: 'planes' | 'peliculas' | 'libros';
  context: 'en_casa' | 'fuera' | 'economico';
  title: string;
  description?: string;
  icon: string;              // emoji
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Implementation Notes**:
- Use computed signals for `filteredIdeas` based on active filters
- Random selection uses client-side array indexing with `Math.random()`
- Store filter state in component signals, not service

#### TripService

Manages travel memories with photos and locations.

**Location**: `src/app/features/recuerdos/services/trip.service.ts`

**Responsibilities**:
- CRUD operations for trips
- Load trip data with associated photos
- Provide trip locations for map markers
- Coordinate with PhotoService for image management

**Interface**:
```typescript
interface TripService {
  // Signals
  readonly trips: Signal<Trip[]>;
  readonly selectedTrip: Signal<Trip | null>;
  readonly loading: Signal<boolean>;
  
  // Methods
  addTrip(trip: Omit<Trip, 'id' | 'coupleId' | 'createdAt'>): Promise<void>;
  getTripById(tripId: string): Promise<Trip | null>;
  updateTrip(tripId: string, updates: Partial<Trip>): Promise<void>;
  deleteTrip(tripId: string): Promise<void>;
  subscribeToTrips(coupleId: string): void;
}
```

**Firestore Schema**:
```typescript
interface Trip {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    name?: string;           // place name
  };
  startDate: Timestamp;
  endDate: Timestamp;
  photoCount: number;        // denormalized for performance
  primaryPhotoUrl?: string;  // denormalized for trip cards
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Implementation Notes**:
- Denormalize `photoCount` and `primaryPhotoUrl` for list performance
- Update denormalized fields when photos are added/removed
- Location coordinates stored as GeoPoint type for potential geo queries

#### PhotoService

Manages photo uploads, storage, and metadata.

**Location**: `src/app/features/recuerdos/services/photo.service.ts`

**Responsibilities**:
- Upload photos to Firebase Storage
- Generate thumbnails for efficient loading
- Compress images client-side before upload
- Manage photo metadata in Firestore
- Provide photos for trip detail and story viewer

**Interface**:
```typescript
interface PhotoService {
  // Signals
  readonly uploadProgress: Signal<number>;
  readonly uploading: Signal<boolean>;
  
  // Methods
  uploadPhoto(file: File, tripId: string, caption?: string): Promise<Photo>;
  getPhotosForTrip(tripId: string): Promise<Photo[]>;
  deletePhoto(photoId: string): Promise<void>;
  compressImage(file: File): Promise<Blob>;
  generateThumbnail(file: File): Promise<Blob>;
}
```

**Firestore Schema**:
```typescript
interface Photo {
  id: string;
  coupleId: string;
  tripId: string;
  url: string;               // full-size Storage URL
  thumbnailUrl: string;      // thumbnail Storage URL
  caption?: string;
  location?: {
    lat: number;
    lng: number;
  };
  createdBy: string;
  createdAt: Timestamp;
}
```

**Firebase Storage Structure**:
```
couples/{coupleId}/photos/{tripId}/{photoId}_full.jpg
couples/{coupleId}/photos/{tripId}/{photoId}_thumb.jpg
couples/{coupleId}/profile/couple-photo.jpg
```

**Implementation Notes**:
- Compress images >2MB using canvas API
- Generate thumbnails at max 400px dimension
- Use WebP format where supported, JPEG fallback
- Store Storage URLs in Firestore (not Storage references)
- Use Storage security rules to enforce `coupleId` path boundaries
- Show upload progress using signals updated from Storage `uploadTask.on()`

#### ExpenseService

Manages shared expense tracking and balance calculations.

**Location**: `src/app/features/gastos/services/expense.service.ts`

**Responsibilities**:
- CRUD operations for expenses
- Calculate net balance between partners
- Handle debt settlement transactions
- Provide expense history with filtering

**Interface**:
```typescript
interface ExpenseService {
  // Signals
  readonly expenses: Signal<Expense[]>;
  readonly balance: Signal<Balance>;
  readonly loading: Signal<boolean>;
  
  // Methods
  addExpense(expense: Omit<Expense, 'id' | 'coupleId' | 'createdAt'>): Promise<void>;
  settleDebts(settledBy: string): Promise<void>;
  calculateBalance(expenses: Expense[], couple: Couple): Balance;
  subscribeToExpenses(coupleId: string): void;
}
```

**Firestore Schema**:
```typescript
interface Expense {
  id: string;
  coupleId: string;
  amount: number;            // in euros (cents stored as decimal)
  category: 'super' | 'cine' | 'restaurante' | 'transporte' | 'otro';
  description: string;
  paidBy: string;            // userId of partner who paid
  isSettlement: boolean;     // true for settlement transactions
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

interface Balance {
  owedBy: string | null;     // userId who owes money
  owedTo: string | null;     // userId who is owed money
  amount: number;            // net amount owed
  isBalanced: boolean;       // true when amount === 0
}
```

**Implementation Notes**:
- Balance calculation is pure function: sum expenses by `paidBy`, compare totals
- Use computed signal for balance derived from expenses signal
- Settlement creates a balancing expense with `isSettlement: true`
- Format currency using `Intl.NumberFormat` with EUR locale
- Store amounts as numbers with 2 decimal precision

#### NotificationService

Manages Firebase Cloud Messaging push notifications.

**Location**: `src/app/core/services/notification.service.ts`

**Responsibilities**:
- Request notification permissions
- Register FCM tokens with Firestore
- Handle incoming notifications
- Trigger notifications for partner actions

**Interface**:
```typescript
interface NotificationService {
  // Signals
  readonly permissionGranted: Signal<boolean>;
  readonly fcmToken: Signal<string | null>;
  
  // Methods
  requestPermission(): Promise<boolean>;
  registerToken(userId: string): Promise<void>;
  sendNotificationToPartner(coupleId: string, title: string, body: string): Promise<void>;
}
```

**Firestore Schema**:
```typescript
interface UserToken {
  userId: string;
  coupleId: string;
  fcmToken: string;
  platform: 'web' | 'android' | 'ios';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Implementation Notes**:
- Store FCM tokens in `user_tokens` collection
- Use Cloud Functions to send notifications (not client-side)
- Gracefully handle denied permissions and unsupported browsers
- Show in-app notification UI when permission denied

### Shared Components

#### CoupleHeader

Displays couple names, photo, and days together counter.

**Location**: `src/app/shared/components/couple-header/couple-header.component.ts`

**Inputs**:
```typescript
@Input() couple: Signal<Couple | null> = signal(null);
```

**Template Structure**:
```html
<div class="flex items-center gap-4 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl">
  <img [src]="couple().photoUrl" class="w-16 h-16 rounded-full" />
  <div class="flex-1">
    <h2 class="text-lg font-semibold">{{ couple().partner1Name }} & {{ couple().partner2Name }}</h2>
    <p class="text-sm text-gray-600">❤️ {{ daysTogether() }} días juntos</p>
  </div>
</div>
```

**Styling**: Tailwind utilities with Ionic color variables for consistency

#### TaskCard / ShoppingCard

Generic card component for shopping items with checkbox.

**Location**: `src/app/shared/components/shopping-card/shopping-card.component.ts`

**Inputs**:
```typescript
@Input() item: Signal<ShoppingItem> = signal(null);
@Output() toggleComplete = output<string>(); // emits itemId
```

**Template Structure**:
```html
<ion-card class="rounded-xl shadow-sm">
  <ion-card-content class="flex items-center gap-3 p-4">
    <ion-checkbox 
      [checked]="item().completed" 
      (ionChange)="toggleComplete.emit(item().id)">
    </ion-checkbox>
    <span [class.line-through]="item().completed" [class.text-gray-400]="item().completed">
      {{ item().description }}
    </span>
    <span class="ml-auto text-xs text-gray-500">por {{ item().createdBy }}</span>
  </ion-card-content>
</ion-card>
```

**Accessibility**: ARIA labels on checkboxes, sufficient contrast, focus states

#### DateIdeaCard

Displays leisure activity suggestion with emoji icon.

**Location**: `src/app/features/ocio/components/date-idea-card/date-idea-card.component.ts`

**Inputs**:
```typescript
@Input() idea: Signal<DateIdea> = signal(null);
```

**Template Structure**:
```html
<ion-card class="rounded-2xl shadow-md hover:shadow-lg transition-shadow">
  <ion-card-content class="p-6 text-center">
    <div class="text-5xl mb-3">{{ idea().icon }}</div>
    <h3 class="text-lg font-semibold mb-2">{{ idea().title }}</h3>
    <p class="text-sm text-gray-600">{{ idea().description }}</p>
  </ion-card-content>
</ion-card>
```

**Touch Target**: Minimum 44x44 CSS pixels, generous padding

#### TripCard

Displays trip summary with primary photo, dates, and photo count.

**Location**: `src/app/features/recuerdos/components/trip-card/trip-card.component.ts`

**Inputs**:
```typescript
@Input() trip: Signal<Trip> = signal(null);
@Output() tripSelected = output<string>(); // emits tripId
```

**Template Structure**:
```html
<ion-card class="rounded-2xl shadow-lg overflow-hidden" (click)="tripSelected.emit(trip().id)">
  <img [src]="trip().primaryPhotoUrl || '/assets/placeholder.jpg'" class="w-full h-48 object-cover" />
  <ion-card-content class="p-4">
    <div class="flex items-center justify-between mb-2">
      <h3 class="text-lg font-semibold">{{ trip().title }}</h3>
      <span class="text-sm text-gray-500">📷 {{ trip().photoCount }}</span>
    </div>
    <p class="text-sm text-gray-600 mb-2">{{ trip().description }}</p>
    <p class="text-xs text-gray-500">
      {{ formatDateRange(trip().startDate, trip().endDate) }}
    </p>
  </ion-card-content>
</ion-card>
```

**Implementation Notes**:
- Use thumbnail URL for primary photo
- Format dates using date-fns `format()`
- Emit click event for navigation to story viewer

#### StoryViewer

Full-screen photo viewer with swipe navigation (Instagram Stories style).

**Location**: `src/app/features/recuerdos/components/story-viewer/story-viewer.component.ts`

**Inputs**:
```typescript
@Input() photos: Signal<Photo[]> = signal([]);
@Input() initialIndex: number = 0;
@Output() close = output<void>();
```

**Template Structure**:
```html
<div class="fixed inset-0 bg-black z-50">
  <div class="absolute top-4 left-4 right-4 flex gap-1">
    @for (photo of photos(); track photo.id; let i = $index) {
      <div class="flex-1 h-1 bg-gray-700 rounded" 
           [class.bg-white]="i <= currentIndex()"></div>
    }
  </div>
  
  <swiper-container 
    [initialSlide]="initialIndex"
    (slideChange)="onSlideChange($event)">
    @for (photo of photos(); track photo.id) {
      <swiper-slide>
        <img [src]="photo.url" class="w-full h-full object-contain" />
        @if (photo.caption) {
          <p class="absolute bottom-20 left-0 right-0 text-center text-white px-4">
            {{ photo.caption }}
          </p>
        }
      </swiper-slide>
    }
  </swiper-container>
  
  <button 
    (click)="close.emit()" 
    class="absolute top-4 right-4 text-white text-2xl"
    aria-label="Close story viewer">
    ✕
  </button>
</div>
```

**Implementation Notes**:
- Use Swiper Web Components integration
- Support touch swipe, keyboard arrows, and tap zones (left/right third)
- Progress bars update on slide change
- Load full-resolution images (already compressed during upload)
- Prevent body scroll when open

#### ExpenseCard

Displays expense entry with category icon, amount, and payer.

**Location**: `src/app/features/gastos/components/expense-card/expense-card.component.ts`

**Inputs**:
```typescript
@Input() expense: Signal<Expense> = signal(null);
@Input() couple: Signal<Couple | null> = signal(null);
```

**Template Structure**:
```html
<ion-card class="rounded-xl shadow-sm">
  <ion-card-content class="flex items-center gap-4 p-4">
    <div class="text-2xl">{{ getCategoryIcon(expense().category) }}</div>
    <div class="flex-1">
      <p class="font-medium">{{ expense().description }}</p>
      <p class="text-sm text-gray-500">
        Pagado por {{ getPartnerName(expense().paidBy, couple()) }}
      </p>
    </div>
    <div class="text-right">
      <p class="font-semibold">{{ formatCurrency(expense().amount) }}</p>
      <p class="text-xs text-gray-500">{{ formatDate(expense().createdAt) }}</p>
    </div>
  </ion-card-content>
</ion-card>
```

**Category Icons** (using Lucide):
- `super`: ShoppingCart
- `cine`: Film
- `restaurante`: UtensilsCrossed
- `transporte`: Car
- `otro`: Receipt

#### BalanceCard

Displays current debt balance with settle button.

**Location**: `src/app/features/gastos/components/balance-card/balance-card.component.ts`

**Inputs**:
```typescript
@Input() balance: Signal<Balance> = signal(null);
@Input() couple: Signal<Couple | null> = signal(null);
@Output() settleDebts = output<void>();
```

**Template Structure**:
```html
<ion-card class="rounded-2xl shadow-lg bg-gradient-to-br from-green-50 to-blue-50 p-6">
  @if (balance().isBalanced) {
    <div class="text-center">
      <p class="text-2xl mb-2">🎉</p>
      <p class="text-lg font-semibold">¡Todo saldado!</p>
    </div>
  } @else {
    <div class="text-center">
      <p class="text-sm text-gray-600 mb-2">Balance actual</p>
      <p class="text-2xl font-bold mb-1">{{ formatCurrency(balance().amount) }}</p>
      <p class="text-sm text-gray-600 mb-4">
        {{ getPartnerName(balance().owedBy, couple()) }} debe a 
        {{ getPartnerName(balance().owedTo, couple()) }}
      </p>
      <ion-button expand="block" (click)="settleDebts.emit()">
        Saldar deudas
      </ion-button>
    </div>
  }
</ion-card>
```

#### BottomNavigation

Persistent navigation bar for main sections.

**Location**: `src/app/layout/bottom-navigation/bottom-navigation.component.ts`

**Template Structure**:
```html
<ion-tabs>
  <ion-tab-bar slot="bottom" class="h-16">
    <ion-tab-button tab="home" href="/home">
      <lucide-angular name="home" class="w-6 h-6"></lucide-angular>
      <ion-label>Inicio</ion-label>
    </ion-tab-button>
    
    <ion-tab-button tab="ocio" href="/ocio">
      <lucide-angular name="sparkles" class="w-6 h-6"></lucide-angular>
      <ion-label>Ocio</ion-label>
    </ion-tab-button>
    
    <ion-tab-button tab="recuerdos" href="/recuerdos">
      <lucide-angular name="camera" class="w-6 h-6"></lucide-angular>
      <ion-label>Recuerdos</ion-label>
    </ion-tab-button>
    
    <ion-tab-button tab="gastos" href="/gastos">
      <lucide-angular name="wallet" class="w-6 h-6"></lucide-angular>
      <ion-label>Gastos</ion-label>
    </ion-tab-button>
  </ion-tab-bar>
</ion-tabs>
```

**Implementation Notes**:
- Use Ionic tabs for platform-appropriate styling
- Active state managed by router
- Minimum 44x44px touch targets
- Icons from Lucide Angular

### Feature Components

#### HomePage

Displays shopping list and key dates.

**Location**: `src/app/features/home/home.page.ts`

**Component Structure**:
```typescript
@Component({
  standalone: true,
  selector: 'app-home',
  imports: [IonContent, IonFab, IonFabButton, CoupleHeader, ShoppingCard],
  templateUrl: './home.page.html'
})
export class HomePage {
  private shoppingService = inject(ShoppingService);
  private coupleService = inject(CoupleService);
  
  couple = this.coupleService.couple;
  items = this.shoppingService.items;
  loading = this.shoppingService.loading;
  
  ngOnInit() {
    const coupleId = this.coupleService.coupleId();
    if (coupleId) {
      this.shoppingService.subscribeToItems(coupleId);
    }
  }
  
  async addItem() {
    // Show modal for item input
  }
  
  async toggleComplete(itemId: string) {
    await this.shoppingService.toggleComplete(itemId);
  }
}
```

**Template Layout**:
- CoupleHeader at top
- "Fechas clave" card with countdown
- Shopping list with checkboxes
- Floating action button (bottom-right) for adding items

#### OcioPage

Displays date ideas with category tabs, filters, and roulette.

**Location**: `src/app/features/ocio/ocio.page.ts`

**Component Structure**:
```typescript
@Component({
  standalone: true,
  selector: 'app-ocio',
  imports: [IonSegment, IonSegmentButton, IonChip, DateIdeaCard],
  templateUrl: './ocio.page.html'
})
export class OcioPage {
  private dateIdeasService = inject(DateIdeasService);
  private coupleService = inject(CoupleService);
  
  allIdeas = this.dateIdeasService.allIdeas;
  filteredIdeas = this.dateIdeasService.filteredIdeas;
  
  selectedCategory = signal<DateCategory>('planes');
  selectedContext = signal<DateContext | null>(null);
  rouletteResult = signal<DateIdea | null>(null);
  rouletteSpinning = signal(false);
  
  ngOnInit() {
    const coupleId = this.coupleService.coupleId();
    if (coupleId) {
      this.dateIdeasService.subscribeToIdeas(coupleId);
    }
  }
  
  changeCategory(category: DateCategory) {
    this.selectedCategory.set(category);
    this.dateIdeasService.filterByCategory(category);
  }
  
  applyContextFilter(context: DateContext) {
    this.selectedContext.set(context);
    this.dateIdeasService.filterByContext(context);
  }
  
  async spinRoulette() {
    this.rouletteSpinning.set(true);
    
    // Animate spinning for 2 seconds
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const ideas = this.filteredIdeas();
    const selected = this.dateIdeasService.getRandomIdea(ideas);
    
    this.rouletteResult.set(selected);
    this.rouletteSpinning.set(false);
  }
}
```

**Template Layout**:
- Segment control for category tabs (Planes | Películas | Libros)
- Filter chips for contexts (En casa | Fuera | Económico)
- Large circular "¡Girar Ruleta!" button with animation
- Selected result card (if roulette has been spun)
- Grid of DateIdeaCard components

**Roulette Animation**:
- Use Angular animations for rotation
- CSS transform with easing for spinning effect
- Show result with scale-in animation

#### RecuerdosPage

Displays interactive map with trip markers and trip cards.

**Location**: `src/app/features/recuerdos/recuerdos.page.ts`

**Component Structure**:
```typescript
@Component({
  standalone: true,
  selector: 'app-recuerdos',
  imports: [TripCard, StoryViewer],
  templateUrl: './recuerdos.page.html'
})
export class RecuerdosPage implements OnInit, OnDestroy {
  private tripService = inject(TripService);
  private coupleService = inject(CoupleService);
  
  trips = this.tripService.trips;
  selectedTrip = signal<Trip | null>(null);
  selectedPhotos = signal<Photo[]>([]);
  showStoryViewer = signal(false);
  
  private map: Map | null = null;
  private mapContainer = viewChild<ElementRef>('mapContainer');
  
  ngOnInit() {
    const coupleId = this.coupleService.coupleId();
    if (coupleId) {
      this.tripService.subscribeToTrips(coupleId);
    }
    
    this.initializeMap();
  }
  
  ngOnDestroy() {
    this.map?.remove();
  }
  
  private initializeMap() {
    // Lazy load MapLibre only when needed
    import('maplibre-gl').then(maplibregl => {
      this.map = new maplibregl.Map({
        container: this.mapContainer()!.nativeElement,
        style: 'https://tiles.example.com/style.json',
        center: [0, 0],
        zoom: 2
      });
      
      // Add markers for each trip
      effect(() => {
        this.addTripMarkers(this.trips());
      });
    });
  }
  
  private addTripMarkers(trips: Trip[]) {
    // Clear existing markers
    // Add marker for each trip location
    trips.forEach(trip => {
      const marker = new maplibregl.Marker()
        .setLngLat([trip.location.lng, trip.location.lat])
        .setPopup(new maplibregl.Popup().setHTML(`<h3>${trip.title}</h3>`))
        .addTo(this.map!);
    });
  }
  
  async openTripStory(tripId: string) {
    const trip = await this.tripService.getTripById(tripId);
    const photos = await this.photoService.getPhotosForTrip(tripId);
    
    this.selectedTrip.set(trip);
    this.selectedPhotos.set(photos);
    this.showStoryViewer.set(true);
  }
  
  closeStoryViewer() {
    this.showStoryViewer.set(false);
  }
}
```

**Template Layout**:
- Map container (fixed height, e.g., 300px)
- Scrollable list of TripCard components below map
- StoryViewer modal (conditional, covers full screen)

**MapLibre Integration**:
- Lazy load library only when RecuerdosPage mounts
- Clean up map instance on component destroy
- Use custom map style or OpenStreetMap tiles
- Add click handlers to markers for trip info

#### GastosPage

Displays balance, expense form, and expense history.

**Location**: `src/app/features/gastos/gastos.page.ts`

**Component Structure**:
```typescript
@Component({
  standalone: true,
  selector: 'app-gastos',
  imports: [ReactiveFormsModule, IonInput, IonSelect, BalanceCard, ExpenseCard],
  templateUrl: './gastos.page.html'
})
export class GastosPage {
  private expenseService = inject(ExpenseService);
  private coupleService = inject(CoupleService);
  private formBuilder = inject(FormBuilder);
  
  expenses = this.expenseService.expenses;
  balance = this.expenseService.balance;
  couple = this.coupleService.couple;
  
  expenseForm = this.formBuilder.group({
    amount: ['', [Validators.required, Validators.min(0.01)]],
    category: ['super', Validators.required],
    description: ['', Validators.required],
    paidBy: ['', Validators.required]
  });
  
  ngOnInit() {
    const coupleId = this.coupleService.coupleId();
    if (coupleId) {
      this.expenseService.subscribeToExpenses(coupleId);
    }
  }
  
  async addExpense() {
    if (this.expenseForm.invalid) return;
    
    const formValue = this.expenseForm.value;
    await this.expenseService.addExpense({
      amount: parseFloat(formValue.amount!),
      category: formValue.category as ExpenseCategory,
      description: formValue.description!,
      paidBy: formValue.paidBy!,
      isSettlement: false,
      createdBy: this.authService.getCurrentUser()!.uid
    });
    
    this.expenseForm.reset({ category: 'super' });
  }
  
  async settleDebts() {
    const confirmed = await this.showConfirmDialog();
    if (confirmed) {
      await this.expenseService.settleDebts(
        this.authService.getCurrentUser()!.uid
      );
    }
  }
}
```

**Template Layout**:
- BalanceCard at top
- Expense form card (collapsible)
  - Amount input (number, EUR)
  - Category select with icons
  - Description input
  - "Pagado por" select (partner 1 or partner 2)
  - Submit button
- Expense history list (ExpenseCard components)

**Form Validation**:
- Required fields: amount, category, description, paidBy
- Amount must be positive number
- Show validation errors inline
- Disable submit button when invalid

## Data Models

### Core Models

```typescript
// src/app/core/models/couple.model.ts
export interface Couple {
  id: string;
  partner1Id: string;
  partner2Id: string;
  partner1Name: string;
  partner2Name: string;
  photoUrl?: string;
  startDate: Timestamp;      // relationship start date for "days together"
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// src/app/core/models/user.model.ts
export interface AppUser {
  uid: string;               // Firebase Auth UID
  email: string;
  displayName: string;
  coupleId: string;          // foreign key to couples collection
  fcmToken?: string;         // for push notifications
  createdAt: Timestamp;
}

// src/app/core/models/key-date.model.ts
export interface KeyDate {
  id: string;
  coupleId: string;
  title: string;
  date: Timestamp;
  type: 'anniversary' | 'birthday' | 'other';
  recurring: boolean;        // true for annual events
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Type Definitions

```typescript
// src/app/core/models/types.ts
export type DateCategory = 'planes' | 'peliculas' | 'libros';
export type DateContext = 'en_casa' | 'fuera' | 'economico';
export type ExpenseCategory = 'super' | 'cine' | 'restaurante' | 'transporte' | 'otro';

export interface Location {
  lat: number;
  lng: number;
  name?: string;
}
```

## Firestore Collection Schemas

### Collections

1. **couples**: Couple relationship data
2. **users**: User profiles with couple membership
3. **shopping_items**: Shopping list items
4. **date_ideas**: Leisure activity suggestions
5. **trips**: Travel memories with locations
6. **photos**: Photo metadata (files in Storage)
7. **expenses**: Expense tracking entries
8. **key_dates**: Important dates and anniversaries
9. **user_tokens**: FCM tokens for push notifications

### Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function getCoupleId() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.coupleId;
    }
    
    function belongsToCouple(coupleId) {
      return isAuthenticated() && getCoupleId() == coupleId;
    }
    
    function cannotChangeCoupleId() {
      return !request.resource.data.diff(resource.data).affectedKeys().hasAny(['coupleId']);
    }
    
    // Couples collection
    match /couples/{coupleId} {
      allow read: if belongsToCouple(coupleId);
      allow update: if belongsToCouple(coupleId) && cannotChangeCoupleId();
      allow create: if isAuthenticated();
      allow delete: if false; // couples cannot be deleted by clients
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated() && request.auth.uid == userId;
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && request.auth.uid == userId && cannotChangeCoupleId();
      allow delete: if false;
    }
    
    // Shopping items
    match /shopping_items/{itemId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && belongsToCouple(request.resource.data.coupleId);
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // Date ideas
    match /date_ideas/{ideaId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && belongsToCouple(request.resource.data.coupleId);
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // Trips
    match /trips/{tripId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && belongsToCouple(request.resource.data.coupleId);
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // Photos
    match /photos/{photoId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && belongsToCouple(request.resource.data.coupleId);
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // Expenses
    match /expenses/{expenseId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && 
                       belongsToCouple(request.resource.data.coupleId) &&
                       request.resource.data.amount > 0;
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // Key dates
    match /key_dates/{dateId} {
      allow read: if belongsToCouple(resource.data.coupleId);
      allow create: if isAuthenticated() && belongsToCouple(request.resource.data.coupleId);
      allow update, delete: if belongsToCouple(resource.data.coupleId) && cannotChangeCoupleId();
    }
    
    // FCM tokens
    match /user_tokens/{tokenId} {
      allow read, write: if isAuthenticated() && request.auth.uid == resource.data.userId;
    }
  }
}
```

**Security Rule Principles**:
1. All operations require authentication
2. All reads/writes validate `coupleId` membership
3. `coupleId` field cannot be modified after creation
4. Users can only access data belonging to their couple
5. Least privilege: no operations beyond what's necessary
6. Validation rules (e.g., `amount > 0` for expenses)

### Firebase Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function getCoupleId() {
      return firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.coupleId;
    }
    
    function pathMatchesCouple(coupleId) {
      return coupleId == getCoupleId();
    }
    
    // Couple photos
    match /couples/{coupleId}/photos/{tripId}/{photoId} {
      allow read: if isAuthenticated() && pathMatchesCouple(coupleId);
      allow write: if isAuthenticated() && 
                      pathMatchesCouple(coupleId) &&
                      request.resource.size < 10 * 1024 * 1024 && // 10MB limit
                      request.resource.contentType.matches('image/.*');
      allow delete: if isAuthenticated() && pathMatchesCouple(coupleId);
    }
    
    // Couple profile photos
    match /couples/{coupleId}/profile/{filename} {
      allow read: if isAuthenticated() && pathMatchesCouple(coupleId);
      allow write: if isAuthenticated() && 
                      pathMatchesCouple(coupleId) &&
                      request.resource.size < 5 * 1024 * 1024 && // 5MB limit
                      request.resource.contentType.matches('image/.*');
    }
  }
}
```

## State Management

### Signal-Based State Pattern

Use Angular signals for reactive state management:

**Pattern 1: Service-Level Signals**

```typescript
@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  
  // Private writable signals
  private _items = signal<ShoppingItem[]>([]);
  private _loading = signal(false);
  
  // Public readonly signals
  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  
  // Computed signals for derived state
  readonly completedItems = computed(() => 
    this._items().filter(item => item.completed)
  );
  
  readonly pendingCount = computed(() =>
    this._items().filter(item => !item.completed).length
  );
  
  subscribeToItems(coupleId: string): void {
    this._loading.set(true);
    
    const itemsRef = collection(this.firestore, 'shopping_items');
    const q = query(itemsRef, where('coupleId', '==', coupleId));
    
    // Convert Firestore observable to signal
    const items$ = collectionData(q, { idField: 'id' }) as Observable<ShoppingItem[]>;
    
    items$.subscribe(items => {
      this._items.set(items);
      this._loading.set(false);
    });
  }
}
```

**Pattern 2: Component-Local Signals**

```typescript
@Component({...})
export class OcioPage {
  private dateIdeasService = inject(DateIdeasService);
  
  // Local UI state
  selectedCategory = signal<DateCategory>('planes');
  showFilters = signal(false);
  rouletteSpinning = signal(false);
  
  // Computed from service signals
  filteredIdeas = computed(() => {
    const ideas = this.dateIdeasService.allIdeas();
    const category = this.selectedCategory();
    return ideas.filter(idea => idea.category === category);
  });
}
```

**Pattern 3: Effects for Side Effects**

```typescript
@Component({...})
export class RecuerdosPage {
  private tripService = inject(TripService);
  
  trips = this.tripService.trips;
  
  constructor() {
    // Update map markers when trips change
    effect(() => {
      const trips = this.trips();
      this.updateMapMarkers(trips);
    });
  }
  
  private updateMapMarkers(trips: Trip[]): void {
    // Map update logic
  }
}
```

### Converting Observables to Signals

Use `toSignal()` from `@angular/core/rxjs-interop`:

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  
  // Convert Firebase Auth observable to signal
  private authState$ = authState(this.auth);
  
  user = toSignal(this.authState$, { initialValue: null });
  isAuthenticated = computed(() => this.user() !== null);
}
```

### State Management Rules

1. **Service signals** for shared data (shopping items, expenses, trips)
2. **Component signals** for local UI state (filters, modals, loading states)
3. **Computed signals** for derived values (filtered lists, calculations)
4. **Effects** for side effects based on signal changes (DOM updates, map markers)
5. **Readonly signals** exposed from services to prevent external mutation
6. **No manual subscriptions** in components when possible (prefer signals)

## Routing Configuration

### Route Definitions

**Location**: `src/app/app.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.page').then(m => m.LoginPage)
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home.page').then(m => m.HomePage)
  },
  {
    path: 'ocio',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ocio/ocio.page').then(m => m.OcioPage)
  },
  {
    path: 'recuerdos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/recuerdos/recuerdos.page').then(m => m.RecuerdosPage)
  },
  {
    path: 'gastos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/gastos/gastos.page').then(m => m.GastosPage)
  },
  {
    path: '**',
    redirectTo: '/home'
  }
];
```

### Auth Guard

**Location**: `src/app/core/guards/auth.guard.ts`

```typescript
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const isAuthenticated = authService.isAuthenticated();
  
  if (!isAuthenticated) {
    return router.createUrlTree(['/login']);
  }
  
  return true;
};
```

**Guard Principles**:
- Functional guard (not class-based)
- Use signals for synchronous auth check
- Redirect to `/login` if not authenticated
- Applied to all feature routes

### Lazy Loading Strategy

All feature routes use `loadComponent()` for lazy loading:
- Reduces initial bundle size
- Faster first paint
- Features loaded on-demand when route activated

## Firebase Configuration

### Firebase Initialization

**Location**: `src/app/core/firebase/firebase.config.ts`

```typescript
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore, enableIndexedDbPersistence } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { provideMessaging, getMessaging } from '@angular/fire/messaging';
import { environment } from '../../../environments/environment';

export const firebaseProviders = [
  provideFirebaseApp(() => initializeApp(environment.firebase)),
  provideAuth(() => getAuth()),
  provideFirestore(() => {
    const firestore = getFirestore();
    // Enable offline persistence
    enableIndexedDbPersistence(firestore).catch(err => {
      if (err.code === 'failed-precondition') {
        console.warn('Persistence failed: multiple tabs open');
      } else if (err.code === 'unimplemented') {
        console.warn('Persistence not available in this browser');
      }
    });
    return firestore;
  }),
  provideStorage(() => getStorage()),
  provideMessaging(() => getMessaging())
];
```

**Environment Configuration**:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  firebase: {
    apiKey: "...",
    authDomain: "...",
    projectId: "...",
    storageBucket: "...",
    messagingSenderId: "...",
    appId: "...",
    measurementId: "..."
  }
};
```

### Firestore Offline Persistence

- Enabled by default for PWA offline support
- Caches data locally using IndexedDB
- Queued writes sync when connection restored
- Fallback gracefully if not supported (Safari private mode)

## PWA Configuration

### Service Worker Setup

**Location**: `ngsw-config.json`

```json
{
  "$schema": "./node_modules/@angular/service-worker/config/schema.json",
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app",
      "installMode": "prefetch",
      "resources": {
        "files": [
          "/favicon.ico",
          "/index.html",
          "/*.css",
          "/*.js"
        ]
      }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": {
        "files": [
          "/assets/**",
          "/*.(svg|cur|jpg|jpeg|png|apng|webp|avif|gif|otf|ttf|woff|woff2)"
        ]
      }
    }
  ],
  "dataGroups": [
    {
      "name": "api-firestore",
      "urls": [
        "https://firestore.googleapis.com/**"
      ],
      "cacheConfig": {
        "strategy": "freshness",
        "maxSize": 100,
        "maxAge": "1h",
        "timeout": "10s"
      }
    }
  ]
}
```

**Strategy**:
- Prefetch app shell for instant loading
- Lazy load assets on first access
- Cache Firestore API responses with freshness strategy
- 1-hour cache for Firestore data

### Web App Manifest

**Location**: `public/manifest.webmanifest`

```json
{
  "name": "Sadri - App para Parejas",
  "short_name": "Sadri",
  "description": "Comparte tu vida diaria, ocio, recuerdos y gastos con tu pareja",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ec4899",
  "orientation": "portrait",
  "icons": [
    {
      "src": "assets/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "assets/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ]
}
```

### Offline Behavior

**Graceful Degradation Strategy**:

1. **Read Operations**: Display cached data with "offline" indicator
2. **Write Operations**: Queue in Firestore, show "pending sync" badge
3. **Media Uploads**: Block with message "Please connect to upload photos"
4. **Map**: Show cached tiles, disable live marker updates
5. **Notifications**: Queue for send when online

**Sync State Communication**:

```typescript
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private online = signal(navigator.onLine);
  
  readonly isOnline = this.online.asReadonly();
  
  constructor() {
    window.addEventListener('online', () => this.online.set(true));
    window.addEventListener('offline', () => this.online.set(false));
  }
}
```

Display sync indicator in app header when offline.

## Push Notifications

### FCM Setup

**Service**: `src/app/core/services/notification.service.ts`

```typescript
import { inject, Injectable, signal } from '@angular/core';
import { Messaging, getToken, onMessage } from '@angular/fire/messaging';
import { Firestore, doc, setDoc, Timestamp } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private messaging = inject(Messaging);
  private firestore = inject(Firestore);
  
  private _permissionGranted = signal(false);
  private _fcmToken = signal<string | null>(null);
  
  readonly permissionGranted = this._permissionGranted.asReadonly();
  readonly fcmToken = this._fcmToken.asReadonly();
  
  async requestPermission(): Promise<boolean> {
    try {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      this._permissionGranted.set(granted);
      return granted;
    } catch (error) {
      console.error('Notification permission error:', error);
      return false;
    }
  }
  
  async registerToken(userId: string, coupleId: string): Promise<void> {
    if (!this.permissionGranted()) {
      return;
    }
    
    try {
      const token = await getToken(this.messaging, {
        vapidKey: environment.firebase.vapidKey
      });
      
      this._fcmToken.set(token);
      
      // Store token in Firestore
      const tokenRef = doc(this.firestore, `user_tokens/${userId}`);
      await setDoc(tokenRef, {
        userId,
        coupleId,
        fcmToken: token,
        platform: 'web',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('FCM token registration error:', error);
    }
  }
  
  listenForMessages(): void {
    onMessage(this.messaging, (payload) => {
      console.log('Message received:', payload);
      
      // Show in-app notification
      if (payload.notification) {
        this.showInAppNotification(
          payload.notification.title || '',
          payload.notification.body || ''
        );
      }
    });
  }
  
  private showInAppNotification(title: string, body: string): void {
    // Use Ionic toast or custom notification component
    // TODO: Implement in-app notification UI
  }
}
```

### Cloud Functions for Sending Notifications

Push notifications are triggered by Cloud Functions (server-side):

```typescript
// functions/src/index.ts (Firebase Cloud Functions)
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

// Notify partner when shopping item is added
export const onShoppingItemCreated = functions.firestore
  .document('shopping_items/{itemId}')
  .onCreate(async (snap, context) => {
    const item = snap.data();
    const coupleId = item.coupleId;
    const createdBy = item.createdBy;
    
    // Get partner's user ID (not the one who created it)
    const coupleDoc = await admin.firestore().doc(`couples/${coupleId}`).get();
    const couple = coupleDoc.data();
    const partnerId = couple.partner1Id === createdBy 
      ? couple.partner2Id 
      : couple.partner1Id;
    
    // Get partner's FCM token
    const tokenDoc = await admin.firestore().doc(`user_tokens/${partnerId}`).get();
    if (!tokenDoc.exists) return;
    
    const fcmToken = tokenDoc.data()?.fcmToken;
    if (!fcmToken) return;
    
    // Send notification
    await admin.messaging().send({
      token: fcmToken,
      notification: {
        title: '🛒 Nueva compra',
        body: `Tu pareja añadió: ${item.description}`
      },
      data: {
        type: 'shopping_item',
        itemId: context.params.itemId
      }
    });
  });

// Similar functions for expenses, key dates, etc.
```

### Notification Triggers

1. **Shopping item added**: "Tu pareja añadió: [item]"
2. **Expense added**: "Tu pareja registró un gasto: €[amount]"
3. **Key date reminder**: "Recordatorio: [event] en [days] días"
4. **Trip photos added**: "Tu pareja añadió fotos de [trip]"

## Styling and Design System

### Tailwind Configuration

**Location**: `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899',  // main pink
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
        },
        secondary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',  // main purple
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        }
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 4px 16px rgba(0, 0, 0, 0.15)',
      }
    },
  },
  plugins: [],
};
```

### Design Tokens

Use Ionic CSS variables combined with Tailwind:

```css
/* src/theme/variables.css */
:root {
  --ion-color-primary: #ec4899;
  --ion-color-primary-rgb: 236, 72, 153;
  --ion-color-primary-contrast: #ffffff;
  --ion-color-primary-contrast-rgb: 255, 255, 255;
  --ion-color-primary-shade: #d03e85;
  --ion-color-primary-tint: #ee5aa4;
  
  --ion-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  
  /* Touch targets */
  --ion-touch-target-min: 44px;
  
  /* Spacing scale */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* Border radius */
  --radius-sm: 0.5rem;
  --radius-md: 1rem;
  --radius-lg: 1.5rem;
}
```

### Component Styling Patterns

**Card Pattern**:
```html
<ion-card class="rounded-2xl shadow-card hover:shadow-card-hover transition-shadow p-6">
  <!-- content -->
</ion-card>
```

**Button Pattern**:
```html
<ion-button expand="block" class="h-12 font-semibold rounded-xl">
  <!-- text -->
</ion-button>
```

**Input Pattern**:
```html
<ion-input 
  class="border border-gray-300 rounded-lg px-4 py-3"
  [formControl]="control">
</ion-input>
```

**Spacing Utilities**:
- Use Tailwind spacing scale: `p-4`, `mb-6`, `gap-3`
- Mobile-first: optimize for touch with generous padding
- Consistent card spacing: `p-4` or `p-6` for card content

## MapLibre Integration

### Map Component

**Location**: `src/app/features/recuerdos/components/trip-map/trip-map.component.ts`

```typescript
import { Component, input, effect, viewChild, ElementRef, OnDestroy } from '@angular/core';
import { Map, Marker, Popup } from 'maplibre-gl';
import type { Trip } from '../../../core/models/trip.model';

@Component({
  selector: 'app-trip-map',
  standalone: true,
  template: `
    <div #mapContainer class="w-full h-[300px] rounded-2xl overflow-hidden"></div>
  `,
  styles: [`
    @import 'maplibre-gl/dist/maplibre-gl.css';
  `]
})
export class TripMapComponent implements OnDestroy {
  trips = input.required<Trip[]>();
  
  private mapContainer = viewChild<ElementRef>('mapContainer');
  private map: Map | null = null;
  private markers: Marker[] = [];
  
  constructor() {
    effect(() => {
      const trips = this.trips();
      if (this.map && trips.length > 0) {
        this.updateMarkers(trips);
        this.fitBounds(trips);
      }
    });
  }
  
  async ngAfterViewInit() {
    // Lazy load MapLibre
    const maplibregl = await import('maplibre-gl');
    
    this.map = new maplibregl.Map({
      container: this.mapContainer()!.nativeElement,
      style: 'https://demotiles.maplibre.org/style.json', // or custom style
      center: [0, 0],
      zoom: 2
    });
    
    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');
  }
  
  ngOnDestroy() {
    this.map?.remove();
  }
  
  private updateMarkers(trips: Trip[]): void {
    // Remove existing markers
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
    
    // Add new markers
    trips.forEach(trip => {
      const popup = new Popup({ offset: 25 }).setHTML(`
        <div class="p-2">
          <h3 class="font-semibold">${trip.title}</h3>
          <p class="text-sm text-gray-600">${trip.description}</p>
        </div>
      `);
      
      const marker = new Marker({ color: '#ec4899' })
        .setLngLat([trip.location.lng, trip.location.lat])
        .setPopup(popup)
        .addTo(this.map!);
      
      this.markers.push(marker);
    });
  }
  
  private fitBounds(trips: Trip[]): void {
    if (trips.length === 0) return;
    
    const bounds = trips.reduce((bounds, trip) => {
      return bounds.extend([trip.location.lng, trip.location.lat]);
    }, new maplibregl.LngLatBounds(
      [trips[0].location.lng, trips[0].location.lat],
      [trips[0].location.lng, trips[0].location.lat]
    ));
    
    this.map!.fitBounds(bounds, { padding: 50 });
  }
}
```

**Map Optimization**:
- Lazy load MapLibre only when RecuerdosPage is accessed
- Dispose of map instance on component destroy
- Limit markers to prevent performance issues
- Use clustering for >50 markers (not implemented in MVP)

## Swiper Integration

### Story Viewer with Swiper

**Location**: `src/app/features/recuerdos/components/story-viewer/story-viewer.component.ts`

```typescript
import { Component, input, output, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { Photo } from '../../../core/models/photo.model';

@Component({
  selector: 'app-story-viewer',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // for swiper web components
  template: `
    <div class="fixed inset-0 bg-black z-50 flex flex-col">
      <!-- Progress bars -->
      <div class="absolute top-4 left-4 right-4 flex gap-1 z-10">
        @for (photo of photos(); track photo.id; let i = $index) {
          <div 
            class="flex-1 h-1 rounded-full transition-all"
            [class.bg-white]="i <= currentIndex()"
            [class.bg-gray-700]="i > currentIndex()">
          </div>
        }
      </div>
      
      <!-- Close button -->
      <button 
        (click)="close.emit()"
        class="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center text-white text-2xl"
        aria-label="Cerrar visor de historias">
        ✕
      </button>
      
      <!-- Swiper -->
      <swiper-container
        [initialSlide]="initialIndex()"
        [speed]="300"
        (slidechange)="onSlideChange($any($event))">
        @for (photo of photos(); track photo.id) {
          <swiper-slide>
            <div class="w-full h-full flex flex-col items-center justify-center p-4">
              <img 
                [src]="photo.url" 
                [alt]="photo.caption || 'Foto del viaje'"
                class="max-w-full max-h-[80vh] object-contain" />
              @if (photo.caption) {
                <p class="text-white text-center mt-4 px-4">{{ photo.caption }}</p>
              }
            </div>
          </swiper-slide>
        }
      </swiper-container>
    </div>
  `
})
export class StoryViewerComponent {
  photos = input.required<Photo[]>();
  initialIndex = input<number>(0);
  
  close = output<void>();
  
  currentIndex = signal(this.initialIndex());
  
  onSlideChange(event: any): void {
    const swiper = event.target.swiper;
    this.currentIndex.set(swiper.activeIndex);
  }
}
```

**Swiper Configuration**:
- Use Swiper Web Components (simplest integration)
- Support swipe gestures for navigation
- Show progress indicators at top
- Support keyboard navigation (arrows)
- Preload adjacent images for smooth transitions

**Add Swiper to main.ts**:

```typescript
// src/main.ts
import { register } from 'swiper/element/bundle';

register(); // Register Swiper web components

bootstrapApplication(AppComponent, appConfig);
```

## Date Handling and Parsing

### Date Utility Service

**Location**: `src/app/core/services/date-utils.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { 
  format, 
  parseISO, 
  differenceInDays,
  addDays,
  startOfDay,
  endOfDay,
  isAfter,
  isBefore,
  isEqual
} from 'date-fns';
import { es } from 'date-fns/locale';
import type { Timestamp } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class DateUtilsService {
  
  /**
   * Parse Firestore Timestamp to Date object
   */
  parseTimestamp(timestamp: Timestamp): Date {
    return timestamp.toDate();
  }
  
  /**
   * Format Date for display
   */
  formatDate(date: Date, formatStr: string = 'PPP'): string {
    return format(date, formatStr, { locale: es });
  }
  
  /**
   * Format date range
   */
  formatDateRange(start: Timestamp, end: Timestamp): string {
    const startDate = this.parseTimestamp(start);
    const endDate = this.parseTimestamp(end);
    
    return `${format(startDate, 'dd MMM', { locale: es })} - ${format(endDate, 'dd MMM yyyy', { locale: es })}`;
  }
  
  /**
   * Calculate days between two dates
   */
  daysBetween(start: Date, end: Date): number {
    return differenceInDays(endOfDay(end), startOfDay(start));
  }
  
  /**
   * Calculate "days together" from relationship start date
   */
  daysTogether(startDate: Timestamp): number {
    const start = this.parseTimestamp(startDate);
    const now = new Date();
    return this.daysBetween(start, now);
  }
  
  /**
   * Calculate countdown to a future date
   */
  daysUntil(futureDate: Timestamp): number {
    const future = this.parseTimestamp(futureDate);
    const now = new Date();
    return this.daysBetween(now, future);
  }
  
  /**
   * Parse ISO 8601 string to Date
   */
  parseISO(isoString: string): Date {
    return parseISO(isoString);
  }
  
  /**
   * Format Date back to ISO 8601 string for storage
   */
  toISOString(date: Date): string {
    return date.toISOString();
  }
  
  /**
   * Validate round-trip: parse -> format -> parse
   * Used in property-based testing
   */
  roundTripPreservesDate(isoString: string): boolean {
    const parsed1 = this.parseISO(isoString);
    const formatted = this.toISOString(parsed1);
    const parsed2 = this.parseISO(formatted);
    
    return isEqual(parsed1, parsed2);
  }
}
```

### Date Handling Principles

1. **Store as Firestore Timestamps**: Use `Timestamp.now()` for `createdAt`/`updatedAt`
2. **Parse on Read**: Convert timestamps to `Date` objects for calculation
3. **Format for Display**: Use date-fns with Spanish locale
4. **Timezone Awareness**: Use `startOfDay`/`endOfDay` for consistent day boundaries
5. **Round-Trip Validation**: Ensure parse-format-parse preserves date equality

## Error Handling

### Global Error Handler

**Location**: `src/app/core/error/global-error-handler.ts`

```typescript
import { ErrorHandler, inject, Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private toastController = inject(ToastController);
  
  handleError(error: any): void {
    console.error('Global error:', error);
    
    // Determine user-friendly message
    let message = 'Ocurrió un error inesperado';
    
    if (error?.code === 'permission-denied') {
      message = 'No tienes permiso para realizar esta acción';
    } else if (error?.code === 'unavailable') {
      message = 'No se pudo conectar. Verifica tu conexión a Internet';
    } else if (error?.code === 'not-found') {
      message = 'No se encontró el recurso solicitado';
    }
    
    // Show toast notification
    this.showErrorToast(message);
    
    // Log to analytics/monitoring service (future)
    // this.analyticsService.logError(error);
  }
  
  private async showErrorToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'top',
      color: 'danger',
      buttons: [{ text: 'OK', role: 'cancel' }]
    });
    await toast.present();
  }
}

// Register in app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    // ...
    { provide: ErrorHandler, useClass: GlobalErrorHandler }
  ]
};
```

### Service-Level Error Handling

```typescript
@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private toastController = inject(ToastController);
  
  async addItem(description: string): Promise<void> {
    try {
      const coupleId = this.coupleService.coupleId();
      if (!coupleId) throw new Error('No couple ID');
      
      const itemRef = doc(collection(this.firestore, 'shopping_items'));
      await setDoc(itemRef, {
        coupleId,
        description,
        completed: false,
        createdBy: this.authService.getCurrentUser()!.uid,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error adding shopping item:', error);
      await this.showErrorToast('No se pudo añadir el artículo');
      throw error; // re-throw for component handling if needed
    }
  }
  
  private async showErrorToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      color: 'danger'
    });
    await toast.present();
  }
}
```

### Loading States

Show loading indicators during async operations:

```typescript
@Component({...})
export class HomePage {
  shoppingService = inject(ShoppingService);
  
  loading = this.shoppingService.loading;
  items = this.shoppingService.items;
  
  // Template: <ion-spinner *ngIf="loading()"></ion-spinner>
}
```

### Empty States

Display helpful messages when no data exists:

```html
@if (items().length === 0 && !loading()) {
  <div class="flex flex-col items-center justify-center py-12 text-gray-500">
    <lucide-angular name="shopping-bag" class="w-16 h-16 mb-4"></lucide-angular>
    <p class="text-lg font-medium">No hay artículos en la lista</p>
    <p class="text-sm">Toca el botón + para añadir uno</p>
  </div>
}
```

## Testing Strategy

### Test Environment Setup

The application uses Vitest for unit testing with the following configuration:

**Location**: `vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import angular from '@angular/build/vite-plugin';

export default defineConfig({
  plugins: [angular()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test-setup.ts'
      ]
    }
  }
});
```

### Testing Approach

This application is **NOT suitable for property-based testing** for most features because:

1. **UI Rendering and Layout**: The majority of components (CoupleHeader, cards, navigation) are presentational UI that should use snapshot tests and visual regression tests

2. **Infrastructure**: Firebase integration, service workers, and PWA configuration should use integration tests with 1-3 representative examples

3. **External Service Behavior**: Firestore operations, Firebase Auth, Storage, and FCM are external services we don't test with PBT

4. **Configuration and Setup**: Route guards, Firebase initialization, and environment configuration are one-time setups tested with smoke tests

### Unit Testing Strategy

**Focus on**:
- Business logic in services (balance calculation, filtering)
- Form validation logic
- Utility functions (date formatting, currency formatting)
- Component behavior (not rendering)

**Example: Balance Calculation Test**

```typescript
import { describe, it, expect } from 'vitest';
import { ExpenseService } from './expense.service';

describe('ExpenseService - Balance Calculation', () => {
  it('should calculate correct balance when partner 1 paid more', () => {
    const expenses: Expense[] = [
      { paidBy: 'user1', amount: 50, /* other fields */ },
      { paidBy: 'user2', amount: 30, /* other fields */ }
    ];
    
    const couple: Couple = {
      partner1Id: 'user1',
      partner2Id: 'user2',
      /* other fields */
    };
    
    const balance = service.calculateBalance(expenses, couple);
    
    expect(balance.amount).toBe(10);
    expect(balance.owedBy).toBe('user2');
    expect(balance.owedTo).toBe('user1');
    expect(balance.isBalanced).toBe(false);
  });
  
  it('should show balanced when amounts are equal', () => {
    const expenses: Expense[] = [
      { paidBy: 'user1', amount: 50, /* other fields */ },
      { paidBy: 'user2', amount: 50, /* other fields */ }
    ];
    
    const balance = service.calculateBalance(expenses, couple);
    
    expect(balance.amount).toBe(0);
    expect(balance.isBalanced).toBe(true);
  });
});
```

**Example: Date Utility Test**

```typescript
import { describe, it, expect } from 'vitest';
import { DateUtilsService } from './date-utils.service';

describe('DateUtilsService', () => {
  it('should format date range correctly', () => {
    const start = Timestamp.fromDate(new Date('2024-01-15'));
    const end = Timestamp.fromDate(new Date('2024-01-20'));
    
    const formatted = service.formatDateRange(start, end);
    
    expect(formatted).toBe('15 ene - 20 ene 2024');
  });
  
  it('should calculate days between dates correctly', () => {
    const start = new Date('2024-01-01');
    const end = new Date('2024-01-10');
    
    const days = service.daysBetween(start, end);
    
    expect(days).toBe(9);
  });
});
```

### Integration Testing

Use integration tests for:
- Authentication flow (login → home page navigation)
- Firestore read/write operations (1-2 examples with mock Firebase)
- Route guard behavior
- Service worker registration

### Component Testing

Test component behavior (not rendering details):

```typescript
import { describe, it, expect, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePage } from './home.page';
import { ShoppingService } from './services/shopping.service';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let mockShoppingService: ShoppingService;
  
  beforeEach(async () => {
    mockShoppingService = {
      items: signal([]),
      loading: signal(false),
      subscribeToItems: vi.fn(),
      addItem: vi.fn(),
      toggleComplete: vi.fn()
    } as any;
    
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        { provide: ShoppingService, useValue: mockShoppingService }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
  });
  
  it('should subscribe to items on init', () => {
    component.ngOnInit();
    
    expect(mockShoppingService.subscribeToItems).toHaveBeenCalledWith(
      expect.any(String)
    );
  });
  
  it('should call service when toggling item completion', async () => {
    await component.toggleComplete('item-123');
    
    expect(mockShoppingService.toggleComplete).toHaveBeenCalledWith('item-123');
  });
});
```

### Testing Coverage Goals

- **Services**: >80% coverage for business logic
- **Components**: Test behavior, not rendering (50-60% coverage acceptable)
- **Integration**: Cover critical user flows (auth, CRUD operations)
- **Accessibility**: Manual testing with screen readers and keyboard navigation

## Accessibility

### WCAG Compliance Requirements

Target: **WCAG 2.1 Level AA** compliance

### Key Accessibility Features

**1. Semantic HTML**
- Use proper heading hierarchy (`<h1>`, `<h2>`, etc.)
- Use `<button>` for clickable actions, not `<div>` with click handlers
- Use `<nav>` for navigation regions
- Use `<main>` for main content area

**2. ARIA Labels**
- All interactive elements have accessible names
- Icon-only buttons include `aria-label`
- Form inputs have associated labels

```html
<button aria-label="Añadir artículo a la lista">
  <lucide-angular name="plus"></lucide-angular>
</button>

<ion-input 
  [formControl]="descriptionControl"
  label="Descripción"
  labelPlacement="floating">
</ion-input>
```

**3. Keyboard Navigation**
- All interactive elements are keyboard accessible
- Focus visible with clear outline
- Logical tab order
- Escape key closes modals/dialogs

**4. Color Contrast**
- Text contrast ratio ≥4.5:1 for normal text
- Text contrast ratio ≥3:1 for large text (18pt+)
- Interactive elements have sufficient contrast

**5. Touch Targets**
- Minimum 44x44 CSS pixels for all touch targets
- Adequate spacing between adjacent targets

**6. Focus Management**
- Visible focus indicators on all interactive elements
- Focus trapped in modals when open
- Focus returned to trigger element when modal closes

**7. Reduced Motion**
- Respect `prefers-reduced-motion` media query
- Disable non-essential animations when requested

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**8. Screen Reader Support**
- Proper `alt` text for images
- Descriptive link text (avoid "click here")
- Status messages announced with `role="status"` or `role="alert"`

```html
<div role="status" aria-live="polite" class="sr-only">
  {{ loadingMessage() }}
</div>
```

### Accessibility Testing

**Manual Testing Checklist**:
- [ ] Navigate entire app with keyboard only
- [ ] Test with VoiceOver (iOS) or TalkBack (Android)
- [ ] Verify color contrast with browser DevTools
- [ ] Test with browser zoom at 200%
- [ ] Test with reduced motion enabled

**Note**: Full WCAG validation requires manual testing with assistive technologies and expert accessibility review. Automated tools catch only ~30% of accessibility issues.

## Performance Optimization

### Core Web Vitals Targets

- **LCP (Largest Contentful Paint)**: <2.5s
- **FID (First Input Delay)**: <100ms
- **CLS (Cumulative Layout Shift)**: <0.1

### Optimization Strategies

**1. Code Splitting and Lazy Loading**
- Lazy load feature routes
- Lazy load MapLibre only when needed
- Lazy load Swiper only when StoryViewer opens

**2. Image Optimization**
- Compress images client-side before upload (>2MB)
- Use thumbnails for lists and grids
- Use WebP format where supported
- Implement lazy loading for images with `loading="lazy"`

```html
<img 
  [src]="photo.thumbnailUrl" 
  loading="lazy"
  alt="{{ photo.caption }}" />
```

**3. Bundle Size Optimization**
- Use Angular tree-shaking with production builds
- Analyze bundle size with `ng build --stats-json`
- Avoid importing entire libraries (import specific functions)

```typescript
// ❌ Bad
import * as dateFns from 'date-fns';

// ✅ Good
import { format, differenceInDays } from 'date-fns';
```

**4. Firestore Query Optimization**
- Create composite indexes for complex queries
- Limit query results when appropriate
- Use pagination for large lists (future enhancement)

**5. OnPush Change Detection**
- Use OnPush change detection with signals
- Signals automatically notify Angular of changes

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ...
})
```

**6. Virtual Scrolling**
- Implement virtual scrolling for large expense lists (future)
- Use `@angular/cdk/scrolling`

### Performance Monitoring

Use Lighthouse and Firebase Performance Monitoring:
- Run Lighthouse audits regularly
- Monitor Core Web Vitals in production
- Track slow Firestore queries

## Deployment and Build

### Production Build

```bash
ng build --configuration production
```

**Build Optimizations Applied**:
- Ahead-of-time (AOT) compilation
- Tree-shaking to remove unused code
- Minification of JavaScript and CSS
- Bundle splitting for optimal caching
- Service worker generation for offline support

### Firebase Hosting Deployment

**Setup**:

```bash
firebase init hosting
firebase deploy --only hosting
```

**firebase.json Configuration**:

```json
{
  "hosting": {
    "public": "dist/sadri2.0/browser",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        "source": "ngsw-worker.js",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache"
          }
        ]
      }
    ]
  }
}
```

**Deployment Strategy**:
1. Build production bundle
2. Deploy to Firebase Hosting
3. Deploy Firestore Security Rules
4. Deploy Storage Security Rules
5. Deploy Cloud Functions (for notifications)

### Environment Configuration

**Development**: `src/environments/environment.ts`
**Production**: `src/environments/environment.prod.ts`

Use Angular environment replacement for Firebase config:

```typescript
// environment.ts (development)
export const environment = {
  production: false,
  firebase: {
    // dev Firebase project
  }
};

// environment.prod.ts (production)
export const environment = {
  production: true,
  firebase: {
    // prod Firebase project
  }
};
```

## Conclusion

This technical design provides a comprehensive architecture for the couples PWA application. Key design decisions:

1. **Standalone Components**: Modern Angular architecture with signals
2. **Firebase Backend**: Firestore for data, Storage for media, FCM for notifications
3. **Mobile-First**: Touch-optimized UI with Ionic and Tailwind
4. **Security**: Couple-based data isolation enforced by Firestore rules
5. **Performance**: Lazy loading, image optimization, offline support
6. **Accessibility**: WCAG 2.1 AA compliance target
7. **Maintainability**: Feature-based organization, clear separation of concerns

The design prioritizes correctness, security, and mobile UX while maintaining a simple, maintainable codebase suitable for a two-person development team.
