# Chondrika – Project Specification & AI Architecture Guide

Chondrika is a specialized e-commerce web platform dedicated to traditional Bengali heritage sarees (e.g., Half Silk, Katan) and artisanal combo packages. The codebase is organized as a unified monorepo containing a modern Next.js frontend and a modular Node.js/Express backend.

---

## 1. Monorepo Architecture

```text
chondrika/
├── chondrika-frontend/        # Next.js 16 (App Router) web application
│   ├── src/
│   │   ├── app/               # App Router pages, layouts, and route handlers
│   │   │   ├── (CommonLayout) # Storefront routes (Home, Products, Cart, Checkout, Auth)
│   │   │   ├── (DashboardLayout) # Role-protected dashboards (Admin, Customer)
│   │   │   └── api/           # API routes (NextAuth route handler)
│   │   ├── assets/            # SVG icons and visual assets
│   │   ├── components/        # Reusable UI components (ui/, cart/, products/, home/, shared/)
│   │   ├── constants/         # Fixed datasets (bd-geo.ts districts, external links)
│   │   ├── lib/               # Shared utilities (clsx, tailwind-merge, formatting)
│   │   ├── services/          # Client API services (product.service, order.service, auth.service)
│   │   ├── store/             # Global client state (Zustand useCartStore)
│   │   ├── types/             # TypeScript interfaces and NextAuth type augmentations
│   │   └── utils/             # NextAuth configuration options (authOptions.ts)
│   └── package.json
│
├── chondrika-backend/         # Express 5 / Mongoose API server
│   ├── src/
│   │   ├── app.ts             # Express application initialization & middleware
│   │   ├── server.ts          # Server entry point & MongoDB database connection
│   │   └── app/
│   │       ├── config/        # Environment variable parsing and defaults
│   │       ├── middlewares/   # Auth, Rate limiters (IP, Phone) & Anti-bot honeypot
│   │       ├── modules/       # Domain modules (auth, order, product, user)
│   │       │   └── [module]/  # interface, model, constant, service, controller, route, validation
│   │       └── routes/        # Centralized route aggregator (/api/v1)
│   └── package.json
│
└── GEMINI.md                  # Central instruction and context guide for AI assistants
```

---

## 2. Technology Stack Matrix

### Frontend (`/chondrika-frontend`)
- **Framework:** Next.js 16 (Turbopack, App Router)
- **Runtime / UI Library:** React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/postcss`), `tw-animate-css`
- **Component Library:** Shadcn UI + Radix UI Primitives
- **Icons:** `lucide-react`
- **State Management:** Zustand 5 (`useCartStore` with localStorage persistence)
- **Forms & Validation:** `react-hook-form`
- **Animations:** Motion (`motion/react` v12)
- **Authentication:** NextAuth.js 4 (Google OAuth + Credentials Provider)
- **Notifications:** Sonner (`toast`)

### Backend (`/chondrika-backend`)
- **Runtime:** Node.js (CommonJS / TypeScript)
- **Framework:** Express 5 (`^5.2.1`)
- **Database / ORM:** MongoDB via Mongoose 9
- **Authentication & Security:** `jsonwebtoken` (JWT Access/Refresh tokens), `bcrypt` (password hashing)
- **Email / SMTP:** `nodemailer` (Gmail SMTP for 6-digit OTP delivery)
- **Abuse Prevention:** Custom in-memory sliding window IP rate limiter, MongoDB-backed phone rate limiter, Honeypot bot trap

---

## 3. Environment Variables Reference

### Frontend (`chondrika-frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

### Backend (`chondrika-backend/.env`)
```env
PORT=5000
MONGODB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/Chondrika
NODE_ENV=development

# JWT Authentication
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_ACCESS_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=8

# Email OTP Configuration (Gmail SMTP)
GMAIL_USER=your_gmail_address@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
```

---

## 4. Core Workflows & Business Logic

### A. Dual Checkout Architecture (Logged-In & Guest Friendly)
> [!IMPORTANT]
> **Universal Order Accessibility**: Customers can place orders at any time **regardless of whether they are logged in or not**. There is never a forced login wall to purchase.
> - **Guest Checkout (Not Logged In)**: Orders are submitted with `user: null` and stored with customer contact details. Post-order confirmation loads immediately.
> - **Authenticated Checkout (Logged In)**: If a customer is logged in, their account ID (`user: session.user.id`) is automatically attached to the order document so it immediately appears in their `/customer/orders` dashboard.

The platform supports two co-existing checkout pathways:
1. **Cart Checkout (`/checkout`)**:
   - Access: Through the Cart page (`/cart`) or the slide-over Cart drawer (`CartSheet.tsx`).
   - Behavior: Loads all items accumulated in `useCartStore`.
   - Post-order: Clears the persistent cart (`clearCart()`) and redirects to `/checkout/thank-you`.
2. **Direct Single-Product "Order Now" (`/checkout?productId=...&quantity=...`)**:
   - Access: Direct "অর্ডার" button on any Product Card or "এখনই কিনুন" on the Product Details page.
   - Behavior: Instantly checks out **only that single product** with the selected quantity.
   - Post-order: Preserves the user's existing cart without clearing it.

### B. Anti-Abuse & Rate Limiting System
All order creation (`POST /api/v1/orders`) passes through 3 layers of defense:
- **Honeypot Trap**: Invisible field `website` styled off-screen. Any automated bot populating it is blocked with `400 Bad Request`.
- **IP Rate Limiting**: In-memory sliding-window limiter allowing a maximum of 5 orders per 15 minutes per IP address.
- **Phone Rate Limiting**: Database-backed check enforcing a 60-second cooldown between consecutive submissions and a cap of 2 orders per 30 minutes per phone number.
- **Form Input Validation**: Exactly 5 required fields (Name, 11-digit Bangladeshi phone starting with `01`, Zila, Thana, Details Address).

### C. Authentication & Role-Based Access Control (RBAC)
- **Roles**: `'customer'` (default) and `'admin'`.
- **Google OAuth Sync**: NextAuth authenticates via Google. In the `signIn` callback, it synchronizes with backend `POST /api/v1/auth/google-login`, creating the user in MongoDB on first-time login and embedding their backend ID and role into the JWT session.
- **Email/Password Login**: Handled via NextAuth's `CredentialsProvider` calling `POST /api/v1/auth/login`. Ensures account is verified (`isVerified === true`) before issuing session tokens.
- **2-Step OTP Registration**: Step 1 collects credentials and creates an unverified record with a 6-digit OTP (10 min expiry). Step 2 verifies the code and marks `isVerified: true`. Includes a 60-second resend timer and console OTP logging fallback for offline development.

### D. Customer Dashboard & Private Route (`/customer/orders`)
- **Access Control**: Strictly for the `customer` role via server-side session validation in `src/app/(DashboardLayout)/customer/layout.tsx`.
  - Unauthenticated visitors are redirected to `/login?callbackUrl=/customer/orders`.
  - Admins attempting to visit customer pages are redirected to `/admin`.
- **Order History & Delivery Tracking**:
  - Fetches customer-specific orders from `GET /api/v1/orders/my-orders`.
  - 4-Stage Shipping Progress: `অর্ডার গৃহীত` $\to$ `প্রসেসিং` $\to$ `শিপড (কুরিয়ারে)` $\to$ `ডেলিভারি সম্পন্ন` (or `বাতিল`).
  - Itemized saree breakdown with images, quantities, delivery address, and COD totals.
  - 1-click WhatsApp support button pre-filled with the order's specific Order ID.

---

## 5. Development & Operational Runbook

### Frontend Commands (`/chondrika-frontend`)
```bash
npm run dev      # Start Next.js development server (default port 3000)
npm run build    # Create optimized production build
npm run start    # Start production server
npm run lint     # Run ESLint validation
```

### Backend Commands (`/chondrika-backend`)
```bash
npm run start:dev   # Start dev server with hot-reload via ts-node-dev
npm run build       # Compile TypeScript to /dist
npm run start:prod  # Run compiled production server
npm run lint        # Run ESLint check
npm run lint:fix    # Automatically fix ESLint errors
npm run format      # Format codebase with Prettier
```

---

## 6. Coding & Architecture Conventions

- **Next.js 16 & React 19 Rules**:
  - Always use Next.js App Router (`src/app`).
  - Do not call `setState` synchronously within the top level of a `useEffect` body (triggers cascading render warnings under React 19).
  - Any page or component using `useSearchParams()` must be wrapped in a `<Suspense>` boundary.
- **Styling**: Adheres to Tailwind CSS 4 conventions using `@theme` and CSS variables in `globals.css`. Do not introduce legacy Tailwind 3 configuration files.
- **Backend Architecture**: Follows strict separation of concerns within each module:
  `*.interface.ts` $\to$ `*.model.ts` $\to$ `*.service.ts` $\to$ `*.controller.ts` $\to$ `*.validation.ts` $\to$ `*.route.ts`.
- **Language & Formatting**:
  - UI labels and customer communications use Bengali (Bangla) with optional English subtitles.
  - Prices formatted in BDT (৳) using `formatPriceBDT()` utility.
  - Numerals formatted in Bengali using `toBengaliNumber()` utility.


---


## 7. UI Language

- **UI Language**:
   - Customer side ui will be in bangla
   - All admin page ui will be in english


---

## 7. Sections Under Development / To Be Defined

*The following sections are reserved for future implementation. Modify or fill in the details as the business expands:*

### A. Online Payment Gateway Integration
<!-- Describe the target payment gateways (e.g., SSLCommerz, bKash Checkout, Nagad, Shurjopay), webhook verification endpoints, and transaction logging -->


### B. Advanced Customer Profile Management
<!-- Describe future customer profile settings: Saved address book management, password reset flow, and wishlist integration -->


### C. Production Deployment & Infrastructure
<!-- Document deployment pipelines, hosting platforms (e.g., Vercel for frontend, Render/Railway/VPS for backend), DNS configuration, and automated CI/CD workflows -->


### D. Marketing, SEO & Tracking Pixels
<!-- Specify Google Tag Manager container IDs, Facebook Conversions API / Meta Pixel setup, Open Graph dynamic social cards, and sitemap generation -->
