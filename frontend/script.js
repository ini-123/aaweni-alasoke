// ========= AWENI ALASOKE WEBSITE JS =========
// Designed by Ghostwav - Setuntun Remix
// © 2026 Ghostwav

const $ = (selector, root = document) => root.querySelector(selector);

// 1. MOBILE MENU
const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');

function setMenu(open) {
  navLinks.classList.toggle('active', open);
  menuToggle.textContent = open ? '✕' : '☰';
  menuToggle.setAttribute('aria-expanded', String(open));
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () =>
    setMenu(!navLinks.classList.contains('active')),
  );
  navLinks.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
}

// 2. HEADER SHADOW ON SCROLL (only touches the DOM when the state changes)
const header = $('header');
let scrolled = false;
window.addEventListener(
  'scroll',
  () => {
    const isScrolled = window.scrollY > 50;
    if (isScrolled !== scrolled) {
      scrolled = isScrolled;
      header.classList.toggle('scrolled', isScrolled);
    }
  },
  { passive: true },
);

// 3. CONTACT FORM → WHATSAPP
const contactForm = $('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = (id) => $(`#${id}`).value.trim();
    const name = value('name');
    const phone = value('phone');
    const message = value('message');
    const address = value('address');
    if (!(name && phone && message && address)) return;

    const text = `Hello Aweni Alasoke, my name is ${name}. Phone: ${phone}. Message: ${message}. Address: ${address}`;
    window.open(
      `https://wa.me/2347016006510?text=${encodeURIComponent(text)}`,
      '_blank',
    );
    contactForm.reset();
  });
}

// 4. SCROLL REVEAL FOR CARDS & TESTIMONIALS (stops watching once shown)
const revealEls = document.querySelectorAll('.card, .testimonial');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  });
  revealEls.forEach((el) => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

// 5. LIGHTBOX (with prev/next for gallery AND collections)
const lightbox = (() => {
  const box = $('#lightbox');
  const img = $('#lightboxImg');
  const closeBtn = $('#lightboxClose');
  const prevBtn = $('#lightboxPrev');
  const nextBtn = $('#lightboxNext');
  const counter = $('#lightboxCounter');
  const TRIGGER = '#gallery .gallery-item img, #collections .card-img img';

  let list = [];
  let index = 0;
  let lastFocused = null;
  let swipeStartX = null;
  let ignoreClick = false;

  if (!box || !img || !closeBtn || !prevBtn || !nextBtn || !counter) {
    return { open() {} };
  }

  // Bigger version for the enlarged view: use data-full if set (backend),
  // otherwise ask Unsplash for a wider copy of the same photo.
  const fullSrc = (el) =>
    el.dataset.full || el.src.replace(/([?&]w=)\d+/, (m, p) => p + '1400');

  // Only the pictures from the section that was clicked (clones skipped)
  const groupFor = (el) =>
    Array.from(
      document.querySelectorAll(
        el.closest('#collections')
          ? '#collections .card-img img'
          : '#gallery .gallery-item:not(.clone) img',
      ),
    );

  function show(i) {
    index = (i + list.length) % list.length;
    const el = list[index];
    img.src = fullSrc(el);
    img.alt = el.alt || 'Enlarged image';
    counter.textContent = `${index + 1} / ${list.length}`;
  }

  function open(el) {
    if (!el || !el.src) return;
    list = groupFor(el);
    const i = list.findIndex((x) => x === el || x.src === el.src);
    if (i < 0) return;
    lastFocused = el;
    show(i);
    const many = list.length > 1;
    prevBtn.hidden = nextBtn.hidden = counter.hidden = !many;
    box.classList.add('active');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function close() {
    box.classList.remove('active');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  const isOpen = () => box.classList.contains('active');

  // Open: click (or Enter on a focused picture)
  document.addEventListener('click', (e) => {
    const target = e.target.closest(TRIGGER);
    if (target) open(target);
  });
  document.addEventListener('keydown', (e) => {
    if (isOpen()) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'ArrowLeft') show(index - 1);
    } else if (e.key === 'Enter' && e.target.matches(TRIGGER)) {
      open(e.target);
    }
  });

  // Navigate / close
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  closeBtn.addEventListener('click', close);
  box.addEventListener('click', (e) => {
    if (ignoreClick) return;
    if (e.target === box) close();
  });

  // Swipe left/right inside the lightbox
  box.addEventListener('pointerdown', (e) => {
    swipeStartX = e.target.closest('button') ? null : e.clientX;
  });
  box.addEventListener('pointerup', (e) => {
    if (swipeStartX === null) return;
    const dx = e.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(dx) > 50 && list.length > 1) {
      show(index + (dx < 0 ? 1 : -1));
      ignoreClick = true; // stop the swipe from also closing the overlay
      setTimeout(() => (ignoreClick = false), 0);
    }
  });

  return { open };
})();

// 6. SHARED SWIPE/DRAG HELPER FOR CAROUSELS
// Pointer capture only starts after a real drag, so taps and link clicks still work.
function enableDrag(viewport, { move, end, cancel }) {
  let down = false;
  let startX = 0;
  let dx = 0;
  let captured = false;
  let target = null;

  viewport.addEventListener('pointerdown', (e) => {
    down = true;
    captured = false;
    startX = e.clientX;
    dx = 0;
    target = e.target;
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!down) return;
    dx = e.clientX - startX;
    if (!captured && Math.abs(dx) > 10) {
      captured = true;
      viewport.setPointerCapture(e.pointerId);
    }
    if (captured) move(dx);
  });

  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    end(dx, captured, target);
  });

  window.addEventListener('pointercancel', () => {
    if (!down) return;
    down = false;
    cancel();
  });

  viewport.addEventListener('dragstart', (e) => e.preventDefault());
}

// 7. GALLERY CAROUSEL (infinite loop, autoplay, dots)
function createGalleryCarousel() {
  const track = $('#gallery .carousel-track');
  const viewport = $('#gallery .carousel-viewport');
  const prevBtn = $('#galleryPrev');
  const nextBtn = $('#galleryNext');
  const dots = $('#galleryIndicators');
  if (!track || !viewport || !prevBtn || !nextBtn || !dots) {
    return { init() {} };
  }

  const GAP = 15;
  const DELAY = 4200;
  const ANIM = 'transform 0.55s ease';
  let visible = 4;
  let lead = 0; // number of clones at each end
  let slideW = 0;
  let current = 0;
  let timer = null;
  let hovered = false;
  let resizeTimer = null;

  const originals = () =>
    Array.from(track.querySelectorAll('.gallery-item:not(.clone)'));

  const perView = () => {
    const w = window.innerWidth;
    return w >= 1200 ? 4 : w >= 768 ? 3 : w >= 576 ? 2 : 1;
  };

  function buildClones(items) {
    track.querySelectorAll('.clone').forEach((c) => c.remove());
    lead = Math.min(visible, items.length);
    const clone = (item) => {
      const c = item.cloneNode(true);
      c.classList.add('clone');
      c.setAttribute('aria-hidden', 'true');
      const img = c.querySelector('img');
      if (img) img.tabIndex = -1;
      return c;
    };
    const head = document.createDocumentFragment();
    const tail = document.createDocumentFragment();
    items.slice(-lead).forEach((i) => head.appendChild(clone(i)));
    items.slice(0, lead).forEach((i) => tail.appendChild(clone(i)));
    track.prepend(head);
    track.append(tail);
  }

  function setWidths() {
    const w = Math.floor(
      (viewport.clientWidth - (visible - 1) * GAP) / visible,
    );
    slideW = w + GAP;
    track.querySelectorAll('.gallery-item').forEach((s) => {
      s.style.flex = `0 0 ${w}px`;
    });
  }

  function position(animate) {
    track.style.transition = animate ? ANIM : 'none';
    track.style.transform = `translateX(${-(lead + current) * slideW}px)`;
  }

  function buildDots(count) {
    dots.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-indicator';
      dot.setAttribute('aria-label', `Show slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dots.appendChild(dot);
    }
  }

  function updateDots() {
    const n = originals().length;
    const active = ((current % n) + n) % n;
    Array.from(dots.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === active);
      dot.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
  }

  function restart() {
    stop();
    if (hovered || document.hidden) return;
    timer = setTimeout(() => step(1), DELAY);
  }

  function goTo(index) {
    current = index;
    position(true);
    updateDots();
    restart();
  }

  function step(direction) {
    const n = originals().length;
    if (!n) return;
    // If we're sitting on a clone, jump back to the real slide first
    if (current < 0 || current >= n) {
      current = (current + n) % n;
      position(false);
      void track.offsetWidth; // force reflow so the next move animates
    }
    goTo(current + direction);
  }

  function init() {
    const items = originals();
    stop();
    if (!items.length) return;
    visible = perView();
    current = ((current % items.length) + items.length) % items.length;
    buildClones(items);
    setWidths();
    position(false);
    buildDots(items.length);
    updateDots();
    restart();
  }

  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  viewport.addEventListener('mouseenter', () => {
    hovered = true;
    stop();
  });
  viewport.addEventListener('mouseleave', () => {
    hovered = false;
    restart();
  });
  document.addEventListener('visibilitychange', restart);

  // Snap back after sliding onto a clone
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    const n = originals().length;
    if (current < 0 || current >= n) {
      current = (current + n) % n;
      position(false);
    }
  });

  enableDrag(viewport, {
    move(dx) {
      track.style.transition = 'none';
      track.style.transform = `translateX(${-(lead + current) * slideW + dx}px)`;
    },
    end(dx, wasDragged) {
      track.style.transition = ANIM;
      if (!wasDragged) return;
      const threshold = slideW * 0.25;
      if (dx < -threshold) step(1);
      else if (dx > threshold) step(-1);
      else position(true);
    },
    cancel() {
      position(true);
    },
  });

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 120);
  });

  init();
  return { init };
}

// 8. COLLECTION CAROUSEL (finite, buttons + swipe)
function createCollectionCarousel() {
  const track = $('#collections .carousel-track');
  const viewport = $('#collections .carousel-viewport');
  const prevBtn = $('#collectionPrev');
  const nextBtn = $('#collectionNext');
  if (!track || !viewport || !prevBtn || !nextBtn) return { layout() {} };

  const GAP = 15;
  let items = [];
  let visible = 3;
  let current = 0;
  let itemW = 0;
  let resizeTimer = null;

  const perView = () => {
    const w = window.innerWidth;
    return w >= 1200 ? 3 : w >= 768 ? 2 : 1;
  };
  const maxIndex = () => Math.max(0, items.length - visible);

  function update() {
    track.style.transform = `translateX(${-current * (itemW + GAP)}px)`;
    prevBtn.disabled = current <= 0;
    nextBtn.disabled = current >= maxIndex();
  }

  function layout() {
    visible = perView();
    items = Array.from(track.querySelectorAll('.card'));
    itemW = Math.floor((viewport.clientWidth - (visible - 1) * GAP) / visible);
    items.forEach((item) => {
      item.style.flex = `0 0 ${itemW}px`;
    });
    current = Math.min(current, maxIndex());
    update();
  }

  prevBtn.addEventListener('click', () => {
    current = Math.max(0, current - visible);
    update();
  });
  nextBtn.addEventListener('click', () => {
    current = Math.min(maxIndex(), current + visible);
    update();
  });

  enableDrag(viewport, {
    move(dx) {
      track.style.transition = 'none';
      track.style.transform = `translateX(${-current * (itemW + GAP) + dx}px)`;
    },
    end(dx, wasDragged) {
      track.style.transition = '';
      if (!wasDragged) return;
      const threshold = itemW / 4;
      if (dx < -threshold) nextBtn.click();
      else if (dx > threshold) prevBtn.click();
      else update();
    },
    cancel() {
      track.style.transition = '';
      update();
    },
  });

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });

  layout();
  return { layout };
}

const galleryCarousel = createGalleryCarousel();
const collectionCarousel = createCollectionCarousel();

// Call this after the backend adds/removes products or gallery images
window.refreshCarousels = () => {
  collectionCarousel.layout();
  galleryCarousel.init();
};

// 9. CHAT WIDGET - collects a message and opens WhatsApp with it pre-filled
//    (real in-app chat can replace this later)
(() => {
  const fab = $('#chatFab');
  const win = $('#chatWindow');
  const list = $('#chatMessages');
  const form = $('#chatForm');
  const input = $('#chatInput');
  const closeBtn = $('#chatClose');
  const quick = $('#chatQuick');
  if (!fab || !win || !list || !form || !input || !closeBtn) return;

  const WA = 'https://wa.me/2347016006510';

  function addMessage(kind, text) {
    const msg = document.createElement('div');
    msg.className = `msg msg-${kind}`;
    const p = document.createElement('p');
    p.textContent = text; // textContent keeps customer text from running as HTML
    msg.appendChild(p);
    list.appendChild(msg);
    list.scrollTop = list.scrollHeight;
  }

  function setOpen(open) {
    win.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    fab.textContent = open ? '✕' : '💬';
    if (open) input.focus();
  }

  function sendToWhatsApp(text) {
    addMessage('me', text);
    addMessage(
      'note',
      'WhatsApp is opening. Tap Send there to deliver your message.',
    );
    window.open(
      `${WA}?text=${encodeURIComponent(`Hello Aweni Alasoke, ${text}`)}`,
      '_blank',
      'noopener',
    );
  }

  fab.addEventListener('click', () => setOpen(win.hidden));
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    fab.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      !win.hidden &&
      !document.body.classList.contains('lightbox-open')
    ) {
      setOpen(false);
      fab.focus();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendToWhatsApp(text);
  });

  if (quick) {
    quick.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-text]');
      if (btn) sendToWhatsApp(btn.dataset.text);
    });
  }

  addMessage(
    'shop',
    'Hello! 👋 Type your message or pick a quick question. It opens in WhatsApp so we can reply you there.',
  );
})();

// 10. ASO-OKE DESIGNER (UI only - AweniDesigner.getDesign() is for the backend)
const designer = (() => {
  const root = $('#designer');
  if (!root) return {};

  const preview = $('#designPreview');
  const summary = $('#designSummary');
  const send = $('#designSend');
  const yards = $('#designYards');
  const notes = $('#designNotes');
  const colorInputs = {
    c1: $('#colorBase'),
    c2: $('#colorAccent1'),
    c3: $('#colorAccent2'),
  };
  const PATTERNS = {
    stripes: 'Classic Stripes',
    bands: 'Wide Bands',
    checks: 'Checks',
    zigzag: 'Zigzag',
    diamonds: 'Diamonds',
  };
  const DEFAULT = {
    pattern: 'stripes',
    c1: '#8b1e3f',
    c2: '#ffd700',
    c3: '#ffffff',
    yards: 6,
    notes: '',
  };
  const WA = 'https://wa.me/2347016006510';
  const state = { ...DEFAULT };

  function render() {
    ['c1', 'c2', 'c3'].forEach((k) =>
      root.style.setProperty(`--${k}`, state[k]),
    );
    preview.dataset.pattern = state.pattern;
    const plural = state.yards === 1 ? '' : 's';
    summary.textContent = `${PATTERNS[state.pattern]} · ${state.yards} yard${plural}`;

    const lines = [
      "Hello Aweni Alasoke, I'd like to order a custom aso-oke design:",
      `Pattern: ${PATTERNS[state.pattern]}`,
      `Base color: ${state.c1}`,
      `Accent 1: ${state.c2}`,
      `Accent 2: ${state.c3}`,
      `Quantity: ${state.yards} yard${plural}`,
    ];
    if (state.notes) lines.push(`Notes: ${state.notes}`);
    send.href = `${WA}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  // Push state back into the form controls (used by presets, shuffle, reset)
  function syncControls() {
    Object.entries(colorInputs).forEach(([k, el]) => (el.value = state[k]));
    yards.value = state.yards;
    notes.value = state.notes;
    const radio = root.querySelector(
      `input[name="pattern"][value="${state.pattern}"]`,
    );
    if (radio) radio.checked = true;
  }

  function apply(changes) {
    Object.assign(state, changes);
    syncControls();
    render();
  }

  const hsl = (h, s, l) => {
    s /= 100;
    l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * c)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  // Pattern radios
  root.addEventListener('change', (e) => {
    if (e.target.name === 'pattern') {
      state.pattern = e.target.value;
      render();
    }
  });

  // Color pickers
  Object.entries(colorInputs).forEach(([k, el]) => {
    el.addEventListener('input', () => {
      state[k] = el.value;
      render();
    });
  });

  // Preset palettes (swatch colors come from each button's data-colors)
  root.querySelectorAll('.preset').forEach((btn) => {
    const [c1, c2, c3] = btn.dataset.colors.split(',');
    btn.style.setProperty('--p1', c1);
    btn.style.setProperty('--p2', c2);
    btn.style.setProperty('--p3', c3);
    btn.addEventListener('click', () => apply({ c1, c2, c3 }));
  });

  // Quantity + notes
  yards.addEventListener('input', () => {
    const n = Math.round(Number(yards.value));
    if (n >= 1) {
      state.yards = Math.min(200, n);
      render();
    }
  });
  yards.addEventListener('blur', () => (yards.value = state.yards));
  notes.addEventListener('input', () => {
    state.notes = notes.value.trim();
    render();
  });

  // Surprise me / reset
  $('#designShuffle').addEventListener('click', () => {
    const keys = Object.keys(PATTERNS);
    const h = Math.random() * 360;
    apply({
      pattern: keys[Math.floor(Math.random() * keys.length)],
      c1: hsl(h, 55, 30),
      c2: hsl((h + 140 + Math.random() * 80) % 360, 70, 58),
      c3: hsl(h, 25, 92),
    });
  });
  $('#designReset').addEventListener('click', () => apply({ ...DEFAULT }));

  render();
  return { getDesign: () => ({ ...state }) };
})();
window.AweniDesigner = designer;

// 11. CREDIT
console.log(
  '%cDesigned by Ghostwav - Setuntun Remix',
  'color: #8B1E3F; font-size: 16px; font-weight: bold;',
);
