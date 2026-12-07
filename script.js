const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const modal = document.querySelector('#booking');
const form = document.querySelector('#booking-form');
const toast = document.querySelector('.toast');
let bookingOpener = null;
let bookingResetTimer = null;
form.querySelectorAll('input, select').forEach(field => field.setAttribute('aria-describedby', 'booking-feedback'));

function closeMobileNav() {
  nav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
}

const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('js-reveal', 'is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => {
    item.classList.add('js-reveal');
    revealObserver.observe(item);
  });
}

function openBooking(options = {}) {
  if (bookingResetTimer) {
    window.clearTimeout(bookingResetTimer);
    bookingResetTimer = null;
  }
  bookingOpener = document.activeElement;
  form.reset();
  form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
  form.querySelector('.form-message').textContent = '';
  form.querySelector('.form-submit').disabled = false;
  form.querySelector('.form-submit').style.opacity = '';
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  form.elements.service.value = options.service || '';
  form.elements.barber.value = options.barber || 'Любой мастер';
  window.setTimeout(() => form.elements.name.focus(), 80);
}
function closeBooking() {
  if (bookingResetTimer) {
    window.clearTimeout(bookingResetTimer);
    bookingResetTimer = null;
  }
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  bookingOpener?.focus();
  bookingOpener = null;
}
document.querySelectorAll('a[href="#booking"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    openBooking({ barber: link.dataset.barber });
    closeMobileNav();
  });
});
document.querySelectorAll('.service-book').forEach(button => button.addEventListener('click', () => openBooking({ service: button.dataset.service })));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeBooking));
document.addEventListener('keydown', event => {
  if (!modal.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    closeBooking();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = [...modal.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')];
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  closeMobileNav();
}));

const phone = form.elements.phone;
form.addEventListener('input', event => event.target.removeAttribute('aria-invalid'));
form.addEventListener('change', event => event.target.removeAttribute('aria-invalid'));
phone.addEventListener('input', () => {
  const digits = phone.value.replace(/\D/g, '').slice(0, 11);
  phone.value = digits ? `+${digits}` : '';
  phone.removeAttribute('aria-invalid');
});
const moscowDate = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'
}).formatToParts(new Date()).map(part => [part.type, part.value]));
form.elements.date.min = `${moscowDate.year}-${moscowDate.month}-${moscowDate.day}`;
form.addEventListener('submit', event => {
  event.preventDefault();
  const required = [...form.querySelectorAll('[required]')];
  let valid = true;
  required.forEach(input => {
    const isPhone = input === phone;
    const digits = phone.value.replace(/\D/g, '');
    const isDate = input === form.elements.date;
    const validPhone = digits.length === 10 || digits.length === 11;
    const validDate = !isDate || input.value >= form.elements.date.min;
    const good = input.value.trim().length >= (input.name === 'name' ? 2 : 1) && (!isPhone || validPhone) && validDate;
    input.setAttribute('aria-invalid', String(!good));
    if (!good) valid = false;
  });
  const message = form.querySelector('.form-message');
  if (!valid) {
    message.style.color = '#a84237';
    message.textContent = 'Проверьте имя, телефон, услугу и дату записи.';
    form.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  message.style.color = '#55734a';
  message.textContent = `Спасибо, ${data.name}! Демо-форма проверена. Данные не отправлялись.`;
  form.querySelector('.form-submit').disabled = true;
  form.querySelector('.form-submit').style.opacity = '.65';
  toast.textContent = 'Демо-форма проверена · без отправки';
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 3500);
  bookingResetTimer = window.setTimeout(() => {
    closeBooking();
    form.reset();
    form.querySelector('.form-submit').disabled = false;
    form.querySelector('.form-submit').style.opacity = '';
    message.textContent = '';
    bookingResetTimer = null;
  }, 4200);
});

const reviews = [
  { name: 'Демо-гость 01', text: '«Наконец нашёл место, где действительно слышат, чего ты хочешь. Идеальная стрижка, отличный виски и ощущение, что ты пришёл к своим.»', initials: 'Д1', time: 'ВЫМЫШЛЕННЫЙ ПРИМЕР · НЕ ОТЗЫВ КЛИЕНТА' },
  { name: 'Демо-гость 02', text: '«Хожу к ребятам уже третий год. Всегда спокойно, вовремя и с результатом, который не нужно объяснять дважды. Отдельный плюс за атмосферу.»', initials: 'Д2', time: 'ВЫМЫШЛЕННЫЙ ПРИМЕР · НЕ ОТЗЫВ КЛИЕНТА' },
  { name: 'Демо-гость 03', text: '«Сильная команда и очень внимательный сервис. Подобрали форму бороды, о которой я сам не догадался. Теперь только сюда.»', initials: 'Д3', time: 'ВЫМЫШЛЕННЫЙ ПРИМЕР · НЕ ОТЗЫВ КЛИЕНТА' }
];
let reviewIndex = 0;
function showReview(index) {
  reviewIndex = (index + reviews.length) % reviews.length;
  const review = reviews[reviewIndex];
  document.querySelector('#review-text').textContent = review.text;
  document.querySelector('#review-name').textContent = review.name;
  document.querySelector('.avatar').textContent = review.initials;
  document.querySelector('.review-author small').textContent = review.time;
  document.querySelector('#review-count').textContent = `0${reviewIndex + 1} / 0${reviews.length}`;
}
document.querySelector('#review-prev').addEventListener('click', () => showReview(reviewIndex - 1));
document.querySelector('#review-next').addEventListener('click', () => showReview(reviewIndex + 1));
