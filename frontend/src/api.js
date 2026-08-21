const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.errors ? data.errors.join(", ") : data.error || "Something went wrong";
    throw new Error(message);
  }
  return data;
}

export const api = {
  getAvailability: (date) => request(`/bookings/availability?date=${encodeURIComponent(date)}`),
  createBooking: (payload) =>
    request("/bookings", { method: "POST", body: JSON.stringify(payload) }),
  getBooking: (id, email) =>
    request(`/bookings/${encodeURIComponent(id)}?email=${encodeURIComponent(email)}`),
  updateBooking: (id, payload) =>
    request(`/bookings/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) }),
  cancelBooking: (id, email) =>
    request(`/bookings/${encodeURIComponent(id)}`, { method: "DELETE", body: JSON.stringify({ email }) }),
};
