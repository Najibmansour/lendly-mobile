# Lendly Mobile App

A rental marketplace mobile application built with Expo (React Native), TypeScript, and NativeWind.

## Features
- **Authentication**: JWT-based auth (Login, Register, Refresh Token)
- **Listings**: Browse, Search, Filter, Create, Edit, Delete
- **Bookings**: Request quotes, Book items, Manage status (Accept/Decline/Cancel)
- **Availability**: Manage unavailability blocks for listings
- **Profile**: User profile management

## Tech Stack
- **Framework**: Expo (SDK 54)
- **Routing**: Expo Router
- **State Management**: React Query (Server State), React Context (Auth)
- **Styling**: NativeWind (Tailwind CSS)
- **Forms**: React Hook Form + Zod
- **API Client**: Axios

## Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo Go app on your device (or simulator)

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the root directory (if not exists) and add:
   ```env
   EXPO_PUBLIC_API_BASE_URL=http://your-api-url.com/v1
   ```
   *Note: For Android emulator, use `http://10.0.2.2:3000/v1` if running local backend.*
   *Note: For iOS simulator, use `http://localhost:3000/v1`.*

3. **Run the App**
   ```bash
   npm start
   ```

## Folder Structure
- `app/`: Expo Router pages and layouts
- `src/api/`: API client and endpoints
- `src/components/`: Reusable UI and domain components
- `src/context/`: React Context (Auth)
- `src/hooks/`: Custom hooks
- `src/lib/`: Utilities
- `src/types/`: TypeScript definitions

## API Integration
The app expects a NestJS backend running at `EXPO_PUBLIC_API_BASE_URL`.
Ensure the backend supports standard REST endpoints as defined in `src/api`.
