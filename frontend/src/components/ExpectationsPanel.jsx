const items = [
  { n: "1", text: "Pick a date, time and party size that's actually available tonight." },
  { n: "2", text: "Choose indoor, outdoor or bar seating — and say if it's a special occasion." },
  { n: "3", text: "Add a comment for anything we should know, like accessibility needs." },
  { n: "4", text: "Get an emailed confirmation with a code you can use to make changes." },
];

export default function ExpectationsPanel() {
  return (
    <aside className="card side-panel">
      <h3>What to expect</h3>
      <ul>
        {items.map((item) => (
          <li key={item.n}>
            <span className="dot">{item.n}</span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
