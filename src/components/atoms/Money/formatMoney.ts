// Money is integer minor units (cents) end to end. The divisor comes from the
// currency itself: Intl reports how many fraction digits it uses (USD 2, JPY 0,
// KWD 3), so 1000 JPY renders as ¥1,000, not ¥10.

export interface FormatMoneyOptions {
  locale?: string
  signDisplay?: Intl.NumberFormatOptions['signDisplay']
}

const fractionDigits = (currency: string, locale?: string): number =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits as number

export const formatMoney = (
  cents: number,
  currency: string,
  { locale, signDisplay }: FormatMoneyOptions = {},
): string => {
  if (!Number.isInteger(cents))
    throw new TypeError(`Money expects integer minor units, got ${cents}`)
  const code = currency.toUpperCase()
  try {
    const digits = fractionDigits(code, locale)
    return new Intl.NumberFormat(locale, { style: 'currency', currency: code, signDisplay }).format(
      cents / 10 ** digits,
    )
  } catch {
    // An unknown currency code (Intl throws RangeError): show the raw minor
    // units with the code rather than a wrong conversion.
    return `${cents} ${code}`
  }
}
