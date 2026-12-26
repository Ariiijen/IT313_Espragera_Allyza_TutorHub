import { supabase } from '@/services/supabase';

function friendlyError(message: string): Error {
  if (/invalid login|invalid credentials/i.test(message)) {
    return new Error('Wrong email or password.');
  }
  if (/already registered/i.test(message)) return new Error('An account already exists for this email.');
  return new Error(message || 'Authentication failed.');
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw friendlyError(error.message);
}

export async function signUp(email: string, password: string) {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) throw friendlyError(error.message);
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw friendlyError(error.message);
}
