import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tanushaj Beach Resort — Shëngjin, Albania',
  description:
    'A 4-star beach resort on the Adriatic coast of northern Albania. Private beach, outdoor pool, half board dining. Reserve your stay online.',
  openGraph: {
    title: 'Tanushaj Beach Resort',
    description: 'Sun, Sea & Serenity — your perfect escape on the Adriatic coast.',
    url: 'https://tanushaj-beachresort.com',
    siteName: 'Tanushaj Beach Resort',
    images: [
      {
        url: 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DJI_0178-scaled.jpg',
        width: 2560,
        height: 1440,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
