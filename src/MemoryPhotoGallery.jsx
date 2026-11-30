import React, {useRef, useState} from 'react';
import {Button} from '@/components/ui/button';
import {ChevronLeft, ChevronRight} from 'lucide-react';

export function MemoryPhotoGallery({photos}) {
  const [selectedId, setSelectedId] = useState(photos[0].id);
  const [failed, setFailed] = useState([]);
  const current = Math.max(0, photos.findIndex(photo => photo.id === selectedId));
  const photo = photos[current];
  const touch = useRef(null);
  function markFailed(id) {
    setFailed(previous => previous.includes(id) ? previous : [...previous, id]);
  }

  return <div className="detail-gallery"><div className={photos.length > 1 ? 'detail-gallery-layout detail-gallery-multiple' : 'detail-gallery-layout'}>
    <div className="detail-photo-stage" aria-live="polite" onTouchStart={event=>{touch.current={x:event.touches[0].clientX,y:event.touches[0].clientY};}} onTouchEnd={event=>{if(!touch.current)return;const dx=event.changedTouches[0].clientX-touch.current.x,dy=event.changedTouches[0].clientY-touch.current.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){const next=current+(dx<0?1:-1);if(photos[next])setSelectedId(photos[next].id);}touch.current=null;}}>
      {failed.includes(photo.id)
        ? <p className="detail-photo-error">Photo {current + 1} could not be displayed.</p>
        : <img key={photo.id} src={photo.url} alt={`Photo ${current + 1} of ${photos.length}`} onError={() => markFailed(photo.id)}/>}
      {photos.length>1&&<div className="detail-photo-arrows">{current>0&&<Button variant="ghost" className="glass-icon-button detail-arrow previous" aria-label="Previous photo" onClick={()=>setSelectedId(photos[current-1].id)}><ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true"/></Button>}{current<photos.length-1&&<Button variant="ghost" className="glass-icon-button detail-arrow next" aria-label="Next photo" onClick={()=>setSelectedId(photos[current+1].id)}><ChevronRight size={20} strokeWidth={1.75} aria-hidden="true"/></Button>}</div>}
    </div>
    {photos.length > 1 && <>
      <div className="detail-dots" role="group" aria-label="Photo indicators">
        {photos.map((item, index) => <Button key={item.id} variant="ghost" className="detail-dot"
          aria-label={`Go to photo ${index + 1} of ${photos.length}`} aria-pressed={current === index}
          onClick={() => setSelectedId(item.id)}><span aria-hidden="true"/></Button>)}
      </div>
      <div className="detail-thumbnails" role="group" aria-label="Photo thumbnails">
        {photos.map((item, index) => <Button key={item.id} variant="ghost" className="detail-thumbnail"
          aria-label={`Show photo ${index + 1} of ${photos.length}`} aria-pressed={current === index}
          onClick={() => setSelectedId(item.id)}>
          {failed.includes(item.id) ? index + 1 : <img src={item.url} alt="" onError={() => markFailed(item.id)}/>}
        </Button>)}
      </div>
    </>}
  </div></div>;
}
