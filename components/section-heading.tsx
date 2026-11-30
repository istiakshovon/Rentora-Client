type SectionHeadingProps = {
  title: string
  subtitle: string
}

export function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div>
      <div className="mb-2 h-1 w-8 rounded-full bg-brand" />
      <h2 className="text-2xl font-extrabold tracking-tight md:text-[30px]">
        {title}
      </h2>
      <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
    </div>
  )
}
