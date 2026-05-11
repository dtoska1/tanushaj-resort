import { createServerClient } from './supabase/server';

/**
 * Get the minimum nights required for a given check-in date.
 * Checks against seasonal_rules in the database.
 * Falls back to 2 nights if no rule matches.
 */
export async function getMinNights(checkInDate: string): Promise<number> {
  const supabase = await createServerClient();

  const { data: rules } = await supabase
    .from('seasonal_rules')
    .select('min_nights, start_date, end_date')
    .lte('start_date', checkInDate)
    .gte('end_date', checkInDate)
    .limit(1)
    .single();

  if (rules) return rules.min_nights;

  // Fallback: use month-based logic
  const month = new Date(checkInDate).getMonth() + 1;
  if (month === 7 || month === 8) return 3; // July-August
  if (month >= 5 && month <= 9) return 2;   // May-June, September
  return 1;
}

/**
 * Validate that a booking meets minimum night requirements.
 */
export async function validateMinNights(
  checkIn: string,
  checkOut: string
): Promise<{ valid: boolean; minNights: number; actualNights: number }> {
  const minNights = await getMinNights(checkIn);
  const actualNights = Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000
  );

  return {
    valid: actualNights >= minNights,
    minNights,
    actualNights,
  };
}
