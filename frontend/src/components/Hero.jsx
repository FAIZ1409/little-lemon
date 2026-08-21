export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <h1>Little Lemon</h1>
          <h2>Chicago</h2>
          <p>
            A family-owned Mediterranean kitchen blending traditional recipes with
            a modern twist. Reserve your table in under a minute, choose where
            you'd like to sit, and get an instant confirmation by email.
          </p>
          <a href="#booking-form" className="hero-cta">
            Book a table
          </a>
        </div>
        <div className="hero-card">
          <img
            src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&q=80"
            alt="Table set for dinner at Little Lemon"
          />
          <div className="hero-card-body">
            <h3>Tonight's tables are filling up</h3>
            <p>Indoor, outdoor and bar seating available — pick what suits your evening.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
