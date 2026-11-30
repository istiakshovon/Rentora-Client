import type { ReactNode } from "react"

/** Small custom illustrations used inside the category cards. */
const CATEGORY_ART: Record<string, ReactNode> = {
  cameras: (
    <>
      <rect x="6" y="14" width="36" height="24" rx="6" fill="#2f6b45" />
      <path d="M17 14l3-5h8l3 5z" fill="#478752" />
      <circle cx="24" cy="26" r="8" fill="#e8f3de" />
      <circle cx="24" cy="26" r="4.5" fill="#1f3b2c" />
      <circle cx="37" cy="19" r="1.8" fill="#f5ad32" />
    </>
  ),
  electronics: (
    <>
      <rect x="9" y="10" width="30" height="21" rx="3" fill="#2f6b45" />
      <rect x="12" y="13" width="24" height="15" rx="1.5" fill="#e8f3de" />
      <path d="M4 34h40l-3 5H7z" fill="#478752" />
    </>
  ),
  tools: (
    <>
      <path
        d="M33 7a9 9 0 0 0-8 12L9 35a4 4 0 0 0 6 6l16-16a9 9 0 0 0 12-8l-6 4-5-1-1-5z"
        fill="#2f6b45"
      />
      <circle cx="12" cy="38" r="1.8" fill="#e8f3de" />
    </>
  ),
  camping: (
    <>
      <path d="M24 8L5 40h38z" fill="#478752" />
      <path d="M24 20L16 40h16z" fill="#1f3b2c" />
      <circle cx="38" cy="10" r="4" fill="#f5ad32" />
    </>
  ),
  sports: (
    <>
      <circle cx="24" cy="24" r="17" fill="#478752" />
      <path
        d="M7 24h34M24 7c-9 10-9 24 0 34M24 7c9 10 9 24 0 34"
        stroke="#e8f3de"
        strokeWidth="2.2"
        fill="none"
      />
    </>
  ),
  party: (
    <>
      <path d="M8 41L16 17l15 15z" fill="#478752" />
      <path d="M12 31l8 8" stroke="#e8f3de" strokeWidth="2" />
      <circle cx="30" cy="12" r="2.5" fill="#f5ad32" />
      <circle cx="38" cy="22" r="2.2" fill="#e8587a" />
      <rect
        x="21"
        y="9"
        width="4"
        height="4"
        rx="1"
        fill="#2f6b45"
        transform="rotate(25 23 11)"
      />
      <path
        d="M33 31q5-3 8 2"
        stroke="#2f6b45"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  home: (
    <>
      <rect x="9" y="5" width="30" height="38" rx="5" fill="#478752" />
      <circle cx="24" cy="27" r="9.5" fill="#e8f3de" />
      <circle cx="24" cy="27" r="5.5" fill="#2f6b45" />
      <circle cx="15" cy="11" r="1.8" fill="#e8f3de" />
      <circle cx="21" cy="11" r="1.8" fill="#f5ad32" />
    </>
  ),
  fashion: (
    <path
      d="M17 6l-11 7 4 7 5-2v22h18V18l5 2 4-7-11-7a7 7 0 0 1-14 0z"
      fill="#478752"
    />
  ),
  more: (
    <>
      <circle cx="24" cy="24" r="18" fill="#478752" />
      <circle cx="15" cy="24" r="2.8" fill="#e8f3de" />
      <circle cx="24" cy="24" r="2.8" fill="#e8f3de" />
      <circle cx="33" cy="24" r="2.8" fill="#e8f3de" />
    </>
  ),
}

export function CategoryArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      {CATEGORY_ART[id]}
    </svg>
  )
}
