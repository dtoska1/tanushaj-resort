import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import Script from 'next/script';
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

const OG_IMAGE = 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/hero-aerial.jpg';

export const metadata: Metadata = {
  metadataBase: new URL('https://tanushajresort.com'),
  title: 'Tanushaj Beach Resort',
  description:
    'A 4-star beach resort on the Adriatic coast of northern Albania. Private beach, outdoor pool, half board dining. Reserve your stay online.',
  openGraph: {
    title: 'Tanushaj Beach Resort',
    description: 'Sun, Sea & Serenity — your perfect escape on the Adriatic coast of northern Albania.',
    url: 'https://tanushajresort.com',
    siteName: 'Tanushaj Beach Resort',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Aerial view of Tanushaj Beach Resort on the Adriatic coast, Shëngjin Albania',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tanushaj Beach Resort',
    description: 'Sun, Sea & Serenity — your perfect escape on the Adriatic coast of northern Albania.',
    images: [OG_IMAGE],
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  alternates: {
    canonical: 'https://tanushajresort.com',
  },
};

const lodgingSchema = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  name: 'Tanushaj Beach Resort',
  description:
    'A 4-star beach resort on the Adriatic coast of northern Albania. Private beach, outdoor pool, half board dining.',
  url: 'https://tanushajresort.com',
  telephone: '+355697077775',
  email: 'reception@tanushajresort.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Kune KM 1',
    addressLocality: 'Shëngjin',
    postalCode: '4503',
    addressCountry: 'AL',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 41.8038,
    longitude: 19.5935,
  },
  starRating: { '@type': 'Rating', ratingValue: '4' },
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Private Beach', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Outdoor Pool', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Half Board Dining', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Air Conditioning', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Free Parking', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi', value: true },
  ],
  priceRange: '€€',
  image: OG_IMAGE,
  sameAs: [
    'https://www.facebook.com/tanushajbeachresort',
    'https://www.instagram.com/tanushajbeachresort',
  ],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>
        {children}
        <Script id="lodging-schema" type="application/ld+json" strategy="beforeInteractive">
          {lodgingSchema}
        </Script>
      </body>
    </html>
  );
}
