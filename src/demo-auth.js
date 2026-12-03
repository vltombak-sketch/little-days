import { supabase } from './lib/supabase.js';

export async function signIn({email, password}) {
  if (!supabase) return {error: 'Supabase is not configured. Add the project URL and publishable key to .env.local.'};
  const {data, error} = await supabase.auth.signInWithPassword({email: email.trim(), password});
  if (!error) return {error: null, userId: data.user.id};
  if (error.code === 'invalid_credentials') return {error: 'Incorrect email or password.'};
  if (error.code === 'email_not_confirmed') return {error: 'Confirm your email before logging in.'};
  if (error.status === 429) return {error: 'Too many attempts. Wait a moment and try again.'};
  return {error: 'Could not log in. Check your connection and try again.'};
}

export async function signOut() {
  if (!supabase) return;
  const {error} = await supabase.auth.signOut({scope: 'local'});
  if (error) throw error;
}
