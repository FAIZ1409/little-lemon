# Little Lemon — Reserve a Table

A full-stack table booking app for the Little Lemon restaurant: a React (Vite)
frontend and a Node/Express API, built around the persona/journey-map research
in the brief — seating choice, comments, an emailed confirmation, and the
ability to change date, time or party size after booking.

```
little-lemon/
├── backend/     Express API + JSON file storage + email sending
└── frontend/    React app (Vite) — booking form, manage-booking page
```

## Features

- **Reserve a table** — name, phone, email, date, time (only real available
  slots are shown), party size, seating preference (indoor / outdoor / bar /
  no preference), occasion, and a free-text comments field (e.g.
  accessibility needs), matching the pain points from the user journey map.
- **Confirmation email** — sent via Nodemailer on booking and on every
  update. If you haven't configured SMTP credentials yet, the server logs
  the email to the console instead so you can develop without a mailbox.
- **Manage my booking** — look a reservation up by confirmation code + email,
  then change the date, time or number of diners, or cancel outright.
- **Simple availability rule** — each time slot allows up to 6 bookings; the
  date picker and "manage" page both call the same `/availability` endpoint
  so customers only ever see real openings.

## Getting started

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # then optionally fill in SMTP_* to send real emails
npm start               # http://localhost:4000
```

Leave `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` blank in `.env` to run without
email delivery — confirmations will just be printed to the terminal.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env    # points at http://localhost:4000/api by default
npm run dev              # http://localhost:5173
```

Open http://localhost:5173 and book a table. Every booking gets a short
confirmation code (e.g. `14E0CC27`) — use it with the same email on
"Manage My Booking" to change or cancel it.

## API summary

| Method | Route                          | Purpose                              |
|--------|---------------------------------|---------------------------------------|
| GET    | `/api/bookings/availability?date=` | Open time slots for a date          |
| POST   | `/api/bookings`                 | Create a booking, sends confirmation |
| GET    | `/api/bookings/:id?email=`      | Look up a booking                    |
| PUT    | `/api/bookings/:id`             | Update date/time/diners/etc.         |
| DELETE | `/api/bookings/:id`             | Cancel (body: `{ email }`)           |

Bookings are stored in `backend/data/bookings.json` — swap `backend/utils/db.js`
for a real database (Postgres, MongoDB, etc.) when you're ready to move past
local development; every route already goes through that one module.

## Notes on the design

Colors, typography (Markazi Text + Karla) and copy follow Little Lemon's own
brand rather than generic defaults. The confirmation "ticket" is the one
deliberately distinctive visual element, tying the digital confirmation back
to the feel of a physical reservation stub.
