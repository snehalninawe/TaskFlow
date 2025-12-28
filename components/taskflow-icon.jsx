export function TaskFlowIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Top circle representing goal/target */}
      <circle cx="12" cy="4" r="2.5" fill="currentColor" />

      {/* Three flowing steps representing workflow/progress */}
      <rect x="2" y="9" width="8" height="5" rx="1" fill="currentColor" opacity="0.8" />
      <rect x="12" y="12" width="8" height="5" rx="1" fill="currentColor" opacity="0.6" />
      <rect x="6" y="15" width="8" height="5" rx="1" fill="currentColor" opacity="0.4" />

      {/* Connecting lines showing flow/progression */}
      <path d="M 6 14 Q 9 11 12 12" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M 16 17 Q 14 16 10 17" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  )
}
