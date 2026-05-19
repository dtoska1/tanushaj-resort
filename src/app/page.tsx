import HomeContent from '@/components/HomeContent';
import { createAdminClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('seasonal_rules')
    .select('price_per_person')
    .order('price_per_person', { ascending: true })
    .limit(1)
    .single();

  const minPricePerPerson = data?.price_per_person ?? undefined;

  return <HomeContent minPricePerPerson={minPricePerPerson} />;
}
