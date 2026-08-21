import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <div className="brand">
        Little <span>Lemon</span>
      </div>
      <nav className="site-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Reserve a Table
        </NavLink>
        <NavLink to="/manage" className={({ isActive }) => (isActive ? "active" : "")}>
          Manage My Booking
        </NavLink>
      </nav>
    </header>
  );
}
