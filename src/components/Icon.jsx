// Line icons drawn in the style of Lucide (lucide.dev, ISC licence).
const PATHS = {
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36z",
  book: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z",
  pencil: "M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5zM14.5 5.5l4 4",
  clipboard: "M9 2h6v4H9zM15 4h4v17H5V4h4M9 13.5l2 2 4-4",
  arrow: "M4 12h16M13 5l7 7-7 7",
  right: "M9 18l6-6-6-6",
  down: "M6 9l6 6 6-6",
  search: "M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3",
  external: "M15 3h6v6M10 14L21 3M18 13v8H3V6h8",
  check: "M20 6L9 17l-5-5",
  cross: "M18 6L6 18M6 6l12 12",
};

export default function Icon({ name, size = 16 }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
