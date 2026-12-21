export const LANGUAGE_STORAGE_KEY = "morphix-language";

export const localeOptions = [
  { code: "en", label: "English", flag: "🇬🇧" },
];

export const fallbackLanguage = "en";

// The site is English only for now. Saved or browser languages are ignored.
export function getInitialLanguage() {
  return fallbackLanguage;
}
