export function createOneDecimalFormat(
  language: string,
  options?: Pick<Intl.NumberFormatOptions, 'signDisplay'>,
): Intl.NumberFormat {
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    ...options,
  })
}
