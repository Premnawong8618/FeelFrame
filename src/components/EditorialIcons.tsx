export function RegistrationMark({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line x1="8" y1="1" x2="8" y2="15" stroke="currentColor" strokeWidth="1" />
      <line x1="1" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function ApertureMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.25" />
      <line x1="12" y1="2.5" x2="12" y2="7.5" stroke="currentColor" strokeWidth="1" />
      <line x1="12" y1="16.5" x2="12" y2="21.5" stroke="currentColor" strokeWidth="1" />
      <line x1="2.5" y1="12" x2="7.5" y2="12" stroke="currentColor" strokeWidth="1" />
      <line x1="16.5" y1="12" x2="21.5" y2="12" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function RatingDiamond({
  filled,
  className = 'w-4 h-4',
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="10,2 18,10 10,18 2,10"
        fill={filled ? 'currentColor' : 'transparent'}
        stroke="currentColor"
        strokeWidth="1.25"
      />
      {filled && <circle cx="10" cy="10" r="1.4" fill="#0E0D0B" />}
    </svg>
  );
}

export function TicketStubCorner({ className = 'w-full h-3' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-2 ${className}`}
    >
      <span className="h-2 w-2 rounded-full border border-[var(--rule-strong)]" />
      <span className="perforated-rule flex-1" />
      <span className="h-2 w-2 rounded-full border border-[var(--rule-strong)]" />
    </div>
  );
}
