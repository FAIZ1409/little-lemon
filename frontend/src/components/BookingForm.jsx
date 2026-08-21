import { useEffect, useState } from "react";
import { api } from "../api";
import ConfirmationTicket from "./ConfirmationTicket";

const SEATING_OPTIONS = [
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
  { value: "bar", label: "Bar" },
  { value: "no preference", label: "No preference" },
];

const OCCASIONS = ["", "Birthday", "Anniversary", "Business", "Date night", "Other"];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookingForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: todayStr(),
    time: "",
    diners: 2,
    seating: "indoor",
    occasion: "",
    comments: "",
  });
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [result, setResult] = useState(null); // { booking, email }

  useEffect(() => {
    let cancelled = false;
    setLoadingTimes(true);
    setAvailabilityError("");
    api
      .getAvailability(form.date)
      .then((data) => {
        if (cancelled) return;
        setAvailableTimes(data.availableTimes);
        setForm((f) => ({
          ...f,
          time: data.availableTimes.includes(f.time) ? f.time : data.availableTimes[0] || "",
        }));
      })
      .catch((err) => {
        if (cancelled) return;
        setAvailableTimes([]);
        // Distinguish "server reachable but says no times" from "couldn't reach server at all",
        // since those need very different fixes.
        setAvailabilityError(
          err instanceof TypeError
            ? "Can't reach the booking server. Is the backend running (npm start in /backend) on the URL set in frontend/.env?"
            : err.message
        );
      })
      .finally(() => !cancelled && setLoadingTimes(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.date]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);
    try {
      const data = await api.createBooking(form);
      setResult(data);
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setSubmitting(false);
    }
  }

  function bookAnother() {
    setResult(null);
    setForm((f) => ({ ...f, comments: "", occasion: "" }));
  }

  if (result) {
    return (
      <div className="card" id="booking-form">
        <h2 className="section-title" style={{ fontSize: 28, marginBottom: 4 }}>
          You're booked, {result.booking.name.split(" ")[0]}!
        </h2>
        <p style={{ color: "var(--ink-soft)", marginBottom: 4 }}>
          Keep your confirmation code — you can use it on the "Manage My Booking" page to
          change your date, time or party size.
        </p>
        <ConfirmationTicket booking={result.booking} emailSimulated={result.email?.simulated} />
        <button type="button" className="btn-secondary" style={{ marginTop: 18 }} onClick={bookAnother}>
          Make another reservation
        </button>
      </div>
    );
  }

  return (
    <form className="card" id="booking-form" onSubmit={handleSubmit} noValidate>
      {errors.length > 0 && (
        <div className="error-banner">
          {errors.map((err) => (
            <div key={err}>{err}</div>
          ))}
        </div>
      )}
      {availabilityError && <div className="error-banner">{availabilityError}</div>}

      <div className="form-grid">
        <div>
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Tilly Smith"
          />
        </div>
        <div>
          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            required
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="(312) 555-0100"
          />
        </div>

        <div className="field-full">
          <label htmlFor="email">Email — your confirmation is sent here</label>
          <input
            id="email"
            required
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="tilly@example.com"
          />
        </div>

        <div>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            required
            type="date"
            min={todayStr()}
            value={form.date}
            onChange={(e) => update("date", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="time">
            Time {loadingTimes && <span className="hint">checking availability…</span>}
          </label>
          <select id="time" required value={form.time} onChange={(e) => update("time", e.target.value)}>
            {availableTimes.length === 0 && (
              <option value="">{availabilityError ? "Unavailable — see message above" : "No tables left this day"}</option>
            )}
            {availableTimes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="diners">Number of diners</label>
          <input
            id="diners"
            required
            type="number"
            min={1}
            max={20}
            value={form.diners}
            onChange={(e) => update("diners", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="occasion">Occasion (optional)</label>
          <select id="occasion" value={form.occasion} onChange={(e) => update("occasion", e.target.value)}>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {o === "" ? "None" : o}
              </option>
            ))}
          </select>
        </div>

        <div className="field-full">
          <label>Seating preference</label>
          <div className="seating-options">
            {SEATING_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`seat-pill ${form.seating === opt.value ? "selected" : ""}`}
                onClick={() => update("seating", opt.value)}
                aria-pressed={form.seating === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-full">
          <label htmlFor="comments">
            Additional comments <span className="hint">(wheelchair access, allergies, etc. — optional)</span>
          </label>
          <textarea
            id="comments"
            maxLength={500}
            value={form.comments}
            onChange={(e) => update("comments", e.target.value)}
            placeholder="Let us know anything that would help us prepare your table."
          />
        </div>
      </div>

      <button type="submit" className="btn-primary" disabled={submitting || !form.time}>
        {submitting ? "Booking your table…" : "Reserve table"}
      </button>
    </form>
  );
}
