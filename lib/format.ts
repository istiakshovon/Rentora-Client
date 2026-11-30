/** 800 becomes "৳800" and 1500 becomes "৳1,500". */
export function formatPrice(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`
}

/** 1 becomes "1 day" and 3 becomes "3 days". */
export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

/** Smoothly scroll to a section by its id. */
export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
}
