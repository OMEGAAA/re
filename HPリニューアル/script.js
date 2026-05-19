'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

const y = $('#year');
if (y) y.textContent = new Date().getFullYear();

const b = $('#hamburger-btn');
const n = $('#main-nav');
if (b && n) {
  const set = o => {
    b.setAttribute('aria-expanded', String(o));
    b.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く');
    n.classList.toggle('is-open', o);
  };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  $$('a', n).forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', e => {
    if (!n.contains(e.target) && !b.contains(e.target)) set(false);
  });
}

const contactForm = $('.formcard form');
if (contactForm) {
  const status = document.createElement('p');
  status.className = 'form-status';
  status.setAttribute('role', 'status');
  contactForm.insertAdjacentElement('afterend', status);

  const copyText = text => {
    if (navigator.clipboard) return navigator.clipboard.writeText(text);
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok ? Promise.resolve() : Promise.reject();
  };

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const lines = [
      `相談種別: ${data.get('category') || ''}`,
      `お名前: ${data.get('name') || ''}`,
      `ふりがな: ${data.get('kana') || ''}`,
      `メールアドレス: ${data.get('email') || ''}`,
      `電話番号: ${data.get('tel') || ''}`,
      `ご年齢 / 学年: ${data.get('age') || ''}`,
      `ご希望日 / 連絡可能な時間帯: ${data.get('preferred') || ''}`,
      '',
      '相談内容:',
      data.get('message') || ''
    ];
    const body = lines.join('\n');
    copyText(body).catch(() => {});
    window.open('https://agekke-ssc.com/contact/', '_blank', 'noopener');
    status.textContent = '入力内容をコピーし、公式相談フォームを開きました。フォームの詳細欄へ貼り付けて送信してください。';
    status.classList.add('is-visible');
  });
}

$$('[data-gallery]').forEach(gallery => {
  const slides = $$('.arrows-gallery__slide', gallery);
  const controls = $$('.arrows-gallery__nav button', gallery);
  if (slides.length < 2 || controls.length !== slides.length) return;

  let current = 0;
  let timer = null;
  const interval = Number(gallery.dataset.interval) || 5000;

  const show = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    controls.forEach((control, i) => {
      control.classList.toggle('is-active', i === current);
      control.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  };

  const start = () => {
    stop();
    timer = window.setInterval(() => show(current + 1), interval);
  };
  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  controls.forEach((control, index) => {
    control.addEventListener('click', () => {
      show(index);
      start();
    });
  });
  gallery.addEventListener('mouseenter', stop);
  gallery.addEventListener('mouseleave', start);
  gallery.addEventListener('focusin', stop);
  gallery.addEventListener('focusout', start);
  show(0);
  start();
});

const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionOk && 'IntersectionObserver' in window) {
  const revealItems = [
    ...$$('.section .head'),
    ...$$('.card'),
    ...$$('.goal-card'),
    ...$$('.service-grid .svc'),
    ...$$('.facility-grid a.facility-card'),
    ...$$('.concept-copy'),
    ...$$('.concept-panel div'),
    ...$$('.calendar-card'),
    ...$$('.event-list'),
    ...$$('.media'),
    ...$$('.flow .step'),
    ...$$('.tablewrap'),
    ...$$('.faq details'),
    ...$$('.contactband .band')
  ];

  const seen = new WeakSet();
  const targets = revealItems.filter(item => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  });

  targets.forEach((item, index) => {
    const localIndex = Array.from(item.parentElement?.children || []).indexOf(item);
    const delay = Math.max(0, Math.min(localIndex, 5)) * 70;
    item.classList.add('js-reveal');
    item.style.setProperty('--reveal-delay', `${delay}ms`);
    if (index % 9 === 1) item.dataset.reveal = 'left';
    if (index % 9 === 2) item.dataset.reveal = 'right';
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .14, rootMargin: '0px 0px -8% 0px' });

  targets.forEach(item => revealObserver.observe(item));
} else {
  $$('.js-reveal').forEach(item => item.classList.add('is-visible'));
}

$$('.section').forEach(section => {
  const heading = $('h2', section);
  const grid = $('.goal-grid', section);
  if (!heading || !grid || heading.textContent.trim() !== '目的から探す' || $$('.goal-card', grid).length <= 3) return;

  grid.classList.add('is-collapsed');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'goal-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '目的をもっと見る';
  grid.insertAdjacentElement('afterend', toggle);

  toggle.addEventListener('click', () => {
    const isOpen = !grid.classList.toggle('is-collapsed');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '閉じる' : '目的をもっと見る';
  });
});
