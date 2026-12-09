# 🎬 Ticket Booking — Movie Ticket Booking (MERN Stack)

A premium, full-stack movie ticket booking web app built with MongoDB, Express, React, and Node.js, featuring an ultra-premium dark theme inspired by Zomato's **District** platform.

---

## 🎨 Premium Visual Identity Upgrades (District Style)

We have overhauled the landing page and payment flows to deliver a visual-first, cinematic discovery experience:
- **Sticky Zomato District Header:** Features the bold uppercase logo brand **TICKET BOOKING**, capsule-shaped tab highlights, a right-aligned search input bar, and a fully interactive **Location Dropdown Selector** (defaulting to Gurugram, Haryana with other selectable cities like Mumbai, Delhi NCR, Bengaluru, and Pune).
- **Widescreen Featured Movie Slider:** Replaces the static hero banner at the top of the homepage with an interactive sliding carousel, utilizing dynamic color-blended ambient blur backdrops derived from each movie poster.
- **100% Bright Poster Grid:** Refactored movie cards to print all metadata, genres, and ratings **below the poster**, ensuring the poster art is fully bright and clear with no dark overlays. Hovering over a card activates a micro-zoom and a deep cosmic purple shadow glow.
- **Gateway Brand Logos:** Overhauled the UPI payment checkout section to replace generic emojis with official high-resolution logos for **GPay, PhonePe, Paytm, and BHIM UPI**—each styled on standard professional white cards for maximum contrast and brand fidelity. The BHIM UPI logo is hosted locally (`/assets/upi-logo.png`) to ensure 100% offline reliability.
- **Placeholder Landing Pages:** Integrated placeholder routes for "Dining", "Events", and "IPL" pages, displaying custom "Coming Soon" glass cards to keep navigation seamless.

---

## Features

- **Authentication** — JWT access tokens + httpOnly refresh token cookies, bcrypt password hashing
- **Security** — Helmet (configured with CSP disabled in development for external media CDNs), CORS, rate limiting, NoSQL injection prevention, XSS protection, Joi validation
- **Seat Selection** — Interactive seat map with Standard / Premium / VIP tiers
- **Payments** — Razorpay integration simulation (UPI, Net Banking, Cards) with signature verification
- **Booking Management** — View and cancel bookings with atomic seat reservation (MongoDB transactions)
- **Admin** — Manage movies, showtimes, users, and bookings

---

## 🛠️ Tech Stack & Core Libraries

This project uses a modern JavaScript tech stack with robust packages for security, routing, and state management:

### Frontend (Client-side)
* **Core:** React 18, Vite (fast HMR dev server)
* **Styling:** Tailwind CSS 3 (utility-first UI styles), PostCSS, Autoprefixer
* **State Management:** **Zustand 4** (global client-side search store and auth session sync)
* **Routing:** React Router DOM 6 (declarative client page routes)
* **HTTP Client:** Axios 1 (promise-based API client)
* **Feedback:** React Hot Toast 2 (premium visual toast alerts)

### Backend (Server-side & Security)
* **Core Runtime:** Node.js, Express.js (RESTful API endpoints)
* **Database Object Modeling:** **Mongoose 8** / MongoDB (Atlas cloud cluster)
* **Authentication:** JSON Web Tokens (JWT) 9, cookie-parser (secure httpOnly cookies), bcryptjs 2 (secure password hashing)
* **Security & Protection:** 
  * **Helmet 7** (advanced security headers configured for external CDN assets)
  * **express-rate-limit 7** (brute-force rate limiting protection)
  * **express-mongo-sanitize 2** (NoSQL injection prevention)
  * **xss-clean** (user input sanitization)
* **Validation:** **Joi 17** (robust server-side schema validations)
* **Utility Libraries:** Morgan (development request logger), Cors (cross-origin resource sharing), Nodemon (auto-rebooting server runtime)

---

## Project Structure

```
movie/
├── backend/
│   ├── controllers/       # Route handler logic
│   ├── middleware/        # Auth, error handling, validation
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers
│   ├── validators/        # Joi validation schemas
│   ├── server.js          # App entry point (running on Port 5001)
│   └── .env.example       # Environment variable template
│
└── frontend/
    ├── public/
    │   └── assets/        # Local offline image assets (UPI Logo, etc.)
    └── src/
        ├── components/
        │   ├── layout/    # Navbar, Footer
        │   └── ui/        # MovieCard, SeatMap, LoadingSpinner
        ├── pages/         # All page components (HomePage, CheckoutPage, etc.)
        ├── services/      # Axios API calls
        ├── store/         # Zustand state (auth, search, booking)
        ├── App.jsx        # Routes & Coming Soon placeholders
        └── main.jsx       # Entry point
```

---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT secrets in .env
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Environment Variables

**backend/.env**
```
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb+srv://chat:chat123@cluster0.tnvmkql.mongodb.net/moviehub
JWT_SECRET=ticket_booking_jwt_secret_change_in_production_2024
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=ticket_booking_refresh_secret_change_in_production_2024
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 4. Port Configuration

> [!IMPORTANT]
> The backend server runs on **Port 5001** (configured in `backend/.env`) to completely resolve the operating system's `TimeWait` EADDRINUSE conflict on port 5000.
> The frontend Vite dev server is configured to proxy all `/api` requests to **`http://localhost:5001`** in `frontend/vite.config.js`.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| POST | /api/auth/refresh-token | — | Refresh access token |
| POST | /api/auth/logout | ✅ | Logout |
| GET | /api/movies | — | List movies |
| GET | /api/movies/:id | — | Movie details |
| POST | /api/movies | Admin | Create movie |
| GET | /api/showtimes/movie/:id | — | Showtimes for movie |
| GET | /api/showtimes/:id | — | Showtime + seat map |
| POST | /api/showtimes | Admin | Create showtime |
| POST | /api/bookings | ✅ | Create booking |
| GET | /api/bookings/my-bookings | ✅ | My bookings |
| PATCH | /api/bookings/:id/cancel | ✅ | Cancel booking |
| POST | /api/payments/process | ✅ | Process payment |

---

## Security Features

- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** access tokens (15 min) + **httpOnly cookie** refresh tokens (7 days)
- **Helmet** sets secure HTTP headers (CSP disabled in dev for external CDN media support)
- **express-rate-limit** — global (100/15min) + auth routes (10/15min)
- **express-mongo-sanitize** prevents NoSQL injection
- **xss-clean** sanitizes user input against XSS
- **Joi** validates all request bodies server-side
- **CORS** restricted to frontend origin
- MongoDB transactions for atomic seat booking
