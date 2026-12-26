// The slideshow, essay toggle and sound player shared by every exhibition page.
// Each page lists its own images, captions and recordings in the "show" block at the bottom of its index.html.
(() => {
  const { slides, sounds = {} } = JSON.parse(document.getElementById('show').textContent);
  const $ = (name) => document.querySelector('[data-' + name + ']');
  const LAST = slides.length + 1; // 0 is the opening screen, LAST is the artist page
  const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  // *asterisks* in a caption become italics
  const italics = (line) => {
    const span = document.createElement('span');
    span.style.display = 'block';
    line.split('*').forEach((part, i) => {
      if (i % 2) span.appendChild(document.createElement('em')).textContent = part;
      else span.append(part);
    });
    return span;
  };
  const small = (src) => src.replace(/\.jpg$/, '-1400.jpg');
  const picture = (img, slide) => {
    img.sizes = '100vw';
    img.srcset = small(slide.src) + ' 1400w, ' + slide.src + ' 2400w';
    img.src = slide.src;
  };

  let at = 0, text = false, held = false;
  const tapes = {};
  const key = () => (!text && slides[at - 1] && slides[at - 1].sound) || null;

  // A page address ending in #12 opens image 12, #text the essay and #artists the artist page.
  const read = () => {
    const h = location.hash.slice(1);
    text = h === 'text';
    at = h === 'artists' ? LAST : Math.max(0, Math.min(LAST, parseInt(h, 10) || 0));
  };
  const write = () => {
    const h = text ? 'text' : at === LAST ? 'artists' : at || '';
    history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : ''));
  };

  const tape = (k) => {
    if (!tapes[k]) {
      const a = tapes[k] = new Audio();
      a.preload = 'metadata';
      a.src = sounds[k].src;
      for (const e of ['play', 'pause', 'ended', 'timeupdate', 'seeked']) a.addEventListener(e, drawPlayer);
    }
    return tapes[k];
  };
  const play = (a) => { const p = a.play(); if (p) p.catch(drawPlayer); };

  function drawPlayer() {
    const k = key(), s = sounds[k];
    $('player').hidden = !s;
    document.querySelector('.bar').classList.toggle('has-player', !!s);
    if (!s) return;
    const a = tape(k), on = !a.paused && !a.ended, t = a.currentTime;
    $('player').setAttribute('aria-label', s.name);
    $('sound-name').textContent = s.name;
    $('icon-pause').style.display = on ? 'block' : 'none';
    $('icon-play').style.display = on ? 'none' : 'block';
    $('play').setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + s.name.toLowerCase());
    $('fill').setAttribute('width', Math.min(100, 100 * t / s.seconds).toFixed(2) + '%');
    $('scrub').max = s.seconds;
    $('scrub').value = Math.floor(t);
    $('scrub').setAttribute('aria-valuetext', clock(t) + ' of ' + clock(s.seconds));
    $('clock').textContent = clock(t) + ' / ' + clock(s.seconds);
  }

  function draw() {
    const slide = slides[at - 1], view = text ? 'text' : at === 0 ? 'opening' : at === LAST ? 'artists' : 'slide';
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== view; });
    const img = $('image');
    if (view === 'slide' && img.dataset.at !== String(at)) {
      img.dataset.at = at;
      img.removeAttribute('srcset');
      img.removeAttribute('src');
      picture(img, slide);
      img.alt = slide.alt;
      $('caption').replaceChildren(...slide.caption.map(italics));
    }
    $('caption').hidden = view !== 'slide';
    $('title').hidden = view === 'slide';
    $('text').textContent = text ? 'CLOSE' : 'TEXT';
    $('place').textContent = at === 0 ? 'Start' : at === LAST ? 'Artists' : at + ' / ' + slides.length;
    $('back').disabled = text || at === 0;
    $('forward').disabled = text || at === LAST;
    drawPlayer();
    // fetch the neighbouring images, and the start of the next recording, early
    for (const i of [at, at - 2]) if (slides[i]) picture(new Image(), slides[i]);
    if (slides[at] && slides[at].sound) tape(slides[at].sound);
  }

  // Sound starts when its image is shown, carries on across neighbouring images that share it, pauses when the
  // visitor moves on and picks up where it left off. If the visitor pauses it, it stays paused until they press play.
  // Browsers only allow sound after a click, tap or key press, so it is started here and never on page load.
  function show(nextAt, nextText) {
    const before = key();
    at = nextAt; text = nextText;
    const k = key();
    for (const other in tapes) if (other !== k) tapes[other].pause();
    if (k && k !== before && !held) play(tape(k));
    draw();
    write();
  }
  const go = (step) => show(text ? at : Math.max(0, Math.min(LAST, at + step)), false);

  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
  $('text').addEventListener('click', () => show(at, !text));
  $('play').addEventListener('click', () => {
    const a = tape(key());
    held = !a.paused;
    if (held) a.pause(); else play(a);
  });
  $('scrub').addEventListener('input', (e) => { tape(key()).currentTime = Number(e.target.value); drawPlayer(); });
  document.addEventListener('keydown', (e) => {
    if (e.target.type === 'range' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'Escape' && text) show(at, false);
  });
  let from = null;
  const stage = document.querySelector('main');
  stage.addEventListener('touchstart', (e) => { from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (!from) return;
    const x = e.changedTouches[0].clientX - from[0], y = e.changedTouches[0].clientY - from[1];
    from = null;
    if (!text && Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) go(x < 0 ? 1 : -1);
  });
  window.addEventListener('hashchange', () => { for (const k in tapes) tapes[k].pause(); read(); draw(); });
  window.addEventListener('pagehide', () => { for (const k in tapes) tapes[k].pause(); });
  read();
  draw();
})();
