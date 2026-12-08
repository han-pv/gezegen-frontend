import { useI18n } from 'vue-i18n'

/** Intl needs a full tag; Turkmen falls back to Russian-style dates if the browser lacks "tk". */
const INTL_LOCALE = { en: 'en-GB', ru: 'ru-RU', tk: 'tk-TM' }

export function useFormat() {
  const { locale, t } = useI18n()
  const intl = () => INTL_LOCALE[locale.value] || 'en-GB'

  /** 1250.5 -> "1 250.50 TMT" */
  function money(value) {
    const number = Number(value ?? 0)
    const text = new Intl.NumberFormat(intl(), {
      minimumFractionDigits: Number.isInteger(number) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(number)
    return `${text} TMT`
  }

  function date(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
    if (!value) return ''
    return new Intl.DateTimeFormat(intl(), options).format(new Date(value))
  }

  function time(value) {
    if (!value) return ''
    return new Intl.DateTimeFormat(intl(), { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value))
  }

  function dateTime(value) {
    return value ? `${date(value)}, ${time(value)}` : ''
  }

  /** 135 -> "2h 15m" */
  function duration(minutes) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return [h ? t('format.hours', { n: h }) : '', m ? t('format.minutes', { n: m }) : ''].filter(Boolean).join(' ')
  }

  return { money, date, time, dateTime, duration }
}
