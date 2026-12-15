import { useId } from 'react';

// A postal cancellation, sized by its parent and printed in the current ink.
export default function Postmark() {
  const arc = useId();
  return (
    <svg
      className="postmark"
      viewBox="0 0 168 106"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <path id={arc} d="M 16 53 a 37 37 0 1 1 74 0 a 37 37 0 1 1 -74 0" />
      </defs>
      <circle cx="53" cy="53" r="50" strokeWidth="2" />
      <circle cx="53" cy="53" r="32" />
      <g fontFamily="Be Vietnam Pro, sans-serif" fontWeight="700" fill="currentColor" stroke="none">
        <text fontSize="10.5" letterSpacing="1.6">
          <textPath href={'#' + arc} textLength="230">
            SÀI GÒN ✦ VIỆT NAM ✦ THÁM VĂN ✦{' '}
          </textPath>
        </text>
        <text x="53" y="60" textAnchor="middle" fontSize="20" letterSpacing="2">
          SGN
        </text>
      </g>
      <path d="M29 41h48 M29 65h48 M53 27v10 M48 32h10 M53 69v10 M48 74h10" />
      {[31, 41, 51, 61, 71].map((y) => (
        <path key={y} d={`M93 ${y}c26 18 45 -18 73 0`} strokeWidth="2" />
      ))}
    </svg>
  );
}
