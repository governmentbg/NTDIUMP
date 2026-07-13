import type { Metadata } from "next";
import { Geist, Geist_Mono, Raleway } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "../globals.css";
import { ToastProvider } from "@/shared/contexts";
import { AppLayoutWrapper, ArcGISThemeLoader } from "@/shared/components";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "BGNAP Portal",
  description: "User management and support platform",
  icons: {
    icon: `${basePath}/images/favicon.png`,
  },
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Enable static rendering
  setRequestLocale(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${raleway.variable} antialiased`}>
        <NextIntlClientProvider messages={messages}>
          <ArcGISThemeLoader />
          <ToastProvider>
            <AppLayoutWrapper locale={locale}>{children}</AppLayoutWrapper>
          </ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
