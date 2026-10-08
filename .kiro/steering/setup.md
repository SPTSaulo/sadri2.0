---
inclusion: auto
name: project-setup
description: Use this steering when creating, configuring, bootstrapping, upgrading, or troubleshooting the project setup, dependencies, Angular/Ionic/Firebase/PWA configuration, local development environment, GitHub Pages deployment, or initial project structure.
---

# Kiro Steering — Project Setup

## 1. Project purpose

This repository contains a mobile-first Progressive Web App (PWA) for couples.

The application is designed around a shared couple space with:
- Home/dashboard
- Shared tasks and shopping lists
- Leisure/date ideas and a date roulette
- Memories, trips, albums and Instagram-style stories
- Shared expenses and balance settlement
- Interactive calendar and events
- Interactive maps and saved places
- Push notifications
- Photo/video storage
- Offline-friendly PWA behavior

The visual direction is warm, modern, playful and premium, based on the provided mobile mockups. The application must feel like a real mobile app, not a desktop website squeezed into a phone.

## 2. Technology decisions

Use this stack unless an explicit project decision changes it:

### Frontend
- Angular, standalone APIs
- TypeScript with strict mode
- Angular Router
- Angular Signals for local/application state where appropriate
- RxJS for asynchronous streams and Firebase integrations
- Reactive Forms for forms and validation

### UI
- Ionic Angular for mobile-oriented primitives, navigation, modals, sheets, toasts and mobile behavior
- Tailwind CSS for styling and layout
- Lucide Angular for icons
- Prefer custom application components over generic library styling

Ionic is infrastructure, not the visual identity. Do not make the application look like a default Ionic app.

### Backend / services
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Cloud Messaging
- Firebase App Check where appropriate

Use AngularFire for Angular/Firebase integration.

### PWA
- Angular Service Worker / Angular PWA support
- The application must remain usable on mobile browsers and be installable as a PWA.

### Maps
- MapLibre GL JS

### Media / interaction
- Swiper for carousels and story navigation
- date-fns for date manipulation
- Prefer native Angular/CSS solutions before adding another dependency.

### Future native application
- Keep the architecture compatible with Capacitor.
- Do not add Capacitor unless the task explicitly requires native packaging.

### Hosting
- GitHub repository
- GitHub Actions for CI/CD
- GitHub Pages for the PWA deployment

## 3. Environment and package management

- Use the Node.js LTS version compatible with the current Angular version.
- Prefer the current stable Angular release unless the repository already pins another version.
- Use npm unless the repository explicitly changes package manager.
- Never introduce a second package manager.
- Commit package-lock.json.
- Do not install libraries simply because they are popular. Every dependency must solve a real requirement.
- Before adding a dependency, check whether Angular, Ionic, Tailwind, Firebase or browser APIs already provide the required capability.
- Avoid duplicate libraries with overlapping responsibilities.

## 4. Initial project structure

Prefer this structure:

src/app/
  core/
    auth/
    firebase/
    guards/
    services/
    models/

  shared/
    components/
    directives/
    pipes/

  layout/
    app-shell/
    bottom-navigation/
    header/

  features/
    home/
    ocio/
      planes/
      ruleta/
      peliculas/
      libros/
    recuerdos/
      viajes/
      albums/
      stories/
      mapas/
    gastos/
    calendario/
    pareja/

Organize code primarily by feature. Do not create huge global folders containing unrelated components.

## 5. Firebase configuration

Firebase configuration must be centralized.

Components and pages must not directly contain Firebase initialization logic.

Prefer this flow:

UI
  -> feature service
  -> Firebase/AngularFire service
  -> Firestore / Storage / Auth / Messaging

Never scatter Firebase SDK initialization throughout components.

Never commit secrets, service-account JSON files, private keys or credentials.

Client-side Firebase configuration values are not treated as server secrets. Security must come from Firebase Security Rules, Authentication and App Check where appropriate.

## 6. Firestore architecture

The core domain is the couple, not an individual user.

Conceptually organize shared data around:

couples/{coupleId}

with domains such as:
- members
- tasks
- shopping
- events
- trips
- albums
- stories
- expenses
- plans

Keep the data model normalized enough to avoid unnecessary duplication, while denormalizing intentionally when it improves read performance and security.

Every shared resource must be associated with a coupleId or be reachable through a couple membership relationship.

Security rules must ensure that a user can only access data belonging to a couple they are a member of.

## 7. PWA setup

The application must:
- have a valid web manifest
- use a service worker
- cache application assets appropriately
- work over HTTPS in production
- support installation on mobile browsers
- handle service-worker updates predictably

Do not introduce SSR unless there is an explicit requirement.

## 8. GitHub setup

The repository should use:
- main as the default branch
- GitHub Actions for validation/build/deployment
- GitHub Pages for the PWA

CI should at minimum run:
1. dependency installation
2. formatting/lint checks where configured
3. unit tests
4. production build

Do not commit generated build output unless the chosen GitHub Pages strategy explicitly requires it.

## 9. Setup workflow

When asked to set up or repair the project:

1. Inspect the existing repository before changing anything.
2. Check package.json, Angular configuration, tsconfig files, Git configuration and existing .kiro files.
3. Reuse existing configuration when it is valid.
4. Avoid destructive migrations without explicit approval.
5. Install only required dependencies.
6. Configure Angular, Ionic, Tailwind, Firebase and PWA in small verifiable steps.
7. Run the project after significant setup changes.
8. Run tests/build before declaring setup complete.
9. Report what was changed and any manual Firebase/GitHub configuration still required.

## 10. Do not

- Do not replace Angular with React/Vue/etc.
- Do not introduce Angular Material as the main design system.
- Do not use Bootstrap.
- Do not create a generic desktop-first layout.
- Do not hard-code Firebase credentials into services/components.
- Do not disable TypeScript strictness to make code compile.
- Do not add NgRx unless the project genuinely requires it and the decision is explicit.
- Do not add a large UI component library on top of Ionic + Tailwind.
- Do not make broad dependency upgrades unrelated to the requested task.

## 11. Definition of setup complete

The setup is considered complete only when:
- the application starts locally
- Angular compiles successfully
- Ionic is integrated
- Tailwind is working
- Firebase is configured without secrets committed
- PWA support is configured
- the main application shell can be rendered
- production build succeeds
- Git repository is clean except for intentional changes
- GitHub deployment configuration is documented or working
