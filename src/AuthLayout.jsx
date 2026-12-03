import React from 'react';
import {Wordmark} from './AppHeader.jsx';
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

export function AuthLayout({titleId, compact = false, children}) {
  return <div className="little-days-app creation-page login-page">
    <div className="login-photos" aria-hidden="true">{ambientPhotos.map((photo, index) =>
      <div className={`login-photo login-photo-${index + 1}`} key={index}><img src={photo} alt="" decoding="async"/></div>
    )}</div>
    <div className="login-viewport-brand"><Wordmark/></div>
    <main><section className={`login-panel${compact ? ' login-panel--compact' : ''}`} aria-labelledby={titleId}>
      {children}
    </section></main>
  </div>;
}
