import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { constellationPhotos, motionPhotos } from './memory-motion.js';
import './memory-motion-keyframes.css';
import './gallery-motion.css';
import './constellation-layout.css';

function MotionPhotos({constellation = false}) {
  const photos = constellation ? constellationPhotos : motionPhotos;
  return <div className="gallery-motion-photos" aria-hidden="true">
    {photos.map(({src, style, compact}) => <div key={src}
      className={constellation ? 'gallery-motion-photo constellation-photo' : 'gallery-motion-photo'}
      data-compact={compact || undefined} style={style}>
      <img src={src} alt="" />
    </div>)}
  </div>;
}

export function GalleryLoading() {
  return <div className="gallery-motion gallery-orbit" role="status">
    <MotionPhotos />
    <p>Loading memories…</p>
  </div>;
}

export function GalleryEmpty({onAdd}) {
  function movePhotos(event) {
    if (event.pointerType !== 'mouse') return;
    const stage = event.currentTarget;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--pointer-x', (event.clientX - bounds.left) / bounds.width * 2 - 1);
    stage.style.setProperty('--pointer-y', (event.clientY - bounds.top) / bounds.height * 2 - 1);
  }

  function resetPhotos(event) {
    event.currentTarget.style.removeProperty('--pointer-x');
    event.currentTarget.style.removeProperty('--pointer-y');
  }

  return <section className="gallery-motion gallery-constellation" aria-labelledby="empty-gallery-title"
    onPointerMove={movePhotos} onPointerLeave={resetPhotos}>
    <MotionPhotos constellation />
    <div className="gallery-empty-copy">
      <h2 id="empty-gallery-title"><span>Your little days</span><br /><span>start here</span></h2>
      <p>A place for moments worth remembering.</p>
      <Button onClick={onAdd}><Plus size={18} aria-hidden="true" />Add your first memory</Button>
    </div>
  </section>;
}
