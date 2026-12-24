const COLOURS = ["#5630d0", "#b6a2ff", "#ff6f91", "#23b58a"];

// Decoration only. It stays hidden for people who turn off motion.
export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--turn": `${180 + i * 47}deg`, "--wait": `${(i % 6) * 60}ms`, background: COLOURS[i % 4] }} />
      ))}
    </div>
  );
}
