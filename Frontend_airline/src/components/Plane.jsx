/** Simple top-view aircraft pointing right. */
export default function Plane({ size = 24, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path
        fill="currentColor"
        d="M60 32c0-2.5-3-4-7-4H40L25 6h-6l7 22H13l-6-8H3l4 12-4 12h4l6-8h13l-7 22h6l15-22h13c4 0 7-1.500 7-4z"
      />
    </svg>
  );
}
