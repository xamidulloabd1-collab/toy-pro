import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans, Manrope, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import { Providers } from './providers';

const serif = Cormorant_Garamond({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-serif',
});
const sans = DM_Sans({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
});
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });
const mono = IBM_Plex_Mono({
  subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono',
});

export const metadata: Metadata = {
  title: {
    default: "To‘yPro — Har bir unutilmas kun",
    template: "%s · To‘yPro",
  },
  description: "Har bir unutilmas kun — mukammal reja bilan. To‘y, nikoh, yubiley va tadbirlarni rejalashtirish platformasi.",
  applicationName: "To‘yPro",
  keywords: ["to‘y", "wedding", "nikoh", "event", "rejalashtirish", "Uzbekistan", "To‘yPro"],
  authors: [{ name: "To‘yPro" }],
  creator: "To‘yPro",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "To‘yPro — Har bir unutilmas kun",
    description: "Har bir unutilmas kun — mukammal reja bilan.",
    type: "website",
    locale: "uz_UZ",
    siteName: "To‘yPro",
  },
  twitter: {
    card: "summary_large_image",
    title: "To‘yPro — Har bir unutilmas kun",
    description: "Har bir unutilmas kun — mukammal reja bilan.",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#352D29",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${serif.variable} ${sans.variable} ${manrope.variable} ${mono.variable}`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#352D29" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="To‘yPro" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
