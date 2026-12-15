export default function BrandMark({ className = 'brand-mark' }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="20.5" stroke="currentColor" strokeOpacity=".28" strokeWidth="1" />
        <ellipse cx="24" cy="24" rx="20.5" ry="8.6" stroke="currentColor" strokeOpacity=".52" strokeWidth="1" transform="rotate(-32 24 24)" />
        <ellipse cx="24" cy="24" rx="20.5" ry="8.6" stroke="currentColor" strokeOpacity=".22" strokeWidth="1" transform="rotate(42 24 24)" />
        <circle cx="24" cy="24" r="5.2" fill="#C9A45C" />
        <circle cx="41.5" cy="15.5" r="1.8" fill="#4AA8FF" />
      </svg>
    </span>
  );
}
