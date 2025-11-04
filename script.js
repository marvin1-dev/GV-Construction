// ===== Utilities =====
const $ = (sel, parent=document) => parent.querySelector(sel);
const $$ = (sel, parent=document) => [...parent.querySelectorAll(sel)];

// ===== Mobile Nav Toggle =====
const navToggle = $('.nav-toggle');
const navLinks = $('#primary-nav');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  $$('#primary-nav a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
}

// ===== Smooth Scroll Active Link =====
const sections = ['services','portfolio','about','contact'].map(id => document.getElementById(id));
const linkMap = new Map($$('#primary-nav .nav-link').map(a => [a.getAttribute('href').slice(1), a]));
const onScroll = () => {
  let fromTop = window.scrollY + 80;
  sections.forEach(sec => {
    if (!sec) return;
    const top = sec.offsetTop;
    const bottom = top + sec.offsetHeight;
    const a = linkMap.get(sec.id);
    if (fromTop >= top && fromTop < bottom) a?.classList.add('active');
    else a?.classList.remove('active');
  });
};
document.addEventListener('scroll', onScroll, {passive:true});

// ===== Stats Counter =====
const counters = $$('.num');
const runCounter = el => {
  const target = +el.dataset.count;
  const duration = 1500;
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start)/duration, 1);
    el.textContent = Math.floor(p * target);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// ===== Scroll Reveal =====
const revealEls = $$('.observe');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      if (entry.target.classList.contains('section-header')) counters.forEach(runCounter);
      io.unobserve(entry.target);
    }
  });
},{threshold: 0.12});
revealEls.forEach(el => io.observe(el));

// ===== Filters =====
const filterButtons = $$('.filter');
const tiles = $$('#gallery .tile');
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const tag = btn.dataset.filter;
    tiles.forEach(t => {
      const show = tag === 'all' || t.dataset.tags.includes(tag);
      t.style.display = show ? '' : 'none';
    });
  });
});

// ===== Modal + Slider =====
const modal = $('#project-modal');
const modalImg = $('#modal-image');
const modalTitle = $('#modal-title');
const modalDesc = $('#modal-desc');
const modalCat = $('#modal-cat');
const btnPrev = $('.slide-btn.prev');
const btnNext = $('.slide-btn.next');
const closeBtn = $('.modal-close');
let gallery = [];
let idx = 0;

function openModal(startIndex){
  gallery = tiles.filter(t => t.style.display !== 'none');
  idx = startIndex;
  updateModal();
  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open','');
  }
}
function closeModal(){
  modal.close?.();
  modal.removeAttribute('open');
}
function updateModal(){
  const tile = gallery[idx];
  const img = tile.querySelector('img');
  modalImg.src = img.src;
  modalImg.alt = img.alt;
  modalTitle.textContent = tile.querySelector('figcaption')?.textContent ?? 'Project';
  modalDesc.textContent = 'Scope included demo, framing, MEP coordination, and high‑end finishes. Delivered on schedule.';
  modalCat.textContent = tile.dataset.tags;
}
function next(){ idx = (idx + 1) % gallery.length; updateModal(); }
function prev(){ idx = (idx - 1 + gallery.length) % gallery.length; updateModal(); }

tiles.forEach((tile, i) => tile.addEventListener('click', () => openModal(i)));
btnNext?.addEventListener('click', next);
btnPrev?.addEventListener('click', prev);
closeBtn?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e)=>{ if(e.target === modal) closeModal(); });
document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && modal?.open) closeModal(); });

// ===== Form Validation (Vanilla) =====
const form = $('#contactForm');
const statusEl = $('#formStatus');

function setError(input, message){
  const wrap = input.closest('label');
  const err = $('.error', wrap);
  if (err) err.textContent = message ?? '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

if (form) {
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    statusEl.textContent = '';
    let valid = true;
    const data = new FormData(form);

    // Required checks
    for (const [name, value] of data.entries()) {
      const field = form.elements[name];
      if (field?.hasAttribute('required') && !String(value).trim()){
        valid = false; setError(field, 'This field is required'); continue;
      }
      setError(field, '');
    }

    // Email
    const email = form.elements['email'];
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){
      setError(email, 'Enter a valid email'); valid = false;
    }
    // Phone (optional but patterned)
    const phone = form.elements['phone'];
    if (phone && phone.value && !/^[0-9 ()+-]{7,}$/.test(phone.value)){
      setError(phone, 'Enter a valid phone'); valid = false;
    }

    if (!valid){ statusEl.textContent = 'Please correct the errors above.'; return; }

    // Simulate send (replace with fetch to your endpoint)
    const payload = Object.fromEntries(data.entries());
    console.log('Form payload:', payload);
    statusEl.textContent = 'Thanks! Your message has been sent.';
    form.reset();
  });
}

// ===== Hero Slider (vanilla) =====
(function () {
  const root = document.querySelector('.hero-slider .slider');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.slide'));
  const dotsWrap = root.querySelector('.slider-dots');
  const btnPrev = root.querySelector('.slider-arrow.prev');
  const btnNext = root.querySelector('.slider-arrow.next');

  let i = 0;
  let timer = null;
  const autoplay = root.dataset.autoplay === 'true';
  const interval = Number(root.dataset.interval || 6500);

  // Build dots
  slides.forEach((_, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Go to slide ${idx + 1}`);
    b.addEventListener('click', () => go(idx));
    dotsWrap.appendChild(b);
  });

  function update() {
    slides.forEach((s, idx) => {
      const on = idx === i;
      s.classList.toggle('current', on);
      s.toggleAttribute('hidden', !on);
      s.setAttribute('aria-hidden', (!on).toString());
      dotsWrap.children[idx].setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function go(next) {
    i = (next + slides.length) % slides.length;
    update();
    restart();
  }

  function next() { go(i + 1); }
  function prev() { go(i - 1); }

  function restart() {
    if (!autoplay) return;
    clearInterval(timer);
    timer = setInterval(next, interval);
  }

  // Init
  update();
  restart();

  // Controls
  btnNext?.addEventListener('click', next);
  btnPrev?.addEventListener('click', prev);

  // Pause on hover/focus
  root.addEventListener('mouseenter', () => clearInterval(timer));
  root.addEventListener('mouseleave', restart);
  root.addEventListener('focusin', () => clearInterval(timer));
  root.addEventListener('focusout', restart);

  // Keyboard
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  // Touch swipe (simple)
  let startX = 0;
  root.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), {passive:true});
  root.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) (dx < 0 ? next() : prev());
  }, {passive:true});
})();


// ===== Footer year =====
$('#year').textContent = new Date().getFullYear();
