const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { readDb, writeDb } = require("../utils/db");
const { sendBookingConfirmation } = require("../utils/mailer");

const router = express.Router();

const ALL_TIMES = [
  "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00", "20:30", "21:00",
];
const SEATING_OPTIONS = ["indoor", "outdoor", "bar", "no preference"];

function validateBookingInput(body, { partial = false } = {}) {
  const errors = [];
  const required = ["name", "email", "phone", "date", "time", "diners", "seating"];

  if (!partial) {
    for (const field of required) {
      if (!body[field] && body[field] !== 0) errors.push(`${field} is required`);
    }
  }

  if (body.email && !/^\S+@\S+\.\S+$/.test(body.email)) {
    errors.push("email must be a valid email address");
  }
  if (body.diners !== undefined && (Number(body.diners) < 1 || Number(body.diners) > 20)) {
    errors.push("diners must be between 1 and 20");
  }
  if (body.date && Number.isNaN(Date.parse(body.date))) {
    errors.push("date must be a valid date (YYYY-MM-DD)");
  }
  if (body.time && !ALL_TIMES.includes(body.time)) {
    errors.push(`time must be one of: ${ALL_TIMES.join(", ")}`);
  }
  if (body.seating && !SEATING_OPTIONS.includes(body.seating)) {
    errors.push(`seating must be one of: ${SEATING_OPTIONS.join(", ")}`);
  }
  if (body.comments && body.comments.length > 500) {
    errors.push("comments must be 500 characters or fewer");
  }

  return errors;
}

// GET /api/bookings/availability?date=YYYY-MM-DD
router.get("/availability", (req, res) => {
  const { date } = req.query;
  if (!date || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ error: "A valid ?date=YYYY-MM-DD query param is required" });
  }
  const { bookings } = readDb();
  const takenPerTime = {};
  bookings
    .filter((b) => b.date === date)
    .forEach((b) => {
      takenPerTime[b.time] = (takenPerTime[b.time] || 0) + 1;
    });

  // Simple capacity rule: max 6 bookings per time slot.
  const availableTimes = ALL_TIMES.filter((t) => (takenPerTime[t] || 0) < 6);
  res.json({ date, availableTimes, seatingOptions: SEATING_OPTIONS });
});

// POST /api/bookings
router.post("/", async (req, res) => {
  const errors = validateBookingInput(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const db = readDb();
  const booking = {
    id: uuidv4().split("-")[0].toUpperCase(),
    name: req.body.name.trim(),
    email: req.body.email.trim().toLowerCase(),
    phone: req.body.phone.trim(),
    date: req.body.date,
    time: req.body.time,
    diners: Number(req.body.diners),
    seating: req.body.seating,
    occasion: req.body.occasion || "",
    comments: req.body.comments || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.bookings.push(booking);
  writeDb(db);

  let emailResult = { simulated: true };
  try {
    emailResult = await sendBookingConfirmation(booking);
  } catch (err) {
    console.error("Failed to send confirmation email:", err.message);
  }

  res.status(201).json({ booking, email: emailResult });
});

// GET /api/bookings/:id?email=...
// Email is required as a lightweight lookup guard since there's no login system.
router.get("/:id", (req, res) => {
  const { email } = req.query;
  const { bookings } = readDb();
  const booking = bookings.find(
    (b) => b.id === req.params.id.toUpperCase() && (!email || b.email === email.toLowerCase())
  );
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json({ booking });
});

// PUT /api/bookings/:id  (update date, time, diners, seating, comments, occasion)
router.put("/:id", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "email is required to verify the booking" });

  const errors = validateBookingInput(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ errors });

  const db = readDb();
  const idx = db.bookings.findIndex(
    (b) => b.id === req.params.id.toUpperCase() && b.email === email.toLowerCase()
  );
  if (idx === -1) return res.status(404).json({ error: "Booking not found for that confirmation code and email" });

  const updatable = ["date", "time", "diners", "seating", "occasion", "comments"];
  const before = { ...db.bookings[idx] };
  updatable.forEach((field) => {
    if (req.body[field] !== undefined) {
      db.bookings[idx][field] = field === "diners" ? Number(req.body[field]) : req.body[field];
    }
  });
  db.bookings[idx].updatedAt = new Date().toISOString();
  writeDb(db);

  const changed = updatable.some((f) => before[f] !== db.bookings[idx][f]);
  let emailResult = { simulated: true };
  if (changed) {
    try {
      emailResult = await sendBookingConfirmation(db.bookings[idx]);
    } catch (err) {
      console.error("Failed to send update email:", err.message);
    }
  }

  res.json({ booking: db.bookings[idx], email: emailResult });
});

// DELETE /api/bookings/:id  body: { email }
router.delete("/:id", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "email is required to verify the booking" });

  const db = readDb();
  const idx = db.bookings.findIndex(
    (b) => b.id === req.params.id.toUpperCase() && b.email === email.toLowerCase()
  );
  if (idx === -1) return res.status(404).json({ error: "Booking not found for that confirmation code and email" });

  const [removed] = db.bookings.splice(idx, 1);
  writeDb(db);
  res.json({ cancelled: removed });
});

module.exports = router;
