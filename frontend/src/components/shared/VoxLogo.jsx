/**
 * Custom geometric acoustic-aperture brand emblem for VoxAgent.
 * Replaces generic AI sparkle icons with an architectural waveform mark.
 */
export default function VoxLogo({ size = 18, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.28"
      />
      <path
        d="M6.5 10.5V13.5M9.25 8V16M12 6V18M14.75 8.5V15.5M17.5 10.5V13.5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}
