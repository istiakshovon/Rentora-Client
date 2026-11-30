type RentoraLogoProps = {
  className?: string
}

export function RentoraLogo({ className = "h-9 w-auto md:h-10" }: RentoraLogoProps) {
  const font = "var(--font-plus-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif"

  return (
    <svg
      viewBox="0 0 268 56"
      fill="none"
      className={className}
      role="img"
      aria-label="Rentora BD"
    >
      <text
        x="2"
        y="43"
        fill="#1e3428"
        fontFamily={font}
        fontWeight="800"
        fontSize="36"
        letterSpacing="-1.1"
      >
        Rent
      </text>

      <g
        transform="translate(83.5, 8)"
        stroke="#478752"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M23.8 7.2V12.2" strokeWidth="3.8" />
        <path
          d="M3.2 19.2L17.5 6.8L26.2 14.3M6.8 17.5V27.2C6.8 31.4 10.2 34.8 14.4 34.8H20.6C24.8 34.8 28.2 31.4 28.2 27.2V23.4"
          strokeWidth="4.1"
        />
        <path d="M13.2 21.8L18.1 26.7L30.8 14.0" strokeWidth="4.2" />
      </g>

      <text
        x="120.5"
        y="43"
        fill="#1e3428"
        fontFamily={font}
        fontWeight="800"
        fontSize="36"
        letterSpacing="-1.1"
      >
        ra
      </text>

      <text
        x="167"
        y="43"
        fill="#478752"
        fontFamily={font}
        fontWeight="600"
        fontSize="35"
        letterSpacing="-0.4"
      >
        BD
      </text>
    </svg>
  )
}
