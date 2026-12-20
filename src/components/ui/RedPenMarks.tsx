export function PenTick({ className = 'w-6 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 22"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 12.2C6.2 14.4 8.3 17.5 10.2 19.2C14.3 12.2 20.1 6.3 25.5 2.5"
        className="pen-path pen-draw"
        strokeWidth="2.8"
      />
    </svg>
  );
}

export function PenCircle({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 68"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M28 11C78 3 182 4 206 23C224 38 196 58 134 61C69 64 11 54 9 34C7 17 48 9 112 7"
        className="pen-path pen-draw"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function PenUnderline({ className = 'w-full h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 14"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 9.5C42 4.2 115 3.8 177 8.4"
        className="pen-path pen-draw"
        strokeWidth="2.6"
      />
    </svg>
  );
}

export function PenCross({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 6.5C11.5 12 17 17.2 23 22.5"
        className="pen-path pen-draw"
        strokeWidth="2.6"
      />
      <path
        d="M22.5 5.5C17 11.5 11.2 17.5 5.5 23"
        className="pen-path pen-draw"
        strokeWidth="2.6"
      />
    </svg>
  );
}

export function PenBracket({ className = 'w-5 h-16' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 72"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 3C11 5 12 14 11 26C10.5 31 12 35 16 36C12 37 10.5 41 11 46C12 58 11 67 3 69"
        className="pen-path pen-draw"
        strokeWidth="2"
      />
    </svg>
  );
}
