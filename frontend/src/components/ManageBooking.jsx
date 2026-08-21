import { useState } from "react";
import { api } from "../api";
import ConfirmationTicket from "./ConfirmationTicket";

export default function ManageBooking() {
  const [lookup, setLookup] = useState({ id: "", email: "" });
  const [booking, setBooking] = useState(null);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [edits, setEdits] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [busy, setBusy] = useState(false);

  async function handleLookup(e) {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setBusy(true);
    try {
      const data = await api.getBooking(lookup.id.trim(), lookup.email.trim());
      setBooking(data.booking);
      setEdits({ date: data.booking.date, time: data.booking.time, diners: data.booking.diners });
      const avail = await api.getAvailability(data.booking.date);
      setAvailableTimes(
        avail.availableTimes.includes(data.booking.time)
          ? avail.availableTimes
          : [data.booking.time, ...avail.availableTimes]
      );
    } catch (err) {
      setBooking(null);
      setStatus({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function refreshAvailability(date) {
    try {
      const avail = await api.getAvailability(date);
      setAvailableTimes(avail.availableTimes);
      setEdits((e) => ({ ...e, time: avail.availableTimes[0] || "" }));
    } catch {
      setAvailableTimes([]);
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: "", message: "" });
    try {
      const data = await api.updateBooking(booking.id, { ...edits, email: booking.email });
      setBooking(data.booking);
      setStatus({ type: "success", message: "Your reservation has been updated. A fresh confirmation was sent to your email." });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (!window.confirm("Cancel this reservation? This can't be undone.")) return;
    setBusy(true);
    try {
      await api.cancelBooking(booking.id, booking.email);
      setBooking(null);
      setStatus({ type: "success", message: "Your reservation has been cancelled." });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container section">
      <h2 className="section-title">Manage My Booking</h2>

      {status.message && (
        <div className={status.type === "error" ? "error-banner" : "status-banner success"}>
          {status.message}
        </div>
      )}

      <form className="card" onSubmit={handleLookup} style={{ marginBottom: 28 }}>
        <div className="lookup-row">
          <div>
            <label htmlFor="lookupId">Confirmation code</label>
            <input
              id="lookupId"
              required
              value={lookup.id}
              onChange={(e) => setLookup((l) => ({ ...l, id: e.target.value }))}
              placeholder="e.g. 14E0CC27"
            />
          </div>
          <div>
            <label htmlFor="lookupEmail">Email used to book</label>
            <input
              id="lookupEmail"
              required
              type="email"
              value={lookup.email}
              onChange={(e) => setLookup((l) => ({ ...l, email: e.target.value }))}
              placeholder="tilly@example.com"
            />
          </div>
          <button className="btn-secondary" type="submit" disabled={busy}>
            {busy ? "Looking up…" : "Find booking"}
          </button>
        </div>
      </form>

      {booking && edits && (
        <div className="booking-layout">
          <form className="card" onSubmit={handleUpdate}>
            <h3 style={{ color: "var(--green-dark)", fontSize: 22, marginBottom: 16 }}>
              Update date, time or party size
            </h3>
            <div className="form-grid">
              <div>
                <label htmlFor="editDate">Date</label>
                <input
                  id="editDate"
                  type="date"
                  value={edits.date}
                  onChange={(e) => {
                    setEdits((ed) => ({ ...ed, date: e.target.value }));
                    refreshAvailability(e.target.value);
                  }}
                />
              </div>
              <div>
                <label htmlFor="editTime">Time</label>
                <select
                  id="editTime"
                  value={edits.time}
                  onChange={(e) => setEdits((ed) => ({ ...ed, time: e.target.value }))}
                >
                  {availableTimes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="editDiners">Number of diners</label>
                <input
                  id="editDiners"
                  type="number"
                  min={1}
                  max={20}
                  value={edits.diners}
                  onChange={(e) => setEdits((ed) => ({ ...ed, diners: e.target.value }))}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
              <button className="btn-primary" type="submit" disabled={busy} style={{ flex: 1 }}>
                {busy ? "Saving…" : "Save changes"}
              </button>
              <button type="button" className="btn-danger" onClick={handleCancel} disabled={busy}>
                Cancel booking
              </button>
            </div>
          </form>

          <ConfirmationTicket booking={booking} footerNote="This reflects your current reservation." />
        </div>
      )}
    </div>
  );
}
