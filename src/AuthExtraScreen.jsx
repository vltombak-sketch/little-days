import React, {useEffect, useRef, useState} from 'react';
import {Alert} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Wordmark} from './AppHeader.jsx';

export function AuthExtraScreen({page, onBack, onSignUp, onForgot, onNewPassword}) {
  const heading = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  useEffect(() => { heading.current?.focus(); }, [page]);
  const titles = {
    signup: 'Sign up', check: 'Check your email', forgot: 'Forgot password?',
    reset: 'New password', invalid: 'Link expired', done: 'Password updated',
  };

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    if (page === 'signup' || page === 'forgot') {
      const emailField = event.currentTarget.elements.email;
      if (!email.trim() || !emailField.validity.valid) {
        setError('Enter a valid email address.'); emailField.focus(); return;
      }
    }
    if (page === 'signup' || page === 'reset') {
      if (password.length < 6) { setError('Use at least 6 characters for your password.'); return; }
      if (password !== confirm) { setError('Passwords do not match.'); return; }
    }
    setPending(true);
    try {
      if (page === 'signup') await onSignUp({email, password});
      if (page === 'forgot') { await onForgot(email); setComplete(true); }
      if (page === 'reset') await onNewPassword(password);
    } catch (cause) {
      if (page === 'signup') setError(cause?.status === 429
        ? 'Too many attempts. Wait a moment and try again.'
        : cause?.code === 'weak_password'
          ? 'Choose a stronger password and try again.'
        : 'Could not create your account. Check your details and try again.');
      if (page === 'forgot') setError(cause?.status === 429
        ? 'Too many requests. Wait a moment and try again.'
        : 'Could not send the email. Check your connection and try again.');
      if (page === 'reset') setError(cause?.code === 'same_password'
        ? 'Choose a password you have not used before.'
        : 'Could not update your password. The link may have expired; request a new one.');
    } finally { setPending(false); }
  }

  return <div className="little-days-app creation-page login-page">
    <main><section className="login-panel" aria-labelledby="auth-title">
      <p className="login-brand"><Wordmark/></p>
      <h1 id="auth-title" ref={heading} tabIndex="-1">{titles[page]}</h1>
      {page === 'check' && <p className="intro">If confirmation is required, follow the link in your email. Then return to log in.</p>}
      {page === 'invalid' && <p className="intro">This password reset link is invalid or has expired. Request a new one.</p>}
      {page === 'done' && <Alert as="p" variant="success">Your password was updated. Log in with your new password.</Alert>}
      {page === 'forgot' && complete
        ? <Alert as="p" variant="success">If an account uses that email, a reset link is on its way. Check your inbox.</Alert>
        : (page === 'signup' || page === 'forgot' || page === 'reset') &&
          <form onSubmit={submit} noValidate>
            {(page === 'signup' || page === 'forgot') && <div className="field">
              <Label htmlFor="auth-email">Email</Label>
              <Input id="auth-email" name="email" type="email" autoComplete="email" autoCapitalize="none"
                value={email} onChange={event => {setEmail(event.target.value);setError('');}} required/>
            </div>}
            {(page === 'signup' || page === 'reset') && <>
              <div className="field"><Label htmlFor="auth-password">{page === 'reset' ? 'New password' : 'Password'}</Label>
                <Input id="auth-password" type="password" autoComplete="new-password" minLength={6}
                  value={password} onChange={event => {setPassword(event.target.value);setError('');}} required/></div>
              <div className="field"><Label htmlFor="auth-confirm">Confirm password</Label>
                <Input id="auth-confirm" type="password" autoComplete="new-password" minLength={6}
                  value={confirm} onChange={event => {setConfirm(event.target.value);setError('');}} required/></div>
            </>}
            {error && <Alert as="p" variant="destructive" role="alert">{error}</Alert>}
            <Button type="submit" disabled={pending}>{pending ? 'Please wait…' : page === 'signup'
              ? 'Sign up' : page === 'forgot' ? 'Send reset link' : 'Save password'}</Button>
          </form>}
      <div className="auth-links">
        {page === 'invalid' && <button type="button" onClick={() => onBack('forgot')}>Request a new link</button>}
        <button type="button" onClick={() => onBack('login')}>Back to log in</button>
      </div>
    </section></main>
  </div>;
}
