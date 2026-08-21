import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Hero from "./components/Hero";
import BookingForm from "./components/BookingForm";
import ExpectationsPanel from "./components/ExpectationsPanel";
import ManageBooking from "./components/ManageBooking";
import Footer from "./components/Footer";

function ReservePage() {
  return (
    <>
      <Hero />
      <div className="container section">
        <h2 className="section-title">Reserve a Table</h2>
        <div className="booking-layout">
          <BookingForm />
          <ExpectationsPanel />
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <div>
      <Header />
      <Routes>
        <Route path="/" element={<ReservePage />} />
        <Route path="/manage" element={<ManageBooking />} />
      </Routes>
      <Footer />
    </div>
  );
}
