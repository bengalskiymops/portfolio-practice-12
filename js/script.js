const themeBtn = document.querySelector('#theme-toggle');
const filterBox = document.querySelector('#filter-buttons');
const searchInput = document.querySelector('#search-input');
const grid = document.querySelector('#projects-grid');
const statusMsg = document.querySelector('#status-msg');
const addForm = document.querySelector('#add-project-form');
const contactForm = document.querySelector('#contact-form');
const submitBtn = document.querySelector('#submit-btn');
const feedback = document.querySelector('#form-feedback');
const tooltip = document.querySelector('#hover-tooltip');
const table = document.querySelector('#works-table');

let activeCategory = 'all';

// 1. Тема с сохранением в localStorage
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
  document.body.classList.add('light-theme');
  themeBtn.textContent = 'Тёмная тема';
}

themeBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  themeBtn.textContent = isLight ? 'Тёмная тема' : 'Светлая тема';
});

// 2. Фильтрация и живой поиск
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const cards = [...grid.querySelectorAll('.card')];
  let visibleCount = 0;

  for (const card of cards) {
    const matchesCat = activeCategory === 'all' || card.dataset.category === activeCategory;
    const matchesText = card.dataset.title.includes(query);
    const show = matchesCat && matchesText;
    card.classList.toggle('is-hidden', !show);
    if (show) visibleCount += 1;
  }

  statusMsg.textContent = `Показано: ${visibleCount} из ${cards.length}`;
}

filterBox.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-category]');
  if (!btn) return;

  activeCategory = btn.dataset.category;
  filterBox.querySelectorAll('.btn--chip').forEach((el) => {
    el.classList.toggle('is-active', el === btn);
  });
  applyFilters();
});

searchInput.addEventListener('input', applyFilters);

// 3. Добавление и удаление карточек
addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#proj-title').value.trim();
  const category = document.querySelector('#proj-category').value;
  const desc = document.querySelector('#proj-desc').value.trim();
  if (!title || !desc) return;

  const article = document.createElement('article');
  article.className = 'card';
  article.dataset.category = category;
  article.dataset.title = title.toLowerCase();

  const body = document.createElement('div');
  body.className = 'card__body';

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = category === 'web' ? 'Веб' : 'UI';

  const h3 = document.createElement('h3');
  h3.className = 'card__title';
  h3.textContent = title;

  const p = document.createElement('p');
  p.className = 'card__desc';
  p.textContent = desc;

  const delBtn = document.createElement('button');
  delBtn.className = 'btn btn--danger card__delete';
  delBtn.type = 'button';
  delBtn.textContent = 'Удалить';

  body.append(badge, h3, p, delBtn);
  article.append(body);
  grid.append(article);

  addForm.reset();
  applyFilters();
  statusMsg.textContent = `Добавлен проект «${title}»`;
});

grid.addEventListener('click', (event) => {
  const delBtn = event.target.closest('.card__delete');
  if (!delBtn) return;
  delBtn.closest('.card')?.remove();
  applyFilters();
});

// 4. Подсказка при наведении через CSS-переменные
grid.addEventListener('mouseover', (event) => {
  const card = event.target.closest('.card');
  if (!card) {
    tooltip.hidden = true;
    return;
  }
  const title = card.querySelector('.card__title')?.textContent || '';
  tooltip.textContent = `Проект: ${title}`;
  tooltip.hidden = false;
  tooltip.style.setProperty('--x', `${event.clientX + 14}px`);
  tooltip.style.setProperty('--y', `${event.clientY + 14}px`);
});

grid.addEventListener('mouseleave', () => {
  tooltip.hidden = true;
});

// 5. Таблица: выделение строки и переключение статуса
table.addEventListener('click', (event) => {
  const toggleBtn = event.target.closest('.toggle-row-btn');
  const row = event.target.closest('tbody tr');
  if (!row) return;

  if (toggleBtn) {
    const pill = row.querySelector('.status-pill');
    if (!pill) return;
    const isHidden = pill.classList.toggle('is-hidden-status');
    pill.textContent = isHidden ? 'Скрыто' : 'Активно';
    return;
  }

  row.classList.toggle('is-selected');
});

// 6. Валидация формы обратной связи
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isContactValid() {
  const name = document.querySelector('#user-name').value.trim();
  const email = document.querySelector('#user-email').value.trim();
  const msg = document.querySelector('#message').value.trim();
  const agree = document.querySelector('#agree').checked;
  return Boolean(name && emailRegex.test(email) && msg && agree);
}

function syncSubmitState() {
  submitBtn.disabled = !isContactValid();
}

contactForm.addEventListener('input', syncSubmitState);
contactForm.addEventListener('change', syncSubmitState);

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  feedback.classList.remove('is-error', 'is-ok');

  if (!isContactValid()) {
    submitBtn.disabled = true;
    feedback.textContent = 'Заполните имя, корректный email, сообщение и отметьте согласие.';
    feedback.classList.add('is-error');
    return;
  }

  feedback.textContent = 'Заявка отправлена (демо-режим).';
  feedback.classList.add('is-ok');
  contactForm.reset();
  submitBtn.disabled = true;
});

// 7. Горячая клавиша '/' для поиска
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
});

applyFilters();