import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('day')
    .order('start_time');
  if (error) throw error;
  return (data ?? []) as TutorSession[];
}
