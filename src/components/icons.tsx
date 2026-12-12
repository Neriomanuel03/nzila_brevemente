const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

export const FuelPath = () => (
  <path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 7h6v4H6zM14 10h2a2 2 0 0 1 2 2v4.5a1.5 1.5 0 0 0 3 0V8l-3-3" />
);

export const FuelIcon = () => (
  <svg className="icon" {...base}>
    <FuelPath />
  </svg>
);

export const BellIcon = () => (
  <svg className="icon" {...base}>
    <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 8h-17C3.500 16 6 15 6 9M10 20.500a2.200 2.200 0 0 0 4 0" />
  </svg>
);
