// Scout, the site's helper. Mood changes the eyes and mouth.
const EYES = {
  ready: <><circle cx="40" cy="45" r="5" /><circle cx="64" cy="45" r="5" /></>,
  happy: <path className="line" d="M34 47q6-9 12 0M58 47q6-9 12 0" />,
  unsure: <path className="line" d="M34 45h12M58 45h12" />,
};
const MOUTH = { ready: "M46 58q6 4 12 0", happy: "M43 56q9 10 18 0", unsure: "M46 60h12" };

export default function Robot({ mood = "ready", className = "" }) {
  return (
    <svg className={`robot ${className}`} viewBox="0 0 104 128" aria-hidden="true">
      <path className="limb" d="M38 104v16M66 104v16M22 86l-9 12M82 86l9 12" />
      <path className="hat" d="M14 25q38 12 76 0l-3 7q-35 9-70 0z" />
      <path className="hat" d="M32 27l5-19q15-7 30 0l5 19q-20 5-40 0z" />
      <rect className="body" x="20" y="30" width="64" height="42" rx="15" />
      <rect className="face" x="27" y="36" width="50" height="30" rx="10" />
      <g className="eyes">{EYES[mood]}<path className="line" d={MOUTH[mood]} /></g>
      <rect className="body" x="26" y="76" width="52" height="32" rx="11" />
      <path className="scarf" d="M29 73h46l-15 10-3 14-9-12z" />
    </svg>
  );
}
