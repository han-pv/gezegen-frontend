import { createI18n } from 'vue-i18n'
import en from './locales/en'
import ru from './locales/ru'
import tk from './locales/tk'

export const LOCALES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'tk', label: 'Türkmençe', short: 'TM' },
]

const LOCALE_KEY = 'gezegen.locale'

function savedLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_KEY)
    if (LOCALES.some((l) => l.code === saved)) return saved
  } catch {
    /* ignore */
  }
  return 'en'
}

/** Russian: "0 | 1, 21 | 2-4, 22-24 | 5-20, 25..." */
function russianPlural(choice, choicesLength) {
  if (choice === 0) return 0
  const teen = choice % 100 > 10 && choice % 100 < 20
  const last = choice % 10
  if (!teen && last === 1) return 1
  if (!teen && last >= 2 && last <= 4) return 2
  return choicesLength < 4 ? 2 : 3
}

const i18n = createI18n({
  legacy: false,
  locale: savedLocale(),
  fallbackLocale: 'en',
  messages: { en, ru, tk },
  pluralRules: { ru: russianPlural },
})

document.documentElement.lang = i18n.global.locale.value

export function setLocale(code) {
  i18n.global.locale.value = code
  document.documentElement.lang = code
  try {
    localStorage.setItem(LOCALE_KEY, code)
  } catch {
    /* ignore */
  }
}

export default i18n
