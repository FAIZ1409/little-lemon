function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

export default function ConfirmationTicket({ booking, emailSimulated, footerNote }) {
  if (!booking) return null;

  return (
    <div className="ticket-wrap">
      <div className="ticket">
        <div className="ticket-top">
          <span className="stamp">CONFIRMED</span>
          <h3>Table for {booking.diners}</h3>
          <p>{formatDate(booking.date)} · {booking.time}</p>
        </div>
        <div className="ticket-perforation" />
        <div className="ticket-body">
          <div className="ticket-row">
            <span className="label">Name</span>
            <span>{booking.name}</span>
          </div>
          <div className="ticket-row">
            <span className="label">Seating</span>
            <span style={{ textTransform: "capitalize" }}>{booking.seating}</span>
          </div>
          {booking.occasion && (
            <div className="ticket-row">
              <span className="label">Occasion</span>
              <span>{booking.occasion}</span>
            </div>
          )}
          {booking.comments && (
            <div className="ticket-row">
              <span className="label">Notes</span>
              <span style={{ textAlign: "right", maxWidth: "60%" }}>{booking.comments}</span>
            </div>
          )}
          <div className="ticket-code">{booking.id}</div>
          <p className="ticket-note">
            {emailSimulated
              ? "A confirmation email would be sent here once SMTP is configured — for now it was logged to the server console."
              : `A confirmation email is on its way to ${booking.email}.`}
            {footerNote ? ` ${footerNote}` : " Save this code to manage your booking later."}
          </p>
        </div>
      </div>
    </div>
  );
}
