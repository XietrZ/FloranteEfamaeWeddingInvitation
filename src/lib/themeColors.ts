import type { WeddingFaq } from './types'

export interface ThemeColor {
  name: string
  hex: string
}

/** Guest-friendly palette inspired by the wedding theme. */
export const WEDDING_THEME_COLORS: ThemeColor[] = [
  { name: 'Sage Green', hex: '#7D977D' },
  { name: 'Beige', hex: '#E8DFD2' },
  { name: 'White', hex: '#FFFFFF' },


]

export const THEME_COLOR_FAQ_QUESTION = 'What is the wedding theme and color palette?'

export const THEME_COLOR_FAQ_ANSWER =
  'Our celebration is inspired by a soft garden theme in sage green, beige, and white. Guests are warmly invited to wear complementary tones from the palette below.'

export function isThemeColorFaq(question: string): boolean {
  const normalized = question.toLowerCase()
  return (
    (normalized.includes('theme') && normalized.includes('color')) ||
    normalized.includes('color palette')
  )
}

/** Insert the theme/color FAQ after dress code when missing from stored lists. */
export function ensureThemeColorFaq(faqs: WeddingFaq[]): WeddingFaq[] {
  if (faqs.some((faq) => isThemeColorFaq(faq.question))) {
    return faqs
  }

  const themeFaq: WeddingFaq = {
    id: 'theme-color-faq',
    question: THEME_COLOR_FAQ_QUESTION,
    answer: THEME_COLOR_FAQ_ANSWER,
    display_order: 5,
    is_active: true,
  }

  const dressIndex = faqs.findIndex((faq) =>
    faq.question.toLowerCase().includes('dress code'),
  )

  if (dressIndex >= 0) {
    const next = [...faqs]
    next.splice(dressIndex + 1, 0, {
      ...themeFaq,
      display_order: (faqs[dressIndex].display_order ?? dressIndex + 1) + 0.5,
    })
    return next.map((faq, index) => ({ ...faq, display_order: index + 1 }))
  }

  return [...faqs, themeFaq].map((faq, index) => ({
    ...faq,
    display_order: index + 1,
  }))
}
