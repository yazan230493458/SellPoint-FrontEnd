import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { deepMergeMessages } from "./deep-merge";
import { defaultLocale } from "./locales";

const loadMessages = async (locale: string) => {
 try {
 return (await import(`../messages/${locale}.json`)).default as Record<
 string,
 unknown
 >;
 } catch {
 return null;
 }
};

const loadLegalMessages = async (locale: string) => {
 try {
 return (await import(`../messages/legal/${locale}.json`)).default as Record<
 string,
 unknown
 >;
 } catch {
 return null;
 }
};

export default getRequestConfig(async ({ requestLocale }) => {
 const requestedLocale = await requestLocale;
 const locale = hasLocale(routing.locales, requestedLocale)
 ? requestedLocale
 : routing.defaultLocale;

 const english = (await loadMessages(defaultLocale)) ?? {};
 const englishLegal = (await loadLegalMessages(defaultLocale)) ?? {};
 const englishMessages = { ...english, LegalDocs: englishLegal };
 if (locale === defaultLocale) {
 return { locale, messages: englishMessages };
 }

 const localized = await loadMessages(locale);
 const localizedLegal = await loadLegalMessages(locale);
 const merged = localized ? deepMergeMessages(english, localized) : english;
 return {
 locale,
 messages: {
 ...merged,
 LegalDocs: localizedLegal
 ? deepMergeMessages(englishLegal, localizedLegal)
 : englishLegal,
 },
 };
});
