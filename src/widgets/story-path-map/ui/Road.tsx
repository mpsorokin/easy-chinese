import '@/widgets/story-path-map/ui/road.css';

// The stretch of road from one stop down to the next, on the other side of the map. CSS
// places it (road.css): stops of odd rows stand on the left, of even rows on the right.
// `filled` is the part of it already walked, from 0 to 1.
export default function Road({
  side,
  filled,
}: {
  side: 'left' | 'right';
  filled: number;
}) {
  const path =
    side === 'left' ? 'M0 0C0 55 100 45 100 100' : 'M100 0C100 55 0 45 0 100';
  return (
    <span className="path-road" aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="path-road-edge" d={path} />
        <path className="path-road-bed" d={path} />
      </svg>
      <svg
        className="path-road-walked"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          clipPath: `inset(-30px -30px ${Math.round((1 - filled) * 100)}% -30px)`,
        }}
      >
        <path d={path} />
      </svg>
    </span>
  );
}
