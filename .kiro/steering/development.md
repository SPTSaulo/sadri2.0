---
inclusion: always
---

# Kiro Steering — Development Guidelines

## 1. Product context

This is a mobile-first couples application/PWA.

The primary user experience is two people sharing a private digital space for:
- daily life
- tasks
- shopping
- dates and leisure
- trips and memories
- photos and stories
- shared expenses
- calendar events
- places and maps
- reminders and notifications

The reference UI uses a warm, rounded, playful and premium mobile aesthetic.

Always optimize for mobile touch interaction first.

## 2. Core engineering principles

Prioritize:
1. Correctness
2. Security
3. Maintainability
4. Mobile UX
5. Performance
6. Accessibility
7. Simplicity

Prefer the simplest architecture that solves the current problem.

Do not over-engineer features before they are needed.

Keep business logic out of presentation components.

## 3. Angular conventions

Use modern standalone Angular APIs.

Prefer:
- standalone components
- signals for local/reactive UI state
- computed signals for derived state
- inject() where it improves clarity
- feature-based organization
- lazy-loaded routes for feature areas
- Reactive Forms
- typed inputs/outputs
- strict TypeScript

Avoid:
- unnecessary NgModules
- giant components
- giant services
- global mutable state
- any type
- implicit `any`
- business logic embedded in templates

Components should primarily coordinate UI state and user interaction.

Services should contain reusable business/data logic.

## 4. State management

Use the smallest appropriate state mechanism.

Order of preference:
1. Component-local state
2. Angular Signals
3. Feature-level service with signals
4. Firebase/Firestore as the source of truth for shared persistent data
5. A dedicated global state library only if the application proves it needs one

Do not introduce NgRx by default.

Avoid duplicating Firestore state into multiple unrelated stores.

## 5. Firebase architecture

Firebase is the backend.

Use:
- Firebase Auth for authentication
- Firestore for structured application data
- Storage for media
- FCM for push notifications

Use AngularFire where it provides a clean Angular integration.

Keep Firebase access behind feature/core services.

Examples:
- AuthService
- CoupleService
- TaskService
- ShoppingService
- TripService
- StoryService
- ExpenseService
- CalendarService
- NotificationService

Components should not directly manipulate Firestore collections unless there is a strong architectural reason.

## 6. Security

Treat all client input as untrusted.

Firebase Security Rules are mandatory for production.

Rules must enforce:
- authenticated access where required
- couple membership
- ownership/access boundaries
- valid write operations
- least privilege

Never rely on UI restrictions for security.

Never expose admin credentials or service-account keys in the frontend.

Validate important data both client-side for UX and server/security-rule side where applicable.

## 7. Couple model

The couple is the main security and data boundary.

A user may belong to one or more couples only if the product model explicitly supports it.

For shared resources, always establish the relationship to the couple.

Before implementing a new shared feature, answer:
- Which couple owns this data?
- Who can read it?
- Who can write it?
- Can either partner delete it?
- Does the data need an audit timestamp/user?

Use consistent fields such as:
- id
- coupleId
- createdAt
- updatedAt
- createdBy
- updatedBy

Use Firestore server timestamps where appropriate.

## 8. UI / UX rules

The application should look custom-built.

Use:
- large touch targets
- rounded cards
- generous spacing
- bottom navigation
- mobile-friendly sheets/modals
- subtle shadows
- clear visual hierarchy
- playful but restrained animations
- consistent iconography
- responsive layouts

Do not:
- default to desktop tables
- use tiny controls
- rely on hover for essential actions
- use browser alerts for normal application UX
- make important actions difficult to reach with one hand

Touch targets should generally be at least approximately 44x44 CSS pixels.

## 9. Design system

Use Tailwind for layout and styling.

Use Ionic for mobile primitives and behavior.

Use Lucide for icons.

Create reusable application components for repeated patterns, for example:
- CoupleHeader
- CoupleAvatar
- TaskCard
- ShoppingList
- EventCard
- TripCard
- PhotoStory
- StoryViewer
- ExpenseCard
- BalanceCard
- BottomNavigation

Do not copy/paste the same visual structure across multiple features.

When a visual pattern appears three or more times, consider extracting a reusable component.

## 10. Animations

Animations should communicate state and improve perceived quality.

Use Angular/CSS animations first.

Use Motion or another animation dependency only when it provides a meaningful benefit.

Good uses:
- opening/closing sheets
- page transitions
- completing tasks
- adding/removing cards
- story transitions
- roulette rotation
- subtle feedback after actions

Avoid:
- excessive animation
- animations that delay interaction
- animations that cause layout jumps
- essential information conveyed only through animation

Respect reduced-motion preferences.

## 11. Photos and stories

Photos are a major product feature.

Use:
- Firebase Storage for media
- Firestore for metadata
- Swiper for story/carousel interactions

Do not store image binaries directly in Firestore.

Before upload:
- resize when appropriate
- compress client-side where appropriate
- prefer efficient image formats
- generate/use thumbnails for grids
- avoid loading full-resolution images into lists

Story UX should support:
- progress indicators
- tap previous/next
- swipe where appropriate
- pause while holding
- close gesture
- image/video content
- captions
- timestamps
- optional location

## 12. Maps

Use MapLibre GL JS.

Map-related logic belongs inside the memories/maps feature.

Do not make the whole application depend on the map library.

Avoid unnecessary map initialization/re-rendering.

Only load map functionality when the map feature is needed.

## 13. Calendar

Use date-fns for date calculations.

Start with a custom calendar UI if the product requirements are simple.

Only introduce a full calendar library when requirements justify it.

Calendar events should support a consistent domain model with:
- title
- start
- end
- timezone where relevant
- coupleId
- createdBy
- reminder settings
- optional location
- optional recurrence

Store dates consistently and handle timezone boundaries deliberately.

## 14. Notifications

Use Firebase Cloud Messaging for push notifications.

Notifications should be:
- relevant
- actionable
- non-spammy
- tied to a real event

Examples:
- partner added a task
- upcoming anniversary
- calendar reminder
- partner added an expense
- new shared memory

Never assume notification permission has been granted.

Gracefully handle unsupported browsers and denied permissions.

## 15. Offline behavior

The PWA should degrade gracefully when offline.

Use Firestore's offline capabilities where appropriate.

Do not pretend that every operation is guaranteed to work offline.

Clearly distinguish:
- locally cached/readable data
- pending writes
- network-dependent operations such as push registration or some media operations

The UI should communicate sync state when it matters.

## 16. Routing

Top-level areas:

- /home
- /ocio
- /recuerdos
- /gastos

Feature routes should be lazy loaded where practical.

Protect authenticated/private routes.

Do not duplicate navigation logic across pages.

## 17. Forms and validation

Use Angular Reactive Forms.

Validate:
- required fields
- numeric ranges
- dates
- strings
- file constraints
- domain-specific rules

Show validation errors in a user-friendly way.

Never rely only on disabled buttons for validation.

## 18. TypeScript rules

Strict TypeScript is mandatory.

Avoid `any`.

Prefer explicit domain interfaces/models.

Use discriminated unions when they improve correctness.

Prefer immutable updates for state.

Do not silence compiler errors with casts unless the reason is understood and documented.

## 19. Error handling

Never swallow errors silently.

For expected user-facing failures:
- show a useful message
- preserve user input when possible
- offer retry when appropriate

For unexpected errors:
- log useful diagnostic information
- avoid leaking sensitive information to the UI

Do not expose Firebase internal errors verbatim to users.

## 20. Performance

Mobile performance matters.

Prefer:
- lazy-loaded feature routes
- image thumbnails
- efficient image formats
- OnPush-compatible reactive patterns
- signals
- virtualized lists when lists become large
- avoiding unnecessary subscriptions
- cleanup of subscriptions/resources
- avoiding large dependencies for small features

Do not optimize prematurely, but do measure obvious bottlenecks.

## 21. Accessibility

The app must be usable with:
- keyboard navigation where applicable
- screen readers
- sufficient color contrast
- visible focus states
- semantic HTML
- accessible labels
- reduced motion preferences

Do not use icons without accessible labels when the icon is the only control content.

Do not encode meaning only through color.

## 22. Testing

For new business logic:
- add unit tests when practical

For important user flows:
- add integration/e2e coverage when the project testing setup supports it

High-priority flows include:
- authentication
- couple invitation/joining
- creating tasks
- adding expenses
- calculating balances
- creating calendar events
- uploading/viewing photos
- story navigation
- security boundaries

Do not write tests that merely mirror implementation details.

Test behavior and business rules.

## 23. Git conventions

Keep commits small and meaningful.

Preferred commit prefixes:
- feat:
- fix:
- refactor:
- test:
- chore:
- docs:
- perf:

Examples:
- `feat: add shared shopping list`
- `fix: prevent duplicate expense creation`
- `refactor: extract couple data service`

Do not commit:
- secrets
- Firebase service-account files
- local environment credentials
- generated temporary files
- unrelated formatting changes

## 24. Development workflow

Before implementing a feature:

1. Understand the requirement.
2. Inspect existing related code.
3. Identify the feature/domain owner.
4. Check existing reusable components/services.
5. Decide the data model if persistence is involved.
6. Consider security rules.
7. Implement the smallest coherent change.
8. Run formatting/lint/tests.
9. Run a production build when appropriate.
10. Review the resulting UX on a mobile viewport.

Do not rewrite unrelated code.

## 25. Definition of done

A feature is not complete merely because it compiles.

It should:
- meet the stated requirements
- follow the project architecture
- have appropriate loading/error/empty states
- work on mobile
- handle relevant edge cases
- respect authentication/security boundaries
- avoid unnecessary dependencies
- pass relevant tests
- pass the production build
- not introduce console errors or obvious accessibility regressions

## 26. Product quality rule

When implementing a feature, think like both:
- a senior Angular engineer
- a mobile product designer

Do not optimize only for code correctness.

The final result should feel cohesive with the couple-app experience shown in the reference mockups.
