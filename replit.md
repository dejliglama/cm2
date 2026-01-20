# CM2 - React + Vite Application

## Overview
This is a React application built with Vite, TypeScript, and Tailwind CSS v4. It uses Supabase as the backend service for authentication and data storage.

## Project Structure
- `src/` - Main source code
  - `components/` - React components (including UI components)
  - `hooks/` - Custom React hooks (useAuth, etc.)
  - `integrations/` - Supabase client and integrations
  - `types/` - TypeScript type definitions
- `public/` - Static assets
- `dist/` - Build output directory

## Tech Stack
- **Frontend**: React 19, TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS v4 with @tailwindcss/postcss
- **UI Components**: Radix UI primitives
- **Backend**: Supabase (BaaS)
- **Routing**: React Router DOM v7
- **State Management**: TanStack Query (React Query)
- **Charts**: Recharts

## Configuration
- Vite is configured to run on `0.0.0.0:5000` with `allowedHosts: true` for Replit proxy compatibility
- Tailwind CSS v4 uses the new CSS-first configuration with `@import "tailwindcss"` and `@config` directive
- PostCSS uses `@tailwindcss/postcss` plugin

## Required Environment Variables
The app requires Supabase credentials to function:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

## Development
Run `npm run dev` to start the development server on port 5000.

## Build & Deploy
- Build: `npm run build`
- The build output is in the `dist/` directory
- Deployment is configured as a static site serving from `dist/`
