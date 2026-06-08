# Chondrika Project Overview

Chondrika is a specialized e-commerce platform dedicated to traditional Bengali heritage sarees (e.g., Jamdani, Rajshahi Silk, Muslin). The project is structured as a monorepo containing both a modern frontend and a minimal backend.

## Project Structure

- `chondrika-frontend/`: Next.js web application.
- `chondrika-backend/`: Node.js/Express server (currently in early development).

## Technology Stack

### Frontend
- **Framework:** Next.js (App Router)
- **Library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **Components:** Radix UI & Shadcn UI
- **Utilities:** `clsx`, `tailwind-merge`

### Backend
- **Runtime:** Node.js
- **Framework:** Express

## Building and Running

### Frontend (`/chondrika-frontend`)
- **Development:** `npm run dev`
- **Build:** `npm run build`
- **Production Start:** `npm run start`
- **Linting:** `npm run lint`

### Backend (`/chondrika-backend`)
- **Development:** (TODO: Define entry point, e.g., `node index.js` once implemented)
- **Tests:** `npm test`

## Development Conventions

- **Next.js App Router:** All routes and layouts are located in `src/app`.
- **Component Organization:** Reusable UI components are kept in `src/components/ui`.
- **Styling:** Adheres to Tailwind CSS 4 conventions, using utility classes and CSS variables for theming (defined in `globals.css`).
- **Icons:** Use `lucide-react` for consistent iconography.
- **Analytics:** Integrated via `@next/third-parties/google` for Google Tag Manager.
- **Ordering Flow:** Currently, the "Order Now" flow directs users to message the brand on Facebook rather than a native checkout system.

## Key Files
- `chondrika-frontend/src/app/page.tsx`: Main landing page and product showcase.
- `chondrika-frontend/src/app/layout.tsx`: Root layout configuration including fonts and GTM.
- `chondrika-frontend/src/lib/utils.ts`: Standard Tailwind class merging utility.
- `chondrika-frontend/AGENTS.md`: Specific rules for AI agents regarding Next.js versions and breaking changes.
