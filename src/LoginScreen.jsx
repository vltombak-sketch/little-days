import React, {useEffect, useRef, useState} from 'react';
import {Alert} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {AuthLayout} from './AuthLayout.jsx';
import {Eye, EyeOff} from 'lucide-react';

export function LoginScreen({onLogin, onSignUp, onForgot}) {
  const heading = useRef(null);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  return <AuthLayout titleId="login-title">
        <h1 id="login-title" ref={heading} tabIndex="-1">Log in</h1>
        <form onSubmit={submit} noValidate autoComplete="off">
          <div className="field">
            <Label className="sr-only" htmlFor="login-email">Email</Label>
            <Input id="login-email" ref={emailInput} type="email" autoCapitalize="none" spellCheck={false} required
              placeholder="Email"
              onChange={() => clearError('email')} aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}/>
            {errors.email && <p id="login-email-error" className="field-error" role="alert">{errors.email}</p>}
          </div>
          <div className="field">
            <Label className="sr-only" htmlFor="login-password">Password</Label>
            <div className="login-password-wrap"><Input id="login-password" ref={passwordInput} type={showPassword ? 'text' : 'password'} autoComplete="off" required
              placeholder="Password"
              onChange={() => clearError('password')} aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}/>
              <button className="login-password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>
                {showPassword ? <Eye size={20} strokeWidth={1.75} aria-hidden="true"/> : <EyeOff size={20} strokeWidth={1.75} aria-hidden="true"/>}
              </button></div>
            {errors.password && <p id="login-password-error" className="field-error" role="alert">{errors.password}</p>}
          </div>
          {errors.form && <Alert as="p" variant="destructive">{errors.form}</Alert>}
          <Button type="submit" disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</Button>
        </form>
        <div className="auth-links">
          <button type="button" onClick={onForgot}>Forgot password?</button>
          <button type="button" onClick={onSignUp}>Sign up</button>
        </div>
  </AuthLayout>;
}
