# Chondrika – Project Specification & AI Architecture Guide

Chondrika is a specialized e-commerce web platform dedicated to traditional Bengali heritage sarees (e.g., Half Silk, Katan) and artisanal combo packages. The codebase is organized as a unified monorepo containing a modern Next.js frontend and a modular Node.js/Express backend.

---

## 1. Monorepo Architecture

```text
chondrika/
├── chondrika-frontend/        # Next.js 16 (App Router) web application
│   ├── src/
│   │   ├── app/               # App Router pages, layouts, and route handlers
│   │   │   ├── api/
│   │   │   │   ├── auth/[...nextauth]/route.ts   # NextAuth catch-all handler
│   │   │   │   └── meta-capi/route.ts            # Server-side Meta CAPI proxy
│   │   │   ├── (CommonLayout)/                   # Storefront routes with Navbar + Footer
│   │   │   │   ├── (home)/page.tsx               # Homepage (/)
│   │   │   │   ├── products/page.tsx             # Product catalog (/products)
│   │   │   │   ├── products/[id]/page.tsx        # Product detail (/products/:id)
│   │   │   │   ├── cart/page.tsx                 # Cart page (/cart)
│   │   │   │   ├── checkout/page.tsx             # Checkout (/checkout)
│   │   │   │   ├── checkout/thank-you/page.tsx   # Order confirmation (/checkout/thank-you)
│   │   │   │   ├── login/page.tsx                # Login (/login)
│   │   │   │   ├── register/page.tsx             # OTP Registration (/register)
│   │   │   │   └── layout.tsx                    # CommonLayout shell (Navbar, Footer, CartSheet)
│   │   │   ├── (DashboardLayout)/               # Role-protected dashboards
│   │   │   │   ├── admin/                        # Admin dashboard (/admin)
│   │   │   │   │   ├── page.tsx                  # Admin overview
│   │   │   │   │   ├── add-product/page.tsx      # Add new product
│   │   │   │   │   ├── all-product/page.tsx      # Manage all products
│   │   │   │   │   ├── orders/page.tsx           # Manage all orders
│   │   │   │   │   ├── coupons/page.tsx          # Manage coupons
│   │   │   │   │   ├── AdminSidebar.tsx          # Admin navigation sidebar
│   │   │   │   │   └── layout.tsx                # Admin layout (auth guard: 'admin' role)
│   │   │   │   └── customer/                     # Customer dashboard (/customer)
│   │   │   │       ├── page.tsx                  # Customer profile overview
│   │   │   │       ├── orders/page.tsx           # Customer order history
│   │   │   │       ├── LogoutButton.tsx          # Session logout action
│   │   │   │       └── layout.tsx                # Customer layout (auth guard: 'customer' role)
│   │   │   ├── layout.tsx                        # Root layout (fonts, providers, MetaPixel)
│   │   │   ├── loading.tsx                       # Global loading fallback
│   │   │   ├── not-found.tsx                     # 404 page
│   │   │   └── globals.css                       # Tailwind CSS 4 theme & global styles
│   │   ├── assets/
│   │   │   └── icons/index.tsx                   # SVG icon components
│   │   ├── components/
│   │   │   ├── cart/
│   │   │   │   └── CartSheet.tsx                 # Slide-over cart drawer (Sheet component)
│   │   │   ├── home/
│   │   │   │   ├── HeroSection.tsx               # Homepage hero banner
│   │   │   │   ├── CategoryCarousel.tsx          # Horizontal category browsing carousel
│   │   │   │   ├── FeaturedCombo.tsx             # Featured combo product showcase
│   │   │   │   ├── HowToOrder.tsx                # Step-by-step ordering guide section
│   │   │   │   └── ContactSection.tsx            # Contact/social links section
│   │   │   ├── motion/
│   │   │   │   ├── Reveal.tsx                    # Scroll-reveal animation wrapper
│   │   │   │   ├── Stagger.tsx                   # Staggered children animation wrapper
│   │   │   │   └── variants.ts                   # Reusable Framer Motion animation variants
│   │   │   ├── products/
│   │   │   │   ├── ProductCard.tsx               # Grid thumbnail card with "Order Now" + "Add to Cart"
│   │   │   │   ├── ProductDetailActions.tsx      # Qty selector + action buttons on detail page
│   │   │   │   ├── ProductFilters.tsx            # Category filter sidebar/panel
│   │   │   │   ├── ProductGallery.tsx            # Image carousel on product detail page
│   │   │   │   ├── ProductsCatalog.tsx           # Client-side catalog with filtering logic
│   │   │   │   └── ProductViewTracker.tsx        # Fires ViewContent Pixel event on mount
│   │   │   ├── shared/
│   │   │   │   ├── Navbar.tsx                    # Top navigation bar
│   │   │   │   ├── Footer.tsx                    # Site footer
│   │   │   │   ├── AnimatedBrandLogo.tsx         # Animated Chondrika logo
│   │   │   │   ├── CouponBanner.tsx              # Dismissible top coupon announcement banner
│   │   │   │   ├── Loader.tsx                    # Reusable loading spinner
│   │   │   │   └── MetaPixel.tsx                 # Meta Pixel script injector component
│   │   │   └── ui/                               # Shadcn UI primitives (alert-dialog, avatar, badge,
│   │   │                                         #   breadcrumb, button, button-group, card, carousel,
│   │   │                                         #   checkbox, dialog, dropdown-menu, field,
│   │   │                                         #   ImageUploadDropzone, input, input-group,
│   │   │                                         #   input-otp, item, label, pagination, radio-group,
│   │   │                                         #   separator, sheet, sidebar, slider, switch,
│   │   │                                         #   table, textarea)
│   │   ├── constants/
│   │   │   ├── bd-geo.ts                         # Bangladesh districts & thanas dataset
│   │   │   └── links.ts                          # External social/contact URLs
│   │   ├── lib/
│   │   │   ├── utils.ts                          # cn(), toBengaliNumber(), formatPriceBDT(), getCategoryLabel()
│   │   │   ├── pixel.ts                          # Meta Pixel + CAPI tracking functions (5 events)
│   │   │   └── sweetalert.ts                     # Branded SweetAlert2 wrapper (showAlert + toast)
│   │   ├── providers/
│   │   │   └── AuthProvider.tsx                  # NextAuth SessionProvider wrapper
│   │   ├── proxy.ts                              # Next.js middleware (redirect /about → /home)
│   │   ├── services/                             # Client-side API call functions
│   │   │   ├── auth.service.ts                   # register, verifyOtp, resendOtp, login
│   │   │   ├── product.service.ts                # fetchAllProducts, fetchProductById, createProduct, updateProduct, deleteProduct
│   │   │   ├── order.service.ts                  # createGuestOrder, fetchOrderById, fetchMyOrders, fetchAllAdminOrders, updateOrderStatus, deleteOrder
│   │   │   ├── coupon.service.ts                 # fetchAllCoupons, createCoupon, updateCoupon, deleteCoupon, generateRandomCouponCode, validateCoupon
│   │   │   └── upload.service.ts                 # uploadSingleImage, uploadMultipleImages
│   │   ├── store/
│   │   │   └── useCartStore.ts                   # Zustand cart store with localStorage persistence
│   │   ├── types/
│   │   │   ├── product.ts                        # IProduct, ProductsApiResponse, ProductApiResponse, CartItem
│   │   │   ├── order.ts                          # ICustomerInfo, IOrderItemPayload, ICreateOrderPayload, IOrderData, IOrderResponse, IMyOrdersResponse
│   │   │   ├── coupon.ts                         # ICoupon, ICreateCouponPayload, IUpdateCouponPayload, IValidateCouponResponse
│   │   │   └── next-auth.d.ts                    # NextAuth Session/JWT type augmentations (id, role, accessToken)
│   │   └── utils/
│   │       └── authOptions.ts                    # NextAuth configuration (providers, callbacks, pages, session strategy)
│   └── package.json
│
├── chondrika-backend/         # Express 5 / Mongoose API server
│   ├── src/
│   │   ├── app.ts             # Express app initialization, CORS allowlist, route mounting
│   │   ├── server.ts          # Entry point: DB connection, HTTP server, Vercel handler export
│   │   ├── types/
│   │   │   └── facebook-nodejs-business-sdk.d.ts # Type declarations for Meta CAPI SDK
│   │   └── app/
│   │       ├── config/
│   │       │   ├── index.ts              # Dotenv config export (all env vars)
│   │       │   └── cloudinary.config.ts  # Cloudinary SDK initialization
│   │       ├── middlewares/
│   │       │   ├── auth.ts               # auth() RBAC enforcer + authOptional() guest-passthrough
│   │       │   ├── orderLimiter.ts       # honeypotMiddleware, ipOrderLimiter, phoneOrderLimiter
│   │       │   └── upload.ts             # Multer memory storage middleware for file uploads
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   │   ├── auth.interface.ts  # ILoginPayload, IGoogleLoginPayload, IRegisterPayload
│   │       │   │   ├── auth.controller.ts # register, verifyOtp, resendOtp, login, googleLogin, refreshToken
│   │       │   │   ├── auth.service.ts    # Business logic for all auth operations
│   │       │   │   ├── auth.utils.ts      # createToken(), verifyToken() JWT helpers
│   │       │   │   └── auth.route.ts      # POST /register, /verify-otp, /resend-otp, /login, /google-login, /refreshToken
│   │       │   ├── user/
│   │       │   │   ├── user.interface.ts  # IUser, UserModel, TUserRole
│   │       │   │   ├── user.model.ts      # Mongoose User schema with static methods
│   │       │   │   └── user.constant.ts   # USER_ROLE enum { admin, customer }
│   │       │   ├── product/
│   │       │   │   ├── product.interface.ts  # IProduct
│   │       │   │   ├── product.model.ts      # Mongoose Product schema
│   │       │   │   ├── product.constant.ts   # productCategories: ['katan-silk', 'half-silk']
│   │       │   │   ├── product.service.ts    # getAllProducts, getProductById, createProduct, updateProduct, deleteProduct
│   │       │   │   ├── product.controller.ts # Route handlers
│   │       │   │   └── product.route.ts      # GET /, GET /:productId, POST /, PATCH /:productId, DELETE /:productId
│   │       │   ├── order/
│   │       │   │   ├── order.interface.ts    # IOrderItem, ICustomer, IOrder
│   │       │   │   ├── order.model.ts        # Mongoose Order schema (auto-generates CHN-XXXXXX orderId)
│   │       │   │   ├── order.constant.ts     # DeliveryStatus, PaymentMethods, PaymentStatuses
│   │       │   │   ├── order.validation.ts   # validateGuestOrder middleware
│   │       │   │   ├── order.service.ts      # createOrder, getAllOrders, getOrderByOrderId, getMyOrders, updateOrderStatus, deleteOrder
│   │       │   │   ├── order.controller.ts   # Route handlers
│   │       │   │   ├── order.route.ts        # Full order CRUD + my-orders
│   │       │   │   ├── capi.service.ts       # Facebook CAPI SDK: sends server-side events to Meta
│   │       │   │   ├── capi.controller.ts    # Handles CAPI proxy requests from frontend
│   │       │   │   └── capi.route.ts         # POST /events (rate-limited CAPI proxy)
│   │       │   ├── coupon/
│   │       │   │   ├── coupon.interface.ts   # ICoupon, DiscountType
│   │       │   │   ├── coupon.model.ts       # Mongoose Coupon schema
│   │       │   │   ├── coupon.validation.ts  # validateCreateCoupon middleware
│   │       │   │   ├── coupon.service.ts     # getAllCoupons, getCouponById, createCoupon, updateCoupon, deleteCoupon, validateCoupon, generateCode
│   │       │   │   ├── coupon.controller.ts  # Route handlers
│   │       │   │   └── coupon.route.ts       # Full coupon CRUD + /validate + /generate-code
│   │       │   └── upload/
│   │       │       ├── upload.service.ts     # Cloudinary upload logic (single & multiple)
│   │       │       ├── upload.controller.ts  # uploadSingleImage, uploadMultipleImages handlers
│   │       │       └── upload.route.ts       # POST /image, POST /images (admin-only, multer)
│   │       └── routes/
│   │           └── index.ts              # Central route aggregator → /api/v1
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
- **Component Library:** Shadcn UI + Radix UI Primitives (`radix-ui`)
- **Icons:** `lucide-react`
- **State Management:** Zustand 5 (`useCartStore` with localStorage persistence)
- **Forms & Validation:** `react-hook-form`
- **Animations:** Motion (`motion/react` v12) — via `Reveal`, `Stagger`, `variants.ts`
- **Authentication:** NextAuth.js 4 (Google OAuth + Credentials Provider)
- **Alerts & Notifications:** SweetAlert2 (`sweetalert2`) — branded via `lib/sweetalert.ts` (`showAlert` + `toast`)
- **Carousel:** `embla-carousel-react`
- **OTP Input:** `input-otp`
- **Progress Bar:** `nextjs-toploader`
- **Themes:** `next-themes` (dark/light mode infrastructure)
- **Marketing Tracking:** Meta Pixel (browser-side via `MetaPixel.tsx` + `lib/pixel.ts`) + Meta CAPI (server-side via `/api/meta-capi` Next.js route + backend CAPI proxy)
- **Third Parties:** `@next/third-parties`

### Backend (`/chondrika-backend`)
- **Runtime:** Node.js (CommonJS / TypeScript)
- **Framework:** Express 5 (`^5.2.1`)
- **Database / ORM:** MongoDB via Mongoose 9
- **Authentication & Security:** `jsonwebtoken` (JWT Access/Refresh tokens), `bcrypt` (password hashing)
- **Email / SMTP:** `nodemailer` (Gmail SMTP for 6-digit OTP delivery)
- **File Uploads:** `multer` (memory storage) → Cloudinary (`cloudinary` SDK v2)
- **Marketing Integration:** `facebook-nodejs-business-sdk` (Meta Conversions API / CAPI server-side events)
- **Abuse Prevention:** Custom in-memory sliding window IP rate limiter, MongoDB-backed phone rate limiter, Honeypot bot trap
- **HTTP Status:** `http-status` package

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

# CORS — comma-separated list of additional allowed frontend origins
FRONTEND_URL=https://chondrika.com,https://www.chondrika.com

# JWT Authentication
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_ACCESS_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=8

# Email OTP Configuration (Gmail SMTP)
GMAIL_USER=your_gmail_address@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password

# Cloudinary (image uploads) — use CLOUDINARY_URL OR individual keys
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
# OR individually:
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Meta Conversions API (CAPI) — server-side event tracking
META_PIXEL_ID=your_meta_pixel_id
META_CAPI_ACCESS_TOKEN=your_capi_access_token
META_TEST_EVENT_CODE=TEST12345   # Only needed for testing; remove in production

# Vercel deployment — set automatically by Vercel; skips HTTP server listen
VERCEL=1
```

---

## 4. Backend REST API Reference

Base path: `/api/v1`

### Auth — `/api/v1/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/register` | Public | Step 1: Save unverified user & send 6-digit OTP via email |
| `POST` | `/verify-otp` | Public | Step 2: Verify OTP → mark `isVerified: true` |
| `POST` | `/resend-otp` | Public | Resend OTP to email (60-second cooldown applies) |
| `POST` | `/login` | Public | Email + password login → returns `accessToken` + user data |
| `POST` | `/google-login` | Public | Google OAuth sync → creates/finds user in MongoDB, returns JWT |
| `POST` | `/refreshToken` | Public | Exchange refresh token for a new access token |

### Products — `/api/v1/products`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | Public | Get all active products |
| `GET` | `/:productId` | Public | Get single product by ObjectId |
| `POST` | `/` | `admin` | Create new product |
| `PATCH` | `/:productId` | `admin` | Update product fields |
| `DELETE` | `/:productId` | `admin` | Delete product |

### Orders — `/api/v1/orders`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/my-orders` | `customer` | Get authenticated customer's own orders |
| `GET` | `/` | Public | Get all orders (admin usage) |
| `GET` | `/:orderId` | Public | Get single order by human-readable `CHN-XXXXXX` orderId |
| `POST` | `/` | Optional | Create order — guarded by honeypot + IP limiter + phone limiter + validation |
| `PATCH` | `/:id/status` | `admin` | Update delivery/payment status |
| `DELETE` | `/:id` | `admin` | Delete order by MongoDB `_id` |

### Coupons — `/api/v1/coupons`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/validate` | Public | Validate coupon code against subtotal → returns discount details |
| `GET` | `/generate-code` | `admin` | Generate a random 6-letter alphabetic coupon code |
| `GET` | `/` | `admin` | Get all coupons |
| `GET` | `/:id` | `admin` | Get single coupon by MongoDB `_id` |
| `POST` | `/` | `admin` | Create new coupon |
| `PATCH` | `/:id` | `admin` | Update coupon fields |
| `DELETE` | `/:id` | `admin` | Delete coupon |

### Image Upload — `/api/v1/upload`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/image` | `admin` | Upload single image to Cloudinary (field name: `image`) |
| `POST` | `/images` | `admin` | Upload up to 10 images to Cloudinary (field name: `images`) |

### Meta CAPI Proxy — `/api/v1/capi`

| Method | Path | Middleware | Description |
|--------|------|------------|-------------|
| `POST` | `/events` | `ipOrderLimiter` | Receive CAPI event payload from frontend and forward to Meta |

---

## 5. Frontend API Routes (Next.js)

| Method | Path | Description |
|--------|------|-------------|
| `GET/POST` | `/api/auth/[...nextauth]` | NextAuth catch-all handler (login, callback, session, signout) |
| `POST` | `/api/meta-capi` | Server-side proxy: receives CAPI events from `lib/pixel.ts` and forwards to backend `/api/v1/capi/events` |

---

## 6. Core Workflows & Business Logic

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

### B. Delivery Charge Business Rules
- **Inside Dhaka:** ৳80 flat delivery charge
- **Outside Dhaka:** ৳135 flat delivery charge
- Delivery zone is determined from the customer's selected `zila` field at checkout.
- Payment Method: **COD (Cash on Delivery) only** — `PaymentMethods = ['COD'] as const`.

### C. Order Identification
- Every order is assigned a human-readable `orderId` with the format `CHN-XXXXXX` (e.g., `CHN-482917`), auto-generated by the Mongoose model on creation.
- MongoDB `_id` (ObjectId) is used for admin mutations (PATCH, DELETE).
- `orderId` is used for customer-facing lookup (`GET /:orderId`) and the thank-you page.

### D. Anti-Abuse & Rate Limiting System
All order creation (`POST /api/v1/orders`) passes through 3 layers of defense:
- **Honeypot Trap** (`honeypotMiddleware`): Invisible fields `website` and `hp_website` styled off-screen. Any automated bot populating them is blocked with `400 Bad Request`.
- **IP Rate Limiting** (`ipOrderLimiter`): In-memory sliding-window Map allowing a maximum of **5 orders per 15 minutes** per IP address. Map entries are cleaned up every 5 minutes via `setInterval`.
- **Phone Rate Limiting** (`phoneOrderLimiter`): MongoDB-backed check enforcing:
  - A **60-second cooldown** between consecutive submissions for the same phone number.
  - A cap of **2 orders per 30 minutes** per phone number.
- **Form Input Validation**: Required fields: Name, 11-digit Bangladeshi phone starting with `01`, Zila, Thana, Details Address.

### E. Authentication & Role-Based Access Control (RBAC)
- **Roles**: `'customer'` (default) and `'admin'`.
- **Token Strategy**: Bearer token in `Authorization` header OR `accessToken` cookie — both are supported by `auth()` and `authOptional()`.
- **Google OAuth Sync**: NextAuth authenticates via Google. In the `signIn` callback, it synchronizes with backend `POST /api/v1/auth/google-login`, creating the user in MongoDB on first-time login and embedding their backend ID and role into the JWT session.
- **Email/Password Login**: Handled via NextAuth's `CredentialsProvider` calling `POST /api/v1/auth/login`. Ensures account is verified (`isVerified === true`) before issuing session tokens.
- **2-Step OTP Registration**: Step 1 collects credentials and creates an unverified record with a 6-digit OTP (10 min expiry). Step 2 verifies the code and marks `isVerified: true`. Includes a 60-second resend timer and console OTP logging fallback for offline development.
- **`authOptional` middleware**: Used on `POST /orders` — attaches `req.user` if a valid token is present, but lets requests through as guest if no token or invalid token.

### F. Coupon & Discount System
- **Discount Types**: `'fixed'` (flat BDT deduction) or `'percentage'` (percentage of subtotal).
- **Validation Rules**: Minimum order amount (`minOrderAmount`), maximum discount cap (`maxDiscountAmount`), usage limit (`usageLimit`), expiry date (`expiresAt`), active flag (`isActive`).
- **Code Generation**: Admin can generate a random 6-letter alphabetic code via `GET /api/v1/coupons/generate-code`.
- **Customer Flow**: Customer enters coupon code at checkout → `POST /api/v1/coupons/validate` returns discount details → `discountAmount` and `couponCode` are included in the order payload.
- **Usage Tracking**: `usageCount` is incremented on each successful order that uses the coupon.

### G. Cloudinary Image Upload System
- **Middleware**: `multer` with in-memory storage (`upload.ts`) — no local disk writes.
- **Config**: `cloudinary.config.ts` initializes Cloudinary SDK. Supports either `CLOUDINARY_URL` (single string) or individual `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` env vars.
- **Endpoints**: Admin-only. Single image (`POST /upload/image`, field: `image`) and multiple images (`POST /upload/images`, field: `images`, max 10).
- **Admin Usage**: `ImageUploadDropzone.tsx` UI component → `upload.service.ts` → upload endpoint → returns `{ url, publicId, format, bytes }`.

### H. Meta Pixel + CAPI Dual-Fire Tracking System
All tracking events fire both browser-side (Pixel) and server-side (CAPI) with a **shared `eventID`** for Meta deduplication.

Tracked events in `lib/pixel.ts`:

| Event | Trigger | Fire Mode |
|-------|---------|-----------|
| `ViewContent` | Product detail page mount (`ProductViewTracker.tsx`) | Pixel + CAPI |
| `AddToCart` | "Add to Cart" button click | Pixel + CAPI |
| `InitiateCheckout` | Checkout page load | Pixel + CAPI |
| `Purchase` | Thank-you page load (browser-side only), CAPI fired from backend on order creation | Pixel + CAPI |
| `Contact` | WhatsApp/contact link click | Pixel + CAPI |

- **Route Exclusion**: All Pixel events are suppressed on `/admin` and `/customer` dashboard routes via `isExcludedRoute()`.
- **CAPI Proxy Flow**: `lib/pixel.ts` `sendToCapi()` → `POST /api/meta-capi` (Next.js route) → `POST /api/v1/capi/events` (backend) → `facebook-nodejs-business-sdk`.
- **Cookie Helpers**: `getFbpCookie()` reads `_fbp`; `getFbcCookie()` reads `_fbc` or falls back to `fbclid` URL param.
- **Event ID Format**: `"prefix-randomhex"` (e.g., `"vc-a1b2c3d4e5f6"`), generated by `generateEventId()`.
- **`MetaPixel.tsx`** injects the `fbq` script in the root layout. Must only render on the client.

### I. Customer Dashboard & Private Route (`/customer/orders`)
- **Access Control**: Strictly for the `customer` role via server-side session validation in `src/app/(DashboardLayout)/customer/layout.tsx`.
  - Unauthenticated visitors are redirected to `/login?callbackUrl=/customer/orders`.
  - Admins attempting to visit customer pages are redirected to `/admin`.
- **Order History & Delivery Tracking**:
  - Fetches customer-specific orders from `GET /api/v1/orders/my-orders`.
  - 4-Stage Shipping Progress: `অর্ডার গৃহীত` → `প্রসেসিং` → `শিপড (কুরিয়ারে)` → `ডেলিভারি সম্পন্ন` (or `বাতিল`).
  - Itemized saree breakdown with images, quantities, delivery address, and COD totals.
  - 1-click WhatsApp support button pre-filled with the order's specific Order ID.

### J. Vercel Serverless Deployment Compatibility
`server.ts` exports a **handler function** in addition to the standard `main()` startup. When `process.env.VERCEL === '1'` (set automatically by Vercel), the `main()` HTTP server listen call is **skipped**. The exported handler is used by Vercel's serverless runtime instead, with lazy MongoDB connection caching via `connectionPromise`.

---

## 7. Zustand Cart Store (`useCartStore`)

Persisted to `localStorage` under the key `chondrika_cart`. Only `items` (not `isOpen`) is persisted.

| State | Type | Description |
|-------|------|-------------|
| `items` | `CartItem[]` | Array of `{ product: IProduct, quantity: number }` |
| `isOpen` | `boolean` | Cart sheet open/closed state (not persisted) |
| `_hasHydrated` | `boolean` | Whether localStorage hydration is complete |

| Action | Description |
|--------|-------------|
| `addItem(product, qty?)` | Adds product or increments qty; respects `product.stock` as max |
| `removeItem(productId)` | Removes item by product `_id` |
| `updateQuantity(productId, qty)` | Updates qty; calls `removeItem` if qty ≤ 0 |
| `clearCart()` | Empties `items` array |
| `openCart()` / `closeCart()` / `toggleCart()` | Controls `isOpen` state |
| `getTotalItems()` | Returns sum of all item quantities |
| `getSubtotal()` | Returns sum of `(effectivePrice × quantity)` — uses `discountPrice` when valid |

---

## 8. SweetAlert2 Alert System (`lib/sweetalert.ts`)

The project uses a **custom branded SweetAlert2 wrapper** — do NOT use raw `Swal.fire()` or any other notification library.

Brand colors: `BRAND_PURPLE = "#2A0D5C"`, `BRAND_BG = "#FFFFFF"`.

Two exported helpers:

### `showAlert` — Modal dialogs
```ts
showAlert.success(title, text?, confirmButtonText?)
showAlert.error(title, text?, confirmButtonText?)
showAlert.warning(title, text?, confirmButtonText?)
showAlert.info(title, text?, confirmButtonText?)
showAlert.confirm(title, text, confirmButtonText?, cancelButtonText?, icon?) // returns Promise<boolean>
showAlert.fire(options)  // escape hatch for custom Swal options
```

### `showAlert.toast` — Auto-closing toast notifications
```ts
showAlert.toast.success(title, options?)
showAlert.toast.error(title, options?)
showAlert.toast.warning(title, options?)
showAlert.toast.info(title, options?)
```

> [!IMPORTANT]
> Always import from `@/lib/sweetalert` — not directly from `sweetalert2`.

---

## 9. Motion/Animation System (`components/motion/`)

Three reusable animation primitives built on `motion/react`:

| Component | Usage |
|-----------|-------|
| `Reveal` | Wraps any element for a scroll-triggered reveal animation |
| `Stagger` | Wraps a list of children with staggered entrance animations |
| `variants.ts` | Exported Framer Motion `Variants` objects for reuse across components |

---

## 10. Development & Operational Runbook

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

## 11. Coding & Architecture Conventions

### Next.js 16 & React 19 Rules
- Always use Next.js App Router (`src/app`). Never use the Pages Router.
- Do not call `setState` synchronously within the top level of a `useEffect` body (triggers cascading render warnings under React 19).
- Any page or component using `useSearchParams()` must be wrapped in a `<Suspense>` boundary.
- Server Components fetch data directly; Client Components use service functions from `src/services/`.

### Styling
- Adheres to Tailwind CSS 4 conventions using `@theme` and CSS variables in `globals.css`.
- Do **not** introduce legacy Tailwind 3 config files (`tailwind.config.js`).
- Use `cn()` from `@/lib/utils` for conditional class merging (combines `clsx` + `tailwind-merge`).

### Backend Architecture
Follows strict separation of concerns within each module:
```
*.interface.ts → *.model.ts → *.service.ts → *.controller.ts → *.validation.ts → *.route.ts
```

### Language & Formatting
- Customer-facing UI labels and error messages use **Bengali (Bangla)**; admin dashboard UI uses **English**.
- Prices formatted in BDT (৳) using `formatPriceBDT()` from `@/lib/utils`.
- Numerals formatted in Bengali using `toBengaliNumber()` from `@/lib/utils`.
- Category labels mapped via `getCategoryLabel()` from `@/lib/utils`.

### Alerts & Notifications
- Use `showAlert` (modal dialogs) and `showAlert.toast` (quick toasts) from `@/lib/sweetalert`.
- Do NOT use raw `Swal.fire()` or any other notification library (`sonner`, etc.).

### Meta Pixel / CAPI Events
- Import event functions from `@/lib/pixel.ts`.
- Never fire pixel events on admin or customer dashboard routes (enforced by `isExcludedRoute()`).
- Always use the dual-fire pattern (Pixel + CAPI) with a shared `eventID` for deduplication.

### Cloudinary Uploads (Admin Only)
- Use `uploadSingleImage()` / `uploadMultipleImages()` from `@/services/upload.service.ts`.
- Admin JWT `accessToken` must be passed from the NextAuth session.

---

## 12. UI Language

- **Customer-facing pages** (`CommonLayout`): All labels, messages, and copy in **Bengali (Bangla)**.
- **Admin dashboard pages** (`DashboardLayout/admin`): All labels and UI in **English**.

---

## 13. External Links & Social Constants (`src/constants/links.ts`)

```ts
FB_PAGE_Link          = "https://web.facebook.com/ChondrikaOfficial"
INSTAGRAM_Link        = "https://www.instagram.com/chondrikaofficial"
TIKTOK_Link           = "https://www.tiktok.com/@chondrikaofficial"
WHATSAPP_Link         = "https://wa.me/8801571082103"
OFFICIAL_WEBSITE_Link = "https://chondrika.com"
DEVELOPER_WEBSITE_Link = "https://jobayerahmed.com"
```

---

## 14. Sections Under Development / To Be Defined

*The following sections are reserved for future implementation. Modify or fill in the details as the business expands:*

### A. Online Payment Gateway Integration
<!-- Describe the target payment gateways (e.g., SSLCommerz, bKash Checkout, Nagad, Shurjopay), webhook verification endpoints, and transaction logging -->

### B. Advanced Customer Profile Management
<!-- Describe future customer profile settings: Saved address book management, password reset flow, and wishlist integration -->

### C. Production Deployment & Infrastructure
<!-- Document deployment pipelines, hosting platforms, DNS configuration, and automated CI/CD workflows -->
> [!NOTE]
> Backend is Vercel serverless-compatible via the handler export in `server.ts` and the `VERCEL=1` env flag.

### D. Marketing, SEO & Tracking Pixels
> [!NOTE]
> Meta Pixel (browser-side) and Meta CAPI (server-side) are **already implemented** for ViewContent, AddToCart, InitiateCheckout, Purchase, and Contact events. Future work: Google Tag Manager, Open Graph dynamic social cards, and sitemap generation.
