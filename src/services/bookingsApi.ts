import { supabase } from '@/services/supabase';
import type { Booking } from '@/types/tutoring';

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase.from('bookings').select('*');
  if (error) throw error;
  return (data ?? []) as Booking[];
}

export async function createBooking(input: {
  session_id: number;
  student_id: string;
  topic: string;
}): Promise<Booking> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error('Please sign in again.');
  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...input, user_id: userId })
    .select('*')
    .single();
  if (error) {
    if (error.code === '23505') throw new Error('You already booked this session.');
    throw error;
  }
  return data as Booking;
}

export async function cancelBooking(id: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}

export async function checkInBooking(id: number): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Booking;
}
