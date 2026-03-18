# Nexwear Retail POS + Admin Dashboard

A production-style **Retail Management System** built with modern full-stack architecture.

Nexwear simulates a real-world retail software suite with:
- Admin dashboard insights
- Inventory lifecycle management
- POS billing and checkout flow
- Order management with invoice preview
- Secure backend APIs and role-based access

---

## Project Overview

Nexwear is designed to demonstrate industry-level software engineering practices:
- Modular architecture and clear separation of concerns
- RESTful API design with structured controller-route layers
- Scalable folder organization for frontend and backend
- Proper error handling, validation, and HTTP status usage
- Image upload support for inventory products

---

## Tech Stack

### Frontend (`client`)
- React.js + Vite
- TailwindCSS
- React Router DOM
- Axios
- Recharts (sales chart)
- React Hot Toast

### Backend (`server`)
- Node.js
- Express.js
- MongoDB + Mongoose
- Multer (image upload)
- JWT Authentication
- Helmet + CORS + Morgan

---

## Folder Structure

```bash
Nexwear/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   ├── server.js
│   └── package.json
└── README.md
```

---

## Core Modules Implemented

## 1) Dashboard Module
- Total Orders card
- Total Sales card
- Low Stock Products card
- Total Products card
- Monthly sales trend chart
- Recent orders table
- Auto-refresh stats every 30 seconds

## 2) Inventory Management Module
- Product listing with pagination
- Product search
- Add product
- Update product
- Delete product
- Low-stock highlighting
- Image upload + image rendering

## 3) Orders Management Module
- Dynamic order list
- Customer details and purchased items
- Status display
- Invoice preview modal
- Print invoice support
- Delete order

## 4) POS (Point of Sale) Module
- Product fetch and catalog display
- Add to cart
- Quantity update/removal
- Subtotal/tax/total calculations
- Checkout workflow
- Order save to database
- Automatic stock deduction after checkout

## 5) Backend API System
- Clean REST routes
- Controller-service-style separation via modular controllers
- JSON response consistency
- Global error handling middleware
- Multer upload middleware
- Static image URL serving (`/uploads/...`)

---

## Authentication

JWT-based admin auth is included:
- Login endpoint
- Register endpoint
- Protected routes with bearer token
- Role middleware (`adminOnly`) for critical operations

Seeded demo user:
- **Email:** `admin@nexwear.com`
- **Password:** `admin123`

---

## Setup Instructions

## Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local or cloud)

## 1) Clone Project
```bash
git clone <your-repo-url>
cd Nexwear
```

## 2) Setup Backend
```bash
cd server
npm install
```

Create env file:
```bash
cp .env.example .env
```

Run seed data:
```bash
npm run seed
```

Start backend:
```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

## 3) Setup Frontend
Open a new terminal:
```bash
cd client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/profile` (Protected)

### Products
- `GET /products` (Protected)
- `GET /products/:id` (Protected)
- `POST /products` (Protected, Admin)
- `PUT /products/:id` (Protected, Admin)
- `DELETE /products/:id` (Protected, Admin)

### Orders
- `GET /orders` (Protected)
- `GET /orders/:id` (Protected)
- `POST /orders` (Protected)
- `PUT /orders/:id/status` (Protected)
- `DELETE /orders/:id` (Protected, Admin)

### Dashboard
- `GET /dashboard/stats` (Protected)

### Utility
- `GET /health`

---

## Professional Practices Applied

- Modular backend architecture
- Separation of concerns in frontend and backend
- Async/await throughout APIs
- Consistent success/error JSON contracts
- Role-based authorization
- Environment-driven configuration
- Reusable UI components and hooks
- Pagination and search-ready API patterns

---

## Improvements Added

Beyond core requirements, the project also includes:
- JWT authentication system
- Monthly sales analytics chart
- Pagination for product and order tables
- Low stock alerts in dashboard and inventory
- Seed script for rapid local setup
- Invoice preview + browser print integration

---

## Demo Deliverables (How to Prepare)

For submission, include:
1. **GitHub Repository** with this source code
2. **Screenshots or demo video**, covering:
   - Login
   - Dashboard cards + chart
   - Inventory CRUD
   - POS checkout flow
   - Orders invoice preview/print
3. **README** (this file)
4. **Learning document (5–7 pages)** explaining:
   - Architecture decisions
   - API design and validation approach
   - State management strategy
   - Key engineering challenges and solutions
   - Performance/scalability considerations

---

## Future Enhancements (Production Hardening)

- Move image storage to Cloudinary/S3
- Introduce Redis caching for dashboard aggregates
- Add audit logs for stock mutations
- Add unit + integration + e2e tests
- Add Docker + CI/CD pipeline
- Add tenant/store multi-location architecture

---

## License

For educational and portfolio demonstration use.
