export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 62 42" width="48" height="33" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 38V5l11.5 19L27 5v33"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M36.5 38V5h7.5c9.2 0 14 6 14 16.5S53.2 38 44 38h-7.5Z"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
