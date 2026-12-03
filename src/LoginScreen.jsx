import React, {useEffect, useRef, useState} from 'react';
import {Alert} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Wordmark} from './AppHeader.jsx';

export function LoginScreen({onLogin, onSignUp, onForgot}) {
  const heading = useRef(null);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);

  useEffect(() => { heading.current?.focus(); }, []);

  function clearError(field) {
    setErrors(previous => ({...previous, [field]:undefined, form:undefined}));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const email = emailInput.current;
    const password = passwordInput.current;
    const emailError = !email.value.trim() ? 'Enter your email.' : email.validity.typeMismatch ? 'Enter a valid email address.' : '';
    const passwordError = !password.value ? 'Enter your password.' : '';
    if (emailError || passwordError) {
      setErrors({email:emailError, password:passwordError});
      (emailError ? email : password).focus();
      return;
    }

    setErrors({});
    setPending(true);
    try {
      const result = await onLogin({email:email.value, password:password.value});
      if (result.error) setErrors({form:result.error});
    } catch {
      setErrors({form:'Could not log in. Check your connection and try again.'});
    } finally {
      password.value = '';
      setPending(false);
    }
  }

  return <div className="little-days-app creation-page login-page">
    <main>
      <section className="login-panel" aria-labelledby="login-title">
        <p className="login-brand"><Wordmark/></p>
        <h1 id="login-title" ref={heading} tabIndex="-1">Log in</h1>
        <form onSubmit={submit} noValidate autoComplete="off">
          <div className="field">
            <Label htmlFor="login-email">Email</Label>
            <Input id="login-email" ref={emailInput} type="email" autoCapitalize="none" spellCheck={false} required
              onChange={() => clearError('email')} aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}/>
            {errors.email && <p id="login-email-error" className="field-error" role="alert">{errors.email}</p>}
          </div>
          <div className="field">
            <Label htmlFor="login-password">Password</Label>
            <Input id="login-password" ref={passwordInput} type="password" autoComplete="off" required
              onChange={() => clearError('password')} aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}/>
            {errors.password && <p id="login-password-error" className="field-error" role="alert">{errors.password}</p>}
          </div>
          {errors.form && <Alert as="p" variant="destructive">{errors.form}</Alert>}
          <Button type="submit" disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</Button>
        </form>
        <div className="auth-links">
          <button type="button" onClick={onForgot}>Forgot password?</button>
          <button type="button" onClick={onSignUp}>Sign up</button>
        </div>
      </section>
    </main>
  </div>;
}
