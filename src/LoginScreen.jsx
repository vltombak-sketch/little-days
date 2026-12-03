import React, {useEffect, useRef, useState} from 'react';
import {Alert} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Wordmark} from './AppHeader.jsx';
import {Eye, EyeOff} from 'lucide-react';
import coastJump from '../materials/login-photos/coast-jump.jpg';
import cliffRest from '../materials/login-photos/cliff-rest.jpg';
import coastalWalk from '../materials/login-photos/coastal-walk.jpg';
import sailing from '../materials/login-photos/sailing.jpg';
import harborBoats from '../materials/login-photos/harbor-boats.jpg';
import meadowRun from '../materials/login-photos/meadow-run.jpg';
import grassTouch from '../materials/login-photos/grass-touch.jpg';
import windowDance from '../materials/login-photos/window-dance.webp';
import kitchenDance from '../materials/login-photos/kitchen-dance.webp';
import cafeAfternoon from '../materials/login-photos/cafe-afternoon.jpg';
import './login.css';

const ambientPhotos = [coastJump, cliffRest, coastalWalk, sailing, harborBoats, meadowRun, grassTouch, windowDance, kitchenDance, cafeAfternoon];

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

  return <div className="little-days-app creation-page login-page">
    <div className="login-photos" aria-hidden="true">{ambientPhotos.map((photo, index) =>
      <div className={`login-photo login-photo-${index + 1}`} key={index}><img src={photo} alt="" decoding="async"/></div>
    )}</div>
    <div className="login-viewport-brand"><Wordmark/></div>
    <main>
      <section className="login-panel" aria-labelledby="login-title">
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
      </section>
    </main>
  </div>;
}
