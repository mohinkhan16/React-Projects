# TripMitra

**TripMitra** is a travel booking web application built with React, Vite, React-Bootstrap, React Router, and Firebase (Authentication & Cloud Firestore). It allows users to explore domestic and international travel packages, view detailed itineraries, authenticate securely, book trips, and manage their bookings.

---

## FireBase Live Link:- https://tripmitra-a8b55.web.app

## Features (Currently Implemented)

- **Hero Home Page** (`/`) — Full-screen travel carousel showcasing destinations.
- **Trips Catalog** (`/trips`) — Responsive grid displaying 16 curated domestic and international travel packages with destination, duration, rating, overview, and INR pricing.
- **Trip Details** (`/trips/:id`) — Detailed destination view with hero image, key facts (duration, difficulty, rating, best time to visit), highlights, day-by-day itinerary accordion, inclusions/exclusions, and a sticky booking card.
- **Authentication** (`/login`) — Email/password registration and login, Google sign-in via Firebase Authentication, persistent session state via React Context, and protected route guards.
- **Trip Booking** (`/booking/:id`, *protected*) — Booking form capturing traveler name, email, 10-digit phone number, travel date, and number of travelers with automatic total price calculation, persisted to Cloud Firestore.
- **My Bookings** (`/my-bookings`, *protected*) — Fetches the authenticated user's bookings from Firestore with summary metrics, status filter tabs, search by trip name/destination/booking ID, booking details modal, and cancellation confirmation modal (updates status in Firestore).
- **UI & UX Shell** — Responsive navigation bar with active link states, lazy-loaded routes with a custom split-flap loading screen, and a styled error/404 page.

---

## Tech Stack

- **Frontend:** React 19, JavaScript (JSX), Vite 8
- **UI & Styling:** React-Bootstrap 2, Bootstrap 5, CSS
- **Routing:** React Router DOM 7 (`createBrowserRouter` + lazy-loaded pages)
- **State Management:** React Context API (`AuthContext`)
- **Backend / BaaS:** Firebase 13 (Firebase Authentication & Cloud Firestore)
- **Linting:** ESLint 10 with React Hooks & React Refresh plugins

---

## Project Structure

```text
09_TRIPMITRA/
├── public/                    # Static public assets (favicon.svg, icons.svg)
├── src/
│   ├── assets/                # Media and SVG assets
│   ├── components/
│   │   ├── pages/
│   │   │   ├── Home.jsx       # Landing page carousel
│   │   │   ├── Trip.jsx       # Trips catalog grid
│   │   │   ├── TripDetails.jsx# Destination details & itinerary
│   │   │   ├── Login.jsx      # Login, signup & Google sign-in
│   │   │   ├── Booking.jsx    # Trip booking form (Firestore write)
│   │   │   └── MyBooking.jsx  # User bookings dashboard & cancellation
│   │   └── ui/
│   │       ├── Navbar.jsx     # Responsive navigation bar
│   │       ├── LoadingPage.jsx# Route suspense loading screen
│   │       └── ErrorPage.jsx  # Route error / 404 page
│   ├── context/
│   │   └── AuthContext.jsx    # Firebase auth listener & provider
│   ├── data/
│   │   └── Trip.jsx           # Local catalog of 16 trip packages
│   ├── fireBase/
│   │   └── fireBase.js        # Firebase app, Auth, Firestore & Google provider
│   ├── routes/
│   │   ├── MainLayout.jsx     # Shared navbar + Suspense outlet layout
│   │   └── ProtectedRoute.jsx # Auth guard for private routes
│   ├── App.css
│   ├── App.jsx                # Router configuration
│   ├── index.css
│   └── main.jsx               # Application entry point
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Home page with hero carousel |
| `/trips` | Public | Browse all available travel packages |
| `/trips/:id` | Public | View detailed trip information and itinerary |
| `/login` | Public | Login, register, or sign in with Google |
| `/booking/:id` | Protected | Book a selected trip |
| `/my-bookings` | Protected | View, search, filter, and cancel bookings |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- A Firebase project with **Authentication** (Email/Password and Google providers enabled) and **Cloud Firestore** enabled

### Installation

1. Clone the repository and navigate to the project folder:
   ```bash
   cd 09_TRIPMITRA
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root with your Firebase configuration keys:
   ```env
   VITE_FB_API_KEY=your_api_key
   VITE_FB_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FB_PROJECT_ID=your_project_id
   VITE_FB_STORAGEBUCKET=your_project.appspot.com
   VITE_FB_MESSAGINGSENDERID=your_sender_id
   VITE_FB_APP_ID=your_app_id
   ```
   > **Note:** Never commit `.env` files to version control. `*.env` is already ignored in `.gitignore`.

4. Start the development server:
   ```bash
   npm run dev
   ```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the app for production into `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |

---

## Cloud Firestore Data Model

Currently, the application uses the `bookings` collection in Firestore.

### `bookings` document fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `userId` | `string` | Authenticated Firebase user UID |
| `name` | `string` | Traveler full name |
| `email` | `string` | Contact email address |
| `phone` | `string` | 10-digit phone number |
| `date` | `string` | Selected travel date (`YYYY-MM-DD`) |
| `members` | `number` | Number of travelers |
| `tripId` | `number` | Trip ID matching `src/data/Trip.jsx` |
| `tripName` | `string` | Name of the booked trip |
| `destination` | `string` | Trip destination |
| `price` | `number` | Price per person (INR) |
| `totalPrice` | `number` | Total booking amount (`price * members`, INR) |
| `status` | `string` | Booking status (`Pending` on create, `cancelled` on cancel) |
| `createdAt` | `timestamp` | Firestore server timestamp on creation |
| `updatedAt` | `timestamp` | Firestore server timestamp on cancellation (optional) |

### Recommended Firestore Composite Index

To support sorted queries on **My Bookings** without client-side fallback sorting, create a composite index on the `bookings` collection:
- `userId` — Ascending
- `createdAt` — Descending

### Security Recommendations

Before deploying to production, configure strict Firestore Security Rules so that:
- Users can only read and create bookings matching their own `request.auth.uid`.
- Users cannot tamper with sensitive fields (`totalPrice`, `price`, or setting `status` to `Confirmed`) from the client.
- Version-control your `firestore.rules`, `firestore.indexes.json`, and `firebase.json` files.

---

## Planned Roadmap

- [ ] Global CSS design tokens, shared components (`TripCard`, `Footer`, `StatusBadge`), and ESLint cleanup
- [ ] Enhanced Homepage (working hero CTAs, quick search, featured destinations, testimonials, footer)
- [ ] Trip search, filtering (price, duration, difficulty, category), sorting, and image galleries
- [ ] Improved Authentication UX (error handling, loading states, password reset, user profile management)
- [ ] Booking workflow polish (duplicate-submission guard, special requests, consistent status enum, date-aware cancellation rules)
- [ ] Firestore-backed Wishlist system
- [ ] Customer Ratings & Reviews for completed trips
- [ ] Role-based Admin Dashboard (trips, bookings, users, analytics)
- [ ] Payment gateway integration with secure backend verification (e.g., Razorpay)
- [ ] Email notifications, interactive destination maps, and AI travel assistant
- [ ] Testing, performance optimization, security audit, and production deployment

---

## License

This project is private and intended for development and portfolio purposes.
