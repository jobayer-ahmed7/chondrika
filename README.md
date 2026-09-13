<div align="center">

# 🌸 চন্দ্রিকা — Chondrika

### Traditional Bengali Heritage Sarees & Artisanal Combo Packages

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-9-47A248?style=for-the-badge&logo=mongodb)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)

**[🌐 Visit chondrika.com](https://chondrika.com)** · **[📘 Facebook](https://web.facebook.com/ChondrikaOfficial)** · **[📸 Instagram](https://www.instagram.com/chondrikaofficial)** · **[📱 TikTok](https://www.tiktok.com/@chondrikaofficial)**

</div>

---

## 📖 About

**Chondrika** (চন্দ্রিকা) is a full-stack e-commerce platform specializing in traditional Bengali heritage sarees — including **Half Silk** (হাফ সিল্ক) and **Katan Silk** (কাতান) — as well as artisanal combo packages. The platform serves customers across Bangladesh with a seamless, no-account-required ordering experience while offering a powerful admin dashboard for business management.

The entire codebase is organized as a **monorepo** containing a modern Next.js 16 frontend and a modular Express 5 backend, both written in TypeScript.

---

## ✨ Features

### 🛍️ Storefront & Product Catalog
- **Bilingual Bengali UI** — all customer-facing pages rendered in Bangla
- **Product catalog** with category filtering (Katan Silk / Half Silk)
- **Product detail pages** with an image carousel gallery (`ProductGallery`)
- **Interactive combo explorer** — each product shows a `comboIncludes` breakdown of what's included in the package
- **Category carousel** on the homepage for quick navigation
- **Featured combo showcase** highlighting selected products
- **Scroll-reveal animations** using `motion/react` (`Reveal`, `Stagger` components)
- **Animated brand logo** (`AnimatedBrandLogo`)
- **"How to Order" guide** — visual step-by-step section on the homepage
- **Dismissible coupon banner** (`CouponBanner`) for promotional announcements
- **Global navigation progress bar** (`nextjs-toploader`)

### 🛒 Cart & Checkout
- **Persistent shopping cart** — Zustand store backed by `localStorage` (`chondrika_cart`)
- **Slide-over cart drawer** (`CartSheet`) accessible from anywhere
- **Dual checkout pathways**:
  - **Cart Checkout** — checks out all items in the cart
  - **Direct "Order Now"** — single-product instant checkout via URL params (`?productId=...&quantity=...`)
- **Guest checkout** — no account required; orders work for everyone
- **Authenticated checkout** — logged-in users have orders linked to their account
- **Delivery charge logic**: ৳130 inside Dhaka / ৳170 outside Dhaka
- **COD (Cash on Delivery)** — the sole payment method
- **Order confirmation page** (`/checkout/thank-you`) with full receipt and WhatsApp support

### 🏷️ Coupon & Discount System
- **Fixed-amount** and **percentage-based** discount types
- **Minimum order amount** requirement per coupon
- **Maximum discount cap** to control revenue exposure
- **Usage limits** (global cap across all customers)
- **Expiry dates** for time-limited campaigns
- **Active/inactive toggle** for instant enable/disable
- **Usage count tracking** — automatically incremented on each order
- **Customer coupon validation** at checkout (real-time API feedback)
- **Admin coupon code generator** — random 6-letter alphabetic codes

### 🔐 Authentication & User Management
- **Google OAuth** — one-click sign-in via Google account
- **Email/Password** credentials login
- **2-Step OTP Registration**:
  - Step 1: Collect name, email, password → send 6-digit OTP via Gmail SMTP
  - Step 2: Enter OTP → activate account (`isVerified: true`)
  - 60-second resend timer with console OTP fallback for offline dev
- **JWT-based session management** — access token (1d) + refresh token (30d)
- **Role-Based Access Control (RBAC)** — `customer` and `admin` roles
- **NextAuth.js integration** — JWT session strategy embedding backend `id`, `role`, and `accessToken`

### 👤 Customer Dashboard (`/customer`)
- **Private route** — server-side session validation; customer-only access
  - Unauthenticated → redirect to `/login?callbackUrl=/customer/orders`
  - Admin visiting customer routes → redirect to `/admin`
- **Order history** with complete order details
- **4-stage delivery tracking**:
  `অর্ডার গৃহীত` → `প্রসেসিং` → `শিপড (কুরিয়ারে)` → `ডেলিভারি সম্পন্ন` (or `বাতিল`)
- **Itemized order breakdown** — product images, names, quantities, and prices
- **1-click WhatsApp support button** pre-filled with the order ID

### 🔧 Admin Dashboard (`/admin`) — English UI
- **Product management**: Create, edit (inline dialog), and delete products
- **Image uploads**: Drag-and-drop single/multiple images via Cloudinary (`ImageUploadDropzone`)
- **Order management**: View all orders, update delivery and payment status, delete orders
- **Coupon management**: Full CRUD — create, edit, toggle active, set expiry and limits
- **Coupon code generation**: One-click random code generator
- **Admin sidebar** navigation for all sections
- **Role-protected access** — admin-only server-side session guard

### 🛡️ Security & Anti-Abuse
- **Honeypot trap** — invisible fields `website` / `hp_website`; bot submissions → `400`
- **IP rate limiting** — in-memory sliding-window: max 5 orders per 15 minutes per IP
- **Phone rate limiting** — MongoDB-backed: 60-second cooldown + max 2 orders per 30 minutes per phone number
- **CORS allowlist** — strict origin validation with support for dynamic `FRONTEND_URL` env var
- **JWT authentication** — supports both `Authorization: Bearer` header and `accessToken` cookie
- **`authOptional` middleware** — allows guest orders while capturing logged-in user ID

### 📊 Marketing & Analytics
- **Meta Pixel** (browser-side) — fires 5 standard events:
  - `ViewContent` — on product detail page load
  - `AddToCart` — on cart add action
  - `InitiateCheckout` — on checkout page entry
  - `Purchase` — on thank-you page with full order value
  - `Contact` — on WhatsApp/contact link click
- **Meta Conversions API (CAPI)** (server-side) — dual-fires all events for improved attribution accuracy
- **Event deduplication** — shared `eventID` between Pixel and CAPI per event
- **Route exclusion** — no tracking events fired on `/admin` or `/customer` routes
- **`_fbp` / `_fbc` cookie parsing** with `fbclid` URL param fallback

---

## 🗂 Monorepo Structure

```
chondrika/
├── chondrika-frontend/          # Next.js 16 App Router frontend
│   ├── src/
│   │   ├── app/                 # Pages, layouts, and API routes
│   │   │   ├── api/meta-capi/   # CAPI server-side proxy
│   │   │   ├── (CommonLayout)/  # Storefront (home, products, cart, checkout, auth)
│   │   │   └── (DashboardLayout)/ # Admin & customer dashboards
│   │   ├── components/          # cart/, home/, motion/, products/, shared/, ui/
│   │   ├── constants/           # bd-geo.ts, links.ts
│   │   ├── lib/                 # utils.ts, pixel.ts, sweetalert.ts
│   │   ├── providers/           # AuthProvider.tsx
│   │   ├── services/            # API service functions
│   │   ├── store/               # Zustand useCartStore
│   │   ├── types/               # TypeScript interfaces
│   │   └── utils/               # authOptions.ts
│   └── package.json
│
├── chondrika-backend/           # Express 5 REST API
│   ├── src/
│   │   ├── app.ts               # Express app + CORS + routing
│   │   ├── server.ts            # DB connection + server start + Vercel handler
│   │   └── app/
│   │       ├── config/          # Env vars + Cloudinary config
│   │       ├── middlewares/     # auth, orderLimiter, upload
│   │       ├── modules/         # auth, user, product, order, coupon, upload
│   │       └── routes/          # Centralized route aggregator (/api/v1)
│   └── package.json
│
└── GEMINI.md                    # AI assistant instruction guide
```

---

## 🛠 Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16 | Framework (App Router, Turbopack) |
| React | 19 | UI library |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Utility-first styling |
| Shadcn UI + Radix UI | latest | Component primitives |
| Zustand | 5 | Global cart state with persistence |
| NextAuth.js | 4 | Authentication (Google + Credentials) |
| SweetAlert2 | 11 | Branded modal dialogs and toast notifications |
| motion/react | 12 | Scroll-reveal and stagger animations |
| react-hook-form | 7 | Form state and validation |
| embla-carousel-react | 8 | Product image carousel |
| lucide-react | 1 | Icon library |
| next-themes | 0.4 | Dark/light mode |
| nextjs-toploader | 3 | Navigation progress bar |
| input-otp | 1 | OTP code input component |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Express | 5 | HTTP framework |
| TypeScript | 6 | Type safety |
| Mongoose | 9 | MongoDB ODM |
| jsonwebtoken | 9 | JWT access + refresh tokens |
| bcrypt | 6 | Password hashing |
| nodemailer | 9 | Gmail SMTP OTP delivery |
| multer | 2 | Multipart file upload handling |
| cloudinary | 2 | Cloud image storage |
| facebook-nodejs-business-sdk | 24 | Meta CAPI server-side events |
| http-status | 2 | HTTP status code constants |
| dotenv | 17 | Environment variable loading |
| cors | 2 | Cross-origin resource sharing |

---

## 📡 API Reference

All endpoints are prefixed with `/api/v1`.

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/auth/register` | Public | Register with email/password — sends OTP |
| `POST` | `/auth/verify-otp` | Public | Verify OTP to activate account |
| `POST` | `/auth/resend-otp` | Public | Resend OTP email |
| `POST` | `/auth/login` | Public | Email/password login |
| `POST` | `/auth/google-login` | Public | Google OAuth backend sync |
| `POST` | `/auth/refreshToken` | Public | Refresh access token |

### Products

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/products` | Public | List all products |
| `GET` | `/products/:productId` | Public | Get single product |
| `POST` | `/products` | Admin | Create product |
| `PATCH` | `/products/:productId` | Admin | Update product |
| `DELETE` | `/products/:productId` | Admin | Delete product |

### Orders

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/orders/my-orders` | Customer | Get authenticated customer's orders |
| `GET` | `/orders` | Public | Get all orders |
| `GET` | `/orders/:orderId` | Public | Get order by `CHN-XXXXXX` ID |
| `POST` | `/orders` | Guest or Customer | Place an order (with anti-abuse middleware) |
| `PATCH` | `/orders/:id/status` | Admin | Update order status |
| `DELETE` | `/orders/:id` | Admin | Delete order |

### Coupons

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/coupons/validate` | Public | Validate coupon code at checkout |
| `GET` | `/coupons/generate-code` | Admin | Generate random coupon code |
| `GET` | `/coupons` | Admin | List all coupons |
| `GET` | `/coupons/:id` | Admin | Get single coupon |
| `POST` | `/coupons` | Admin | Create coupon |
| `PATCH` | `/coupons/:id` | Admin | Update coupon |
| `DELETE` | `/coupons/:id` | Admin | Delete coupon |

### Image Upload

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/upload/image` | Admin | Upload single image to Cloudinary |
| `POST` | `/upload/images` | Admin | Upload up to 10 images to Cloudinary |

### Meta CAPI

| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| `POST` | `/capi/events` | IP rate limit | Forward CAPI events to Meta |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v20+
- **npm** v10+
- **MongoDB** (Atlas cluster or local instance)
- **Gmail account** with App Password for OTP emails
- **Google OAuth credentials** (Client ID + Secret) from [Google Cloud Console](https://console.cloud.google.com)
- **Cloudinary account** for image uploads
- **Meta Pixel ID** and **CAPI Access Token** (optional — for marketing tracking)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/chondrika.git
cd chondrika
```

### 2. Install dependencies

```bash
# Frontend
cd chondrika-frontend
npm install

# Backend
cd ../chondrika-backend
npm install
```

### 3. Configure environment variables

**Frontend** — create `chondrika-frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

**Backend** — create `chondrika-backend/.env`:
```env
PORT=5000
MONGODB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/Chondrika
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_ACCESS_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=8

GMAIL_USER=your_gmail_address@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password

# Cloudinary (use CLOUDINARY_URL or individual keys)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Meta CAPI (optional)
META_PIXEL_ID=your_pixel_id
META_CAPI_ACCESS_TOKEN=your_capi_token
```

---

## 💻 Development

### Start the backend

```bash
cd chondrika-backend
npm run start:dev     # Hot-reload dev server on port 5000
```

### Start the frontend

```bash
cd chondrika-frontend
npm run dev           # Next.js dev server on port 3000
```

Then open [http://localhost:3000](http://localhost:3000).

### Available Commands

#### Frontend (`/chondrika-frontend`)
```bash
npm run dev      # Start development server (Turbopack)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

#### Backend (`/chondrika-backend`)
```bash
npm run start:dev    # Development with ts-node-dev hot reload
npm run build        # Compile TypeScript → /dist
npm run start:prod   # Run compiled production build
npm run lint         # ESLint check
npm run lint:fix     # ESLint auto-fix
npm run format       # Prettier formatting
```

---

## 🏗 Architecture

### Backend Module Pattern

Each domain module follows a strict layered architecture:

```
modules/[domain]/
├── [domain].interface.ts    # TypeScript interfaces and types
├── [domain].model.ts        # Mongoose schema and model
├── [domain].constant.ts     # Constants and enums
├── [domain].service.ts      # Business logic
├── [domain].controller.ts   # Route handler functions
├── [domain].validation.ts   # Request validation middleware
└── [domain].route.ts        # Express router
```

**Modules:** `auth`, `user`, `product`, `order`, `coupon`, `upload`

### Frontend Layout Groups

The App Router uses two layout groups:

| Group | Path | Description |
|-------|------|-------------|
| `(CommonLayout)` | `/`, `/products`, `/cart`, `/checkout`, `/login`, `/register` | Public storefront with Navbar + Footer |
| `(DashboardLayout)` | `/admin/**`, `/customer/**` | Role-protected dashboards |

### Order Creation Middleware Chain

```
POST /api/v1/orders
  └── honeypotMiddleware     (bot detection)
  └── ipOrderLimiter         (5 req / 15 min per IP)
  └── phoneOrderLimiter      (2 req / 30 min per phone)
  └── validateGuestOrder     (input validation)
  └── authOptional           (attach user if logged in)
  └── OrderController.createOrder
```

---

## 📦 Deployment

### Backend — Vercel Serverless

The backend is compatible with **Vercel serverless functions**. `server.ts` exports a handler function and skips `app.listen()` when `VERCEL=1` is set (automatically set by Vercel). A lazy singleton `connectionPromise` is used to cache the MongoDB connection across function invocations.

### Frontend — Vercel

The Next.js frontend deploys natively on Vercel. Set all `chondrika-frontend/.env.local` variables as Vercel environment variables in your project settings.

---

## 🔮 Roadmap

- [ ] **Online Payment Gateways** — SSLCommerz, bKash Checkout, Nagad, Shurjopay
- [ ] **Customer Profile Management** — saved address book, password reset, wishlist
- [ ] **SEO & Open Graph** — dynamic OG social cards, XML sitemap generation
- [ ] **Google Tag Manager** — unified tag management
- [ ] **CI/CD Pipelines** — automated testing and deployment workflows
- [ ] **Order Notifications** — SMS/WhatsApp automated order status updates
- [ ] **Product Reviews** — customer review and rating system
- [ ] **Inventory Alerts** — low-stock notifications for admin

---

## 👤 Author

**Jobayer Ahmed**
- 🌐 [jobayerahmed.com](https://jobayerahmed.com)
- 📧 jobayerahmed.dev@gmail.com

---

<div align="center">

Made with ❤️ for Bengali heritage by **Chondrika**

</div>
