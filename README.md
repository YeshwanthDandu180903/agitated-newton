# 🚀 Agitated Newton — Field Sales Management & Live Telemetry Platform

An end-to-end, real-time enterprise field sales tracking system built with **Flutter** (Android/iOS Mobile App), **Next.js 14** (Admin Web Dashboard), and **Node.js + Express + Prisma** (Backend API & Database).

---

## 📌 Executive Overview

Agitated Newton provides full operational visibility over field sales representatives. It combines real-time GPS telemetry, live hardware battery monitoring, geotagged visit photos, duplicate visit detection, and automated petrol reimbursement calculations into a sleek, zero-flicker admin web dashboard.

---

## 🛠️ Architecture & Tech Stack

```
                                  +-----------------------+
                                  |   Flutter Mobile App  |
                                  |  (Sales Rep Device)   |
                                  +-----------+-----------+
                                              |
                                              | HTTPS / JSON (10s Pings)
                                              v
                                  +-----------------------+
                                  | Node.js / Express API |
                                  |   (TypeScript Server) |
                                  +-----------+-----------+
                                              |
                                              | Prisma ORM
                                              v
                                  +-----------------------+
                                  | SQLite / PostgreSQL   |
                                  |   (Persistence Layer) |
                                  +-----------+-----------+
                                              ^
                                              | REST Polling / Telemetry
                                              |
                                  +-----------+-----------+
                                  |  Next.js Admin Panel  |
                                  |   (Google Live Map)   |
                                  +-----------------------+
```

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Mobile App** | Flutter (Dart), `geolocator`, `battery_plus`, `image_picker`, `permission_handler`, `http`, `provider` |
| **Backend API** | Node.js, Express, TypeScript, Prisma ORM, SQLite (`dev.db`), CORS |
| **Admin Web Panel** | Next.js 14, React 18, TailwindCSS, Google Maps JS API (`@googlemaps/js-api-loader`), Lucide Icons |

---

## ✨ Key System Features

### 🔐 1. Authentication & Role Control
- **Plain Email & Password Auth**: Instant access without complex token barriers during field testing.
- **Seeded Accounts**:
  - **Admin**: `admin@sales.com` / `admin123`
  - **Salesperson (Ravi Kumar)**: `sales@sales.com` / `sales123`

### 📱 2. Mobile App (Flutter)
- **Interactive Check-In / Check-Out**: Toggle tracking state dynamically.
- **Live Telemetry Engine**: Stream real hardware battery % (`battery_plus`) and high-accuracy GPS coordinates (`geolocator`) every 10 seconds.
- **Native Camera Capture**: Take geotagged visit photos proof directly with `image_picker`.
- **Permission Onboarding**: Integrated runtime permissions flow for Location and Camera access.

### 🌐 3. Admin Web Dashboard (Next.js 14)
- **Live Field Sales Map**: Direct Google Maps JavaScript API integration with dark mode map styling.
- **Zero-Flicker Marker Updates**: Single Google Map DOM instance initialization with smooth marker positioning (`marker.setPosition`) and auto-panning (`map.panTo`).
- **Interactive Sales Rep InfoWindows**: Displays live status (`🟢 ACTIVE` / `🔴 CHECKED_OUT`), battery level, distance traveled, and completed visits.
- **Sales Rep Activity Cards**: Live metric overview cards with fast status filtering.

---

## 📂 Repository Structure

```
agitated-newton/
├── admin/                  # Next.js 14 Admin Web Dashboard
│   ├── src/
│   │   ├── app/            # Next.js App Router pages
│   │   ├── components/     # UI Components (GoogleLiveMap.tsx, etc.)
│   │   └── lib/            # Utilities and type definitions
│   └── .env                # Config (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
│
├── backend/                # Express & Prisma Backend Server
│   ├── prisma/             # Schema definitions and database seeds
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       └── index.ts        # Express REST API routes & telemetry logic
│
└── mobile/                 # Flutter Cross-Platform App
    ├── android/            # Android Native Config & AndroidManifest
    ├── lib/
    │   ├── models/         # State data models
    │   ├── services/       # Tracking & Telemetry service
    │   └── views/          # Flutter UI Screens (Consent, Home, Visit)
    └── pubspec.yaml        # Flutter dependencies
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- Node.js `v18+` & npm
- Flutter SDK `v3.x`
- Android Studio / Android SDK (for physical device debugging)
- ADB connected device (`adb devices`)

---

### 2. Backend Setup
```bash
cd backend
npm install
npx prisma db push --force-reset
npx ts-node prisma/seed.ts
npx ts-node src/index.ts
# Backend server runs on http://localhost:4000
```

---

### 3. Admin Dashboard Setup
```bash
cd admin
npm install

# Create .env file with your Google Maps API Key:
# NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"

npm run dev
# Admin Dashboard runs on http://localhost:3000
```

---

### 4. Mobile App Setup
```bash
# Enable port forwarding for physical device debugging
adb reverse tcp:4000 tcp:4000

cd mobile
flutter pub get
flutter run -d <YOUR_DEVICE_ID>
```

---

## 🛣️ Project Phases & Roadmap

### ✅ Phase 1: Core Foundation & Hardware Telemetry (COMPLETED)
- [x] Plain email/password authentication (`admin@sales.com` & `sales@sales.com`).
- [x] Flutter mobile app with check-in/out and permission onboarding.
- [x] Live hardware telemetry streaming (GPS + Battery %) every 10 seconds.
- [x] Native camera integration for visit proof photos.
- [x] Zero-flicker Google Maps live monitoring on Next.js Admin Panel.
- [x] Clean database seed & real-time REST API pings.

---

### 🚧 Phase 2: Route History & Offline Sync (NEXT PHASE)
- [feature] **GPS Route Trail History**: Play back historical polyline movement trails for any selected date and rep.
- [feature] **Offline Telemetry Queueing**: Store location pings and visit photos in SQLite/Isar on mobile when internet is disconnected, auto-syncing upon reconnection.
- [feature] **Geofenced Garage Check-In**: Automatically verify if the salesperson's GPS pin matches the garage's registered coordinates within 50 meters.

---

### 🔮 Phase 3: Analytics & Reimbursements (COMING PHASE)
- [feature] **Automated Petrol Reimbursement Engine**: Calculate daily travel compensation at fixed rates (e.g., ₹8.00 / km) based on verified distance.
- [feature] **Visit & Lead Analytics**: Interactive chart dashboards for visits completed, conversion rates, and average garage visit duration.
- [feature] **Exportable CSV / PDF Reports**: Generate official daily/monthly field activity reports for management review.

---

### 🛡️ Phase 4: Anti-Cheat & Enterprise Security (FUTURE PHASE)
- [feature] **Mock Location Detection**: Alert admins if Mock Location / Fake GPS apps are detected on the mobile device.
- [feature] **Speeding & Telemetry Anomaly Flags**: Highlight unrealistic location jumps (e.g. >120 km/h) or battery telemetry spoofing.
- [feature] **JWT Token Authentication**: Upgrade plain authentication to secure JWT / OAuth2 refresh token security.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
