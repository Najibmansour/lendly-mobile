Searched codebase for "", no results

Codebase overview

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/package.json)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/app.json)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/README.md)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/app/_layout.tsx)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/context/AuthContext.tsx)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/app/%28tabs%29/_layout.tsx)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/lib/react-query.ts)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/api/client.ts#1-1), lines 1 to 80

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/api)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/components/listing/index.ts)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/types/api.ts#1-1), lines 1 to 100

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/api/auth.ts)

Searched for regex `interface.*Dto|type.*Dto` (`**/src/types/api.ts`), 11 results

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/types/listing.ts)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/api/listings.ts#1-1), lines 1 to 60

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/api/bookings.ts#1-1), lines 1 to 60

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/app)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/src/app/%28auth%29/_layout.tsx)

Read [](file:///c%3A/Users/Najib/Documents/Projects/lendly/lendly-mobile-master/lendly-mobile-master/tailwind.config.js#1-1), lines 1 to 40

Read [](file:///c%3A/Users/Najib/AppData/Roaming/Code/User/workspaceStorage/7899ff94cd75d77734338941bdb893fc/GitHub.copilot-chat/chat-session-resources/e3d801d5-4f8c-45a3-801c-c5f975eb62fd/call_05409279__vscode-1778189585490/content.txt#1-1), lines 1 to 200

## Lendly Mobile Codebase Overview

Here's a thorough breakdown of the lendly-mobile project based on the codebase exploration:

### **Project Description**

Lendly is a rental marketplace mobile app built with Expo (React Native) and TypeScript. It connects renters with item owners, similar to Airbnb for personal items. The app handles browsing listings, creating rentals, booking management, and availability scheduling.

### **Technologies & Frameworks**

- **Framework**: Expo SDK 54 (React Native 0.81.5)
- **Routing**: Expo Router 6 (file-based routing)
- **State Management**: React Query 5 (server state), React Context (auth)
- **Forms**: React Hook Form + Zod validation
- **Styling**: NativeWind 4 (Tailwind CSS for React Native)
- **API**: Axios with interceptors & token refresh
- **Storage**: Expo Secure Store (secure tokens), Async Storage
- **Maps**: MapBox (@rnmapbox/maps)
- **UI**: Lucide React Native icons, custom NativeWind components
- **Language**: TypeScript 5.9
- **Platforms**: iOS, Android, Web

### **Project Structure**

```
src/
├── app/                    # Expo Router pages (file-based routing)
│   ├── (auth)/            # Auth stack - Login, Register
│   ├── (tabs)/            # Tab navigation (Home, Create, Bookings, Profile)
│   ├── book/[id].tsx      # Book item modal
│   ├── booking/[id].tsx   # Booking details
│   ├── listing/[id]/      # Listing details + edit/availability
│   ├── profile/edit.tsx   # Profile editing
│   ├── _layout.tsx        # Root layout with providers
│   └── global.css         # Global Tailwind styles
├── api/                   # API client & endpoints
├── components/            # Reusable UI components
├── context/               # React Context (Auth)
├── hooks/                 # Custom hooks
├── lib/                   # Utilities & config
├── types/                 # TypeScript definitions
└── data/                  # Static data (locations.json)
```

### **Main Features**

#### **1. Authentication**

- JWT-based auth with access/refresh tokens
- Secure keychain storage (Expo Secure Store)
- Automatic token refresh on 401 responses
- Protected routes with redirect to login

#### **2. Listings Management**

- Browse listings with search/filters
- 5-step creation process: Basic Info → Pricing → Photos → Location → Review
- Edit/Delete owned listings
- Image uploads with progress
- Map-based location selection

#### **3. Bookings**

- Quote generation for price estimates
- Booking workflow: PENDING → CONFIRMED/DECLINED → COMPLETED
- Dual roles: Renter (requests) & Owner (manages)
- Issue reporting system

#### **4. Availability Management**

- Block unavailable dates
- Calendar view prevents double-booking
- Owner-only availability editing

#### **5. User Profile**

- Profile editing (name, avatar, email)
- Separate booking views for renter/owner roles

### **Routing Architecture**

Uses Expo Router's file-based routing:

- `(auth)`: Login/Register screens
- `(tabs)`: Main tabbed interface (Home/Create/Bookings/Profile)
- Dynamic routes: `book/[id]`, `booking/[id]`, `listing/[id]`
- Protected routes via AuthContext

### **State Management**

- **Auth**: React Context with secure storage
- **Server State**: React Query with caching (5min stale time)
- Automatic logout clears all cached data

### **API Integration**

- Base URL via env variable (`EXPO_PUBLIC_API_BASE_URL`)
- Axios with auth interceptors
- Token refresh queue handling
- Comprehensive endpoints for auth, listings, bookings, availability, quotes, users
- TypeScript types for all API models

The codebase is well-structured with clear separation of concerns, modern React Native patterns, and robust error handling. It's production-ready with proper authentication, caching, and offline considerations.
