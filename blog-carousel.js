const track = document.querySelector('.blog-track');
const controls = document.querySelector('.blog-carousel-controls');

if (track && controls && track.children.length > 1) {
  const [previous, next] = controls.querySelectorAll('button');
  const [firstTile, secondTile] = track.children;

  function updateControls() {
    const maxScroll = track.scrollWidth - track.clientWidth;
    controls.hidden = maxScroll <= 1;
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= maxScroll - 1;
  }

  function move(direction) {
    const tileStep = secondTile.offsetLeft - firstTile.offsetLeft;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * tileStep, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
}
