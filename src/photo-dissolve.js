const dissolveDuration = 840;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function createParticles(width, height) {
  const size = Math.max(5, Math.ceil(Math.sqrt(width * height / 420)));
  const particles = [];
  for (let y = 0; y < height; y += size) {
    for (let x = 0; x < width; x += size) {
      particles.push({
        x, y, width: Math.min(size, width - x), height: Math.min(size, height - y),
        delay: (1 - (x + size / 2) / width) * 420 + Math.random() * 26,
        dx: (Math.random() - .5) * 23,
        dy: (Math.random() - .5) * 29,
      });
    }
  }
  return particles;
}

function startParticles(card, cover, image, finish) {
  const {width, height} = cover.getBoundingClientRect();
  if (!image?.complete || !image.naturalWidth || !width || !height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.className = 'photo-dissolve';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const context = canvas.getContext('2d');
  const source = document.createElement('canvas');
  source.width = canvas.width;
  source.height = canvas.height;
  const snapshot = source.getContext('2d');
  if (!context || !snapshot) return;

  const cropScale = Math.max(source.width / image.naturalWidth, source.height / image.naturalHeight);
  const imageWidth = image.naturalWidth * cropScale;
  const imageHeight = image.naturalHeight * cropScale;
  snapshot.drawImage(image, (source.width - imageWidth) / 2, (source.height - imageHeight) / 2, imageWidth, imageHeight);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.drawImage(source, 0, 0, width, height);
  const tiles = createParticles(width, height);
  const start = performance.now();
  let frame;
  let timeout;

  function cleanup() {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    canvas.remove();
    delete card.dataset.dissolving;
  }

  function complete() {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    finish();
  }

  function draw(now) {
    const elapsed = now - start;
    context.clearRect(0, 0, width, height);
    if (elapsed >= dissolveDuration) {
      complete();
      return;
    }

    for (const tile of tiles) {
      const progress = Math.max(0, (elapsed - tile.delay) / 390);
      if (progress >= 1) continue;
      const eased = 1 - (1 - progress) ** 2.4;
      const scale = 1 - eased * .82;
      const w = tile.width * scale;
      const h = tile.height * scale;
      context.globalAlpha = 1 - progress ** 1.25;
      context.drawImage(source, tile.x * ratio, tile.y * ratio, tile.width * ratio, tile.height * ratio,
        tile.x + (tile.width - w) / 2 + tile.dx * eased,
        tile.y + (tile.height - h) / 2 + tile.dy * eased, w, h);
    }
    frame = requestAnimationFrame(draw);
  }

  cover.append(canvas);
  card.dataset.dissolving = 'true';
  frame = requestAnimationFrame(draw);
  // A background tab can stop animation frames while the deletion is already complete.
  timeout = setTimeout(complete, dissolveDuration + 60);
  return cleanup;
}

function fadeCard(card, finish) {
  const fade = card.animate?.([{opacity: 1}, {opacity: 0}], {duration: 160, easing: 'ease-out', fill: 'forwards'});
  if (fade) fade.onfinish = finish;
  else finish();
  return () => fade?.cancel();
}

export function dissolvePhoto(card, finish) {
  if (reducedMotion()) return fadeCard(card, finish);
  const cover = card.querySelector('.memory-cover');
  const image = cover?.querySelector('img');
  function play() {
    try {
      const stop = !reducedMotion() && cover && startParticles(card, cover, image, finish);
      if (stop) return stop;
    } catch {
      // An unavailable photo or canvas still gets a short exit.
    }
    return fadeCard(card, finish);
  }

  if (!image?.decode || image.complete) return play();
  // Returning from the detail screen can mount a fresh cover with the same local blob.
  let cancelled = false;
  let stop;
  const start = () => { if (!cancelled) stop = play(); };
  image.decode().then(start, start);
  return () => {
    cancelled = true;
    stop?.();
  };
}

export function captureGalleryPositions(gallery) {
  return new Map(Array.from(gallery?.querySelectorAll('.memory-card') ?? [], card =>
    [card.id, card.getBoundingClientRect()]));
}

export function animateGalleryReflow(gallery, positions) {
  if (!gallery?.animate || !positions || reducedMotion()) return;
  for (const card of gallery.querySelectorAll('.memory-card')) {
    const previous = positions.get(card.id);
    if (!previous) continue;
    card.getAnimations().filter(animation => animation.id === 'memory-reflow').forEach(animation => animation.cancel());
    const current = card.getBoundingClientRect();
    const x = previous.left - current.left;
    const y = previous.top - current.top;
    if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
    const animation = card.animate([{transform: `translate(${x}px, ${y}px)`}, {transform: 'translate(0, 0)'}],
      {duration: 320, easing: 'cubic-bezier(.2, .7, .25, 1)'});
    animation.id = 'memory-reflow';
  }
}
