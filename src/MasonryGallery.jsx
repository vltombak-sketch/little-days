import React, { useLayoutEffect, useRef } from 'react';
import { placeCards } from './masonry.js';

export function MasonryGallery({children}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const grid = ref.current;
    const cards = Array.from(grid.children);
    let frame = 0, disposed = false;
    function layout() {
      frame = 0;
      if (disposed || !grid.clientWidth) return;
      const css = getComputedStyle(grid);
      const columns = css.gridTemplateColumns.split(' ').length;
      const gap = parseFloat(css.columnGap) || 0;
      const width = grid.clientWidth;
      // Widths are identical in fallback Grid and Masonry. Images remain in normal flow inside each card.
      const cardWidth = (width - gap * (columns - 1)) / columns;
      cards.forEach(card => {const value = `${cardWidth}px`; if (card.style.width !== value) card.style.width = value;});
      const result = placeCards(cards.map(card => card.getBoundingClientRect().height), columns, width, gap);
      cards.forEach((card, i) => {
        card.style.position = 'absolute';
        card.style.left = `${result.positions[i].left}px`;
        card.style.top = `${result.positions[i].top}px`;
      });
      grid.style.height = `${result.height}px`;
      grid.dataset.masonry = 'ready';
      // Repeat after late image/font sizes settle; focus is never moved by layout.
      grid.dispatchEvent(new Event('masonrylayout', {bubbles:true}));
    }
    function schedule() {if (!frame && !disposed) frame = requestAnimationFrame(layout);}
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(schedule);
    observer.observe(grid);
    cards.forEach(card => observer.observe(card));
    grid.addEventListener('load',schedule,true);
    grid.addEventListener('error',schedule,true);
    document.fonts?.ready.then(schedule);
    layout();
    return () => {
      disposed = true; cancelAnimationFrame(frame);observer.disconnect();
      grid.removeEventListener('load',schedule,true);grid.removeEventListener('error',schedule,true);
      cards.forEach(card => {card.style.position='';card.style.left='';card.style.top='';card.style.width='';});
      grid.style.height='';delete grid.dataset.masonry;
    };
  }, [children]);
  return <div className="memory-grid" ref={ref}>{children}</div>;
}
