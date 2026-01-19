
# Daily Meal Planner

Interview task @layerfinance: https://github.com/layerfinance/meal-planner-hiring

A Payload CMS application for managing meal orders in an elderly care home. This system digitizes the paper-based meal ordering workflow, allowing caregivers to capture meal preferences and kitchen staff to view aggregated ingredient needs.

## Features

- **Role-based access control**: Admin, Caregiver, and Kitchen roles
- **Resident management**: Store resident information and dietary preferences
- **Meal orders**: Capture breakfast, lunch, and dinner preferences
- **Kitchen dashboard**: View aggregated ingredients and individual orders
- **Order tracking**: Track who created and last edited each order

## Tech Stack

- [Payload CMS](https://payloadcms.com/) v3
- [Next.js](https://nextjs.org/) 15
- [PostgreSQL](https://www.postgresql.org/)
- [TypeScript](https://www.typescriptlang.org/)

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Docker (for PostgreSQL) or a PostgreSQL instance

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/daily-meal.git
cd daily-meal
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your values:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/daily_meal
PAYLOAD_SECRET=your-secret-key-min-32-characters-long
```

### 4. Start PostgreSQL

Using Docker:

```bash
docker-compose up -d
```

### 5. Start the development server

```bash
pnpm dev
```

The application will be available at [http://localhost:3000/admin](http://localhost:3000/admin)

### 6. Seed data

The database is automatically seeded on first run with:

- **3 users** (admin, caregiver, kitchen)
- **10 residents** with sample data
- **10 meal orders** for testing

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `test` |
| Caregiver | `caregiver@example.com` | `test` |
| Kitchen | `kitchen@example.com` | `test` |

## Access Control

| Action | Admin | Caregiver | Kitchen |
|--------|-------|-----------|---------|
| View Users | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| View Residents | ✅ | ✅ | ✅ |
| Manage Residents | ✅ | ❌ | ❌ |
| View Meal Orders | ✅ | ✅ | ✅ |
| Create Meal Orders | ✅ | ✅ | ❌ |
| Edit Meal Orders | ✅ | ✅ (if pending) | ❌ |
| Change Order Status | ✅ | ❌ | ✅ |
| Delete Meal Orders | ✅ | ❌ | ❌ |
| Kitchen Dashboard | ✅ | ❌ | ✅ |

## Project Structure

```
src/
├── access/              # Access control functions
├── app/
│   └── (payload)/       # Payload admin routes
├── collections/
│   ├── Media.ts         # Media uploads
│   ├── MealOrders.ts    # Meal order collection
│   ├── Residents.ts     # Resident collection
│   └── Users/           # User collection with roles
├── components/
│   ├── KitchenDashboard/    # Custom kitchen dashboard
│   └── KitchenDashboardLink/ # Sidebar navigation link
├── endpoints/
│   ├── aggregateMeals.ts    # API for ingredient aggregation
│   └── seed/                # Database seeding
└── payload.config.ts    # Main Payload configuration
```

## Design Decisions

### Data Model

- **Users**: Extended with `role` field (admin, caregiver, kitchen)
- **Residents**: Stores permanent resident data (name, room, station, dietary info)
- **MealOrders**: Stores daily meal preferences with conditional fields for breakfast/lunch/dinner

### Access Control

- Field-level access control for sensitive operations
- Caregivers can edit any pending order but cannot change status
- Kitchen staff can only change order status
- Orders become read-only for caregivers once marked as "prepared"

### Kitchen Dashboard

- Custom admin view at `/admin/kitchen-dashboard`
- Aggregates ingredients across all orders for a given date and meal type
- Shows individual orders with resident details and status

## Available Scripts

```bash
pnpm dev               # Start development server
pnpm build             # Build for production
pnpm start             # Start production server
pnpm generate:types    # Generate TypeScript types
pnpm generate:importmap # Generate import map for admin components
```

