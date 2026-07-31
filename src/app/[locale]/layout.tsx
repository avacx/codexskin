import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';

import { routing } from '@/core/i18n/config';
import { envConfigs } from '@/config';
import { Analytics } from '@/components/analytics';
import { CustomerService } from '@/components/customer-service';
import { Toaster } from '@/components/ui/sonner';

import '../globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(envConfigs.app_url || 'http://localhost:3000'),
  title: {
    default: envConfigs.app_name,
    template: `%s | ${envConfigs.app_name}`,
  },
  description: envConfigs.app_description,
  keywords: [
    'Codex skins',
    'free Codex skins',
    'Codex themes',
    'Codex pets',
    'free Codex pets',
    'Codex desktop pet',
    'Codex Dream Skin',
    'Codex background',
    'Codex desktop customization',
    'Codex 皮肤',
    'Codex 主题',
    'Codex 宠物',
  ],
  authors: [{ name: 'TheCodexSkin', url: 'https://thecodexskin.com' }],
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    siteName: envConfigs.app_name,
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider>{children}</NextIntlClientProvider>
          <Toaster position="top-center" richColors />
        </ThemeProvider>
        <Analytics />
        <CustomerService />
      </body>
    </html>
  );
}
