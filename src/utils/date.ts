export type FormatDateOptions = Intl.DateTimeFormatOptions & {
  locale?: string;
};

export function formatDate(
  value: string | number | Date,
  { locale = "nl-BE", ...options }: FormatDateOptions = {},
) {
  return new Intl.DateTimeFormat(locale, options).format(new Date(value));
}
