import nl from "./nl.json";

export const DEFAULT_LOCALE = "nl";
export const messages = nl;

export function formatMessage(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? `{${key}}`),
  );
}
