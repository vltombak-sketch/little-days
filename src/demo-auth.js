const sessionKey = 'little-days-demo-session';
const demoEmail = 'demo@littledays.app';
// Public test credential for the classroom prototype.
const demoPassword = 'LittleDaysDemo26';

export function getSession() {
  try {
    return sessionStorage.getItem(sessionKey) === '1';
  } catch {
    return false;
  }
}

export async function signIn({email, password}) {
  if (email.trim().toLowerCase() !== demoEmail || password !== demoPassword) return false;
  sessionStorage.setItem(sessionKey, '1');
  return true;
}

export async function signOut() {
  sessionStorage.removeItem(sessionKey);
}
