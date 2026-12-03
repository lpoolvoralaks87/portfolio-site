type IconProps = {
  className?: string;
};

// Simple line-art icons so they sit naturally next to the hand-drawn crayon bits.

export function EmailIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
    </svg>
  );
}

export function LinkedInIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" />
      <g fill="currentColor" stroke="none">
        <circle cx="7.4" cy="7.6" r="1.25" />
        <rect x="6.3" y="10.2" width="2.2" height="7" />
        <path d="M10.7 10.2h2.1v1c.5-.8 1.3-1.2 2.3-1.2 1.9 0 2.6 1.2 2.6 3.1v4.1h-2.2v-3.6c0-.9-.3-1.5-1.1-1.5s-1.5.6-1.5 1.5v3.6h-2.2z" />
      </g>
    </svg>
  );
}
