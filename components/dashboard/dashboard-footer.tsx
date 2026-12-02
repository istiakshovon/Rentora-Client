import { IconButton } from "@/components/dashboard/icon-button"

type DashboardFooterProps = {
  onSocialClick: (message: string) => void
}

const socialButtonClass = "size-9"

export function DashboardFooter({ onSocialClick }: DashboardFooterProps) {
  return (
    <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs font-semibold text-ink-muted">
      <span>© 2026 Rentora BD. All rights reserved.</span>

      <div className="flex items-center gap-2">
        <IconButton
          onClick={() => onSocialClick("Facebook page coming soon.")}
          aria-label="Facebook"
          className={socialButtonClass}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M17 3h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </IconButton>

        <IconButton
          onClick={() => onSocialClick("X profile coming soon.")}
          aria-label="X"
          className={socialButtonClass}
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </IconButton>

        <IconButton
          onClick={() => onSocialClick("Instagram page coming soon.")}
          aria-label="Instagram"
          className={socialButtonClass}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r=".6" />
          </svg>
        </IconButton>
      </div>
    </footer>
  )
}
