# Classifieds Marketplace — Full-Stack Web Application

A premium, production-grade used-product classifieds marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma ORM**, **Auth.js (NextAuth)**, and **PostgreSQL**.

---

## ✨ Features

- 🔐 **Authentication & Multi-Role Authorization**:
  - Secure registration & login with password hashing via `bcryptjs`.
  - Roles: `BUYER`, `SELLER`, `ADMIN` with server-side middleware and permission guards.
  - Password recovery with token generation & verification.
- 🛍️ **Rich Marketplace & Dynamic Discovery**:
  - Full search across product titles, descriptions, and locations.
  - Multi-parameter filters: category, condition (`Brand New`, `Like New`, `Good`, `Fair`), price ranges, and locations.
  - Responsive image gallery with zoom lightbox, crossfade animations, condition badges, and view counters.
- 🏪 **Seller 6-Step Listing Creation Wizard**:
  - Step 1: Basic Info (Title, Category, Description)
  - Step 2: Price & Negotiation toggle
  - Step 3: Condition selection
  - Step 4: Multi-photo uploader with live preview & reorder
  - Step 5: Location details
  - Step 6: Review & Instant Publish
- 💬 **Buyer-Seller Messaging**:
  - Two-pane desktop layout / single-pane responsive mobile view.
  - Referenced product preview in chat header.
  - Unread indicators, real-time message bubbles, and anti-self-messaging prevention.
- ❤️ **Favorites & Wishlist**:
  - Optimistic UI updates with heart micro-animations.
  - Database composite uniqueness prevents duplicate records.
- 🚩 **Reporting & Moderation**:
  - Report suspicious or fraudulent listings.
  - Admin investigation modal with one-click actions: resolve, dismiss, remove listing, and suspend seller.
- 📊 **Comprehensive Dashboards & Recharts Analytics**:
  - **Seller Dashboard**: Traffic chart, total listings, views, favorites, and inventory management.
  - **Buyer Dashboard**: Saved favorites, recent chats, profile shortcuts.
  - **Admin Console**: Platform KPIs, category breakdown charts, user management, category CRUD, and reports queue.
- 🎨 **Design System**:
  - Light & Dark mode support with `next-themes`.
  - Glassmorphism, smooth Framer Motion transitions, toast notifications, and zero layout shift.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| ORM & Database | Prisma ORM with PostgreSQL / SQLite zero-friction development mode |
| Authentication | Auth.js (NextAuth) with Credentials provider |
| Validation | Zod |
| Forms | React Hook Form + `@hookform/resolvers` |
| Charts | Recharts |

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone <repo-url>
cd "classifieds-marketplace"
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
DATABASE_URL="file:./dev.db" # or postgresql://user:password@localhost:5432/marketplace
NEXTAUTH_SECRET="classifieds_marketplace_secure_jwt_token_secret_key_32_chars"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Initialization & Seeding

Sync database schema and seed categories, sample products, demo conversations, and accounts:

```bash
npx prisma db push
npx ts-node prisma/seed.ts
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👥 Demo Accounts (1-Click Fill on Login Page)

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Admin** | `admin@marketplace.com` | `Admin@123456` | Full platform control, moderation, user suspend/delete, category CRUD |
| **Seller** | `seller@marketplace.com` | `Seller@123456` | Post listings, seller dashboard, manage inventory, chat with buyers |
| **Buyer** | `buyer@marketplace.com` | `Buyer@123456` | Browse, search, save favorites, contact sellers, report listings |

---

## 📂 Project Structure

```
├── app/
│   ├── (public)/          # Landing page, Marketplace (/products), Product detail (/products/[id])
│   ├── (buyer)/           # Buyer dashboard, Favorites, Messages, Profile
│   ├── (seller)/          # Seller dashboard, Multi-step listing wizard (/sell), My listings, Editor
│   ├── (admin)/           # Admin dashboard, User directory, Moderation queue, Categories, Reports
│   ├── api/               # Next.js route handlers for Auth, Products, Favorites, Messages, Admin
│   ├── layout.tsx         # Root layout with ThemeProvider, SessionProvider, Toaster
│   └── globals.css        # Tailwind tokens and glassmorphism styling
├── components/
│   ├── ui/                # Button, Input, Select, Textarea, Card, Badge, Modal, Skeleton, Tabs
│   ├── layout/            # Navbar, Footer, Sidebar, MobileNav, ThemeToggle, Providers
│   └── products/          # ProductCard, ProductGrid, ProductGallery, ProductFilters, ReportModal
├── hooks/                 # useAuth, useFavorites, useConversations, useDebounce, useMediaQuery
├── lib/                   # db.ts (Prisma singleton), auth.ts, cloudinary.ts, rateLimit.ts
├── services/              # Business logic layer (userService, productService, reportService, etc.)
├── types/                 # Shared TypeScript types & NextAuth augmentations
├── utils/                 # Zod validation schemas, currency/date formatters, permission guards
└── prisma/
    ├── schema.prisma      # Prisma schema
    ├── seed.ts            # Seed script with 13 categories, 3 accounts & 12+ products
    └── schema.postgresql.prisma # Production PostgreSQL schema
```

---

## 🧪 Build & Test

```bash
npm run build
npm run start
```
