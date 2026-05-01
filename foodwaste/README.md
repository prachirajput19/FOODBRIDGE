# 🌱 FoodBridge — Food Waste Management System

A full stack MERN app to connect restaurants/hotels with NGOs to reduce food waste.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`)

### 1. Backend
```bash
cd backend
cp .env.example .env       # Edit MONGO_URI and JWT_SECRET
npm install
npm run dev                # Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start                  # Runs on http://localhost:3000
```

> The frontend proxies `/api/*` to `localhost:5000` automatically (set in package.json).

---

## 📁 Structure

```
foodwaste/
├── backend/
│   ├── server.js
│   ├── models/         User, Food, Claim
│   ├── middleware/     auth.js (JWT + role guard)
│   ├── controllers/    authController, foodController, claimController
│   └── routes/         auth, food, claims, users
│
└── frontend/src/
    ├── utils/api.js    Native fetch wrapper (no axios)
    ├── context/        AuthContext (global state)
    ├── components/     Layout (sidebar)
    └── pages/          Login, Register, Dashboard, PostFood,
                        BrowseFood, FoodDetail, MyClaims,
                        IncomingClaims, Profile
```

---

## 🔑 API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Private | Current user |
| GET | /api/food | Private | All available food |
| POST | /api/food | Restaurant | Post food |
| GET | /api/food/my-posts | Restaurant | My food listings |
| DELETE | /api/food/:id | Restaurant | Delete listing |
| POST | /api/claims/:foodId | NGO | Claim food |
| GET | /api/claims/my-claims | NGO | My claims |
| GET | /api/claims/incoming | Restaurant | Claims on my food |
| PATCH | /api/claims/:id/status | Restaurant | Accept/Reject/Complete |
| PUT | /api/users/profile | Private | Update profile |
| PUT | /api/users/change-password | Private | Change password |

---

## 👥 Roles

- **Restaurant** — Posts surplus food, manages incoming claims
- **NGO** — Browses available food, claims listings, tracks status

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router 6, react-hot-toast, date-fns |
| HTTP | Native `fetch` (no axios) |
| Backend | Node.js, Express.js |
| Database | MongoDB (local) + Mongoose |
| Auth | JWT + bcryptjs |
