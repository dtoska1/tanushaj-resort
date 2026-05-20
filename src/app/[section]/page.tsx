import { notFound } from 'next/navigation';
import Script from 'next/script';
import HomeContent from '@/components/HomeContent';
import { createAdminClient } from '@/lib/supabase/server';
import { faqItems } from '@/lib/faq-data';

const SECTION_MAP: Record<string, string> = {
  rooms: 'rooms',
  facilities: 'amenities',
  offers: 'offers',
  about: 'about',
  contact: 'contact',
  faq: 'faq',
};

const faqSchema = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

interface Props {
  params: Promise<{ section: string }>;
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  const sectionId = SECTION_MAP[section];
  if (!sectionId) notFound();

  const supabase = createAdminClient();
  const { data } = await supabase
    .from('seasonal_rules')
    .select('price_per_person')
    .order('price_per_person', { ascending: true })
    .limit(1)
    .single();

  const minPricePerPerson = data?.price_per_person ?? undefined;

  return (
    <>
      <Script id="faq-schema" type="application/ld+json" strategy="beforeInteractive">
        {faqSchema}
      </Script>
      <HomeContent minPricePerPerson={minPricePerPerson} initialSection={sectionId} />
    </>
  );
}
