export function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: (
      <>
        <path d="M4 12h15M13 5l7 7-7 7" />
      </>
    ),
    northeast: (
      <>
        <path d="M5 19 19 5M5 5h14v14" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    ultrasound: (
      <>
        <rect x="4" y="3" width="13" height="10" rx="1" />
        <path d="M7 9 9 7l3 3 2-2M10 13v4M5 17h13M8 17v4m7-4v4M17 7h3v9" />
        <circle cx="8" cy="21" r=".5" />
        <circle cx="15" cy="21" r=".5" />
      </>
    ),
    furniture: (
      <>
        <path d="M5 3v12h14V8M5 11h14M7 15v6m10-6v6M2 7h3" />
      </>
    ),
    computer: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="1" />
        <path d="M12 17v4M8 21h8" />
      </>
    ),
    printer: (
      <>
        <path d="M6 8V3h12v5M6 17H3V8h18v9h-3" />
        <path d="M6 14h12v7H6zM17 11h1" />
      </>
    ),
    area: (
      <>
        <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="1" />
        <path d="M7 2v6m10-6V2M3 11h18m-13 5h2m4 0h2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 8 3v6c0 5-8 11-8 11S4 16 4 11V5l8-3Z" />
        <path d="m8 11 3 3 5-6" />
      </>
    ),
  };
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}
