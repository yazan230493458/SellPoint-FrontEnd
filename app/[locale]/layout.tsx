import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Cairo, Noto_Sans_Hebrew } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getLocale,
  setRequestLocale,
  getTranslations,
} from "next-intl/server";
import { ThemeProvider } from "@/components/theme-provider";
import { CspNonceProvider } from "@/components/csp-nonce";
import MobileNav from "./components/main/MobileNav";
import SessionBridge from "./components/session-bridge";
import LocaleHistory from "./components/locale-history";
import CookieConsentBanner from "./components/legal/CookieConsentBanner";
import ConsentGate from "./components/legal/ConsentGate";
import OptionalIntegrations from "./components/legal/OptionalIntegrations";
import { circle } from "@/lib/circle";
import {
  arabicScriptLocales,
  getLocaleConfig,
  isAppLocale,
  isRtlLocale,
  localeCodes,
  type AppLocale,
} from "@/i18n/locales";

export function generateStaticParams() {
  return localeCodes.map((locale) => ({ locale }));
}

/**
 * Reject unknown locale segments (including dotted paths like robots.txt /
 * sitemap.xml if they ever reach this segment instead of their route handlers).
 */
export const dynamicParams = false;

const authorFont = localFont({
  src: "../../public/Fonts/Author_Complete/Author-Extralight.otf",
  variable: "--font-author",
  display: "swap",
});

const cairoFont = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const hebrewFont = Noto_Sans_Hebrew({
  subsets: ["hebrew", "latin"],
  variable: "--font-hebrew",
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale || "en",
    namespace: "Metadata",
  });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale?: string }>;
}) {
  const resolvedParams = await params;
  const currentLocale = resolvedParams?.locale || (await getLocale());
  if (!isAppLocale(currentLocale)) {
    notFound();
  }
  setRequestLocale(currentLocale);
  const messages = await getMessages();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const config = getLocaleConfig(currentLocale);
  const dir = config.dir;
  const rtl = isRtlLocale(currentLocale);
  const localeCode = currentLocale as AppLocale;
  const useArabicFont = arabicScriptLocales.has(localeCode);
  const useHebrewFont = localeCode === "he";

  return (
    <html
      lang={currentLocale}
      dir={dir}
      suppressHydrationWarning
      className={`dark ${authorFont.variable} ${cairoFont.variable} ${hebrewFont.variable} h-full antialiased`}
    >
      <body
        className={`min-h-full ${
          useArabicFont
            ? "font-[family-name:var(--font-cairo)]"
            : useHebrewFont
              ? "font-[family-name:var(--font-hebrew)]"
              : "font-author"
        }`}
      >
        <NextIntlClientProvider locale={currentLocale} messages={messages}>
          <CspNonceProvider nonce={nonce}>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem={false}
              disableTransitionOnChange
              storageKey="theme"
              nonce={nonce}
            >
              <div
                className="relative min-h-dvh min-w-0 overflow-x-clip pb-[var(--mobile-nav-height)] md:pb-0"
                data-rtl={rtl ? "true" : "false"}
              >
                {circle(120, 80, 180)}
                {circle(920, 40, 220)}
                <SessionBridge />
                <LocaleHistory />
                <ConsentGate />
                <OptionalIntegrations />
                {children}
              </div>
              <CookieConsentBanner />
              <MobileNav />
            </ThemeProvider>
          </CspNonceProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
