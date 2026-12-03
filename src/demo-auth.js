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

const appUrl = () => `${window.location.origin}${window.location.pathname}`;

export async function signUp({email, password}) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {data, error} = await supabase.auth.signUp({
    email: email.trim(), password,
    options: {emailRedirectTo: appUrl()},
  });
  if (error) throw error;
  return {needsConfirmation: !data.session};
}

export async function sendPasswordReset(email) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {error} = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${appUrl()}?auth=recovery`,
  });
  if (error) throw error;
}

export async function updatePassword(password) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {error} = await supabase.auth.updateUser({password});
  if (error) throw error;
}
