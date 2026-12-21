// Pura Perla – Clean Skin Ritual Advisor
// Step 1 + Step 2 + Step 3: Welcome screen, 16-question flow, routine logic and result screen.
// Data (PRODUCTS, QUESTIONS, FLAGS, ROUTINE_SETS, BASIC_ROUTINE...) is loaded before this file.

// The <main id="app"> container where every screen is drawn.
const app = document.getElementById('app');

// App state: all customer answers in one object, and the current question index.
let answers = {};
let currentIndex = 0;

// The three steps shown on the welcome screen to explain how the advisor works.
const WELCOME_STEPS = [
  {
    number: '01',
    title: 'Запознај ја својата кожа',
    description: 'Одговори на кратките прашања за твојот тип на кожа и како таа се чувствува секој ден.'
  },
  {
    number: '02',
    title: 'Откриј ги своите потреби',
    description: 'Сподели што најмногу те загрижува и колку време сакаш да посветиш на дневната нега.'
  },
  {
    number: '03',
    title: 'Пронајди го својот ритуал',
    description: 'Добиј јасен предлог за рутина со природни производи од Pura Perla, прилагоден на твоите одговори.'
  }
];

// Macedonian labels for skin types (matching values in questions.js).
const SKIN_TYPE_LABELS = {
  normal: 'Нормална кожа',
  dry: 'Сува кожа',
  oily: 'Масна кожа',
  combination: 'Комбинирана кожа',
  unsure: 'Неодреден тип на кожа'
};

// Macedonian labels for each rule flag (used in the Skin Profile and recommendation reasons).
const FLAG_LABELS = {
  oily: 'масна кожа',
  dry: 'сува кожа',
  tight: 'затегнатост по миење',
  sensitive: 'чувствителна кожа',
  pores: 'проширени пори',
  peeling: 'сувост и лупење',
  spots: 'дамки или флеки',
  blackheads: 'затнати пори и црнки',
  acneRed: 'црвени и иритирани акни',
  acneWhiteOrNone: 'бели акни или без воспалени акни',
  anyAcne: 'акни и неправилности',
  under14: 'возраст под 14 години',
  over20: 'возраст над 20 години',
  shortRoutine: 'кратка рутина (2–3 минути)',
  longRoutine: 'подолга рутина (10+ минути)'
};

// Direct Macedonian translation for the English missing-item note in rules.js (Set 5).
const MISSING_TRANSLATIONS = {
  'Lavender soap (not on the shop yet)': 'Сапун со лаванда (сè уште не е достапен во продавницата)'
};

// Required disclaimer from Project Specification v2 (exact wording).
const DISCLAIMER_TEXT =
  'Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.';

// Creates an HTML element with an optional CSS class and safe textContent.
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

// Empties the <main id="app"> container before drawing a new screen.
function clearScreen() {
  app.replaceChildren();
}

// Updates which link is highlighted in the top navigation bar.
function setActiveNav(activeId) {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.classList.toggle('is-active', link.id === activeId);
  });
}

// Starts a fresh questionnaire session and transitions to Question 1.
function beginAdvisor() {
  answers = {};
  currentIndex = 0;
  setActiveNav('nav-advisor');
  app.classList.add('is-transitioning');

  setTimeout(() => {
    app.classList.remove('is-transitioning');
    showQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 180);
}

// Resets all saved answers and returns to the welcome screen.
function restart() {
  answers = {};
  currentIndex = 0;
  start();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Builds the hero section with headline, supporting text, CTA button and skincare photo.
function createHeroSection() {
  const hero = makeElement('section', 'hero fade-in');
  hero.id = 'top';

  const content = makeElement('div', 'hero-content');
  const eyebrow = makeElement('p', 'hero-eyebrow', 'Природна нега · Чиста формула');
  const title = makeElement('h1', 'hero-title', 'Твојата кожа заслужува посебен ритуал.');
  const text = makeElement(
    'p',
    'hero-text',
    'Нашиот советник за нега на кожа ти помага за неколку минути да го откриеш својот тип на кожа и да добиеш соодветна рутина со природни производи од Pura Perla.'
  );

  const actions = makeElement('div', 'hero-actions');
  const ctaButton = makeElement('button', 'btn-primary', 'Откриј ја својата рутина');
  ctaButton.type = 'button';
  ctaButton.addEventListener('click', beginAdvisor);

  const meta = makeElement(
    'p',
    'hero-meta',
    `${QUESTIONS.length} кратки прашања · Без регистрација`
  );

  actions.append(ctaButton, meta);
  content.append(eyebrow, title, text, actions);

  // Use a real Pura Perla product photo from products.js (never invented images).
  const featuredProduct = PRODUCTS.find(product => product.id === 1);
  const media = makeElement('figure', 'hero-media');
  const frame = makeElement('div', 'hero-image-frame');
  const image = document.createElement('img');
  image.className = 'hero-image';
  if (featuredProduct) {
    image.src = featuredProduct.image;
    image.alt = `${featuredProduct.name} – Pura Perla`;
  }
  const caption = makeElement('figcaption', 'hero-caption', 'Pura Perla · Рачно изработена природна козметика');

  frame.append(image);
  media.append(frame, caption);

  hero.append(content, media);
  return hero;
}

// Builds the three-step section explaining how the Skin Advisor works.
function createStepsSection() {
  const section = makeElement('section', 'steps-section fade-in');
  section.id = 'how-it-works';

  const header = makeElement('div', 'section-header');
  const eyebrow = makeElement('p', 'section-eyebrow', 'Како функционира');
  const title = makeElement('h2', 'section-title', 'Три едноставни чекори до твојата рутина');
  header.append(eyebrow, title);

  const grid = makeElement('div', 'steps-grid');

  WELCOME_STEPS.forEach(step => {
    const card = makeElement('article', 'step-card');
    const number = makeElement('span', 'step-number', step.number);
    const stepTitle = makeElement('h3', 'step-title', step.title);
    const description = makeElement('p', 'step-description', step.description);

    card.append(number, stepTitle, description);
    grid.append(card);
  });

  section.append(header, grid);
  return section;
}

// Checks whether a given option value is currently selected for a question.
function isOptionSelected(question, value) {
  const saved = answers[question.id];
  if (question.multiple) {
    return Array.isArray(saved) && saved.includes(value);
  }
  return saved === value;
}

// Checks whether the customer has chosen at least one answer for a question.
function hasAnswer(question) {
  const saved = answers[question.id];
  if (question.multiple) {
    return Array.isArray(saved) && saved.length > 0;
  }
  return Boolean(saved);
}

// Updates option button highlight states in place so clicking never flickers or re-renders the card.
function updateOptionButtons(question) {
  const buttons = app.querySelectorAll('.option-btn');
  buttons.forEach(button => {
    const selected = isOptionSelected(question, button.dataset.value);
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));

    const indicator = button.querySelector('.option-indicator');
    if (indicator) {
      indicator.textContent = selected ? '✓' : '';
    }
  });

  // Hide any validation message as soon as an option is clicked.
  const errorBox = document.getElementById('quiz-error');
  if (errorBox) {
    errorBox.classList.remove('is-visible');
    errorBox.textContent = '';
  }
}

// Saves a single-choice answer and updates the button highlight smoothly in place.
function selectSingle(question, value) {
  answers[question.id] = value;
  updateOptionButtons(question);
}

// Toggles an option on or off in the array for a multi-choice question without re-rendering.
function toggleMultiple(question, value) {
  const current = Array.isArray(answers[question.id]) ? answers[question.id] : [];
  if (current.includes(value)) {
    answers[question.id] = current.filter(item => item !== value);
  } else {
    answers[question.id] = [...current, value];
  }
  updateOptionButtons(question);
}

// Creates one selectable answer button for the current question.
function createOptionButton(question, option) {
  const selected = isOptionSelected(question, option.value);
  const button = makeElement('button', 'option-btn');
  button.type = 'button';
  button.dataset.value = option.value;
  button.setAttribute('aria-pressed', String(selected));

  if (question.multiple) {
    button.classList.add('is-multi');
  }
  if (selected) {
    button.classList.add('is-selected');
  }

  const indicator = makeElement('span', 'option-indicator', selected ? '✓' : '');
  indicator.setAttribute('aria-hidden', 'true');
  const label = makeElement('span', 'option-label', option.label);

  button.append(indicator, label);

  button.addEventListener('click', () => {
    if (question.multiple) {
      toggleMultiple(question, option.value);
    } else {
      selectSingle(question, option.value);
    }
  });

  return button;
}

// Displays a friendly validation error message on the current question screen.
function showError(message) {
  const errorBox = document.getElementById('quiz-error');
  if (!errorBox) {
    return;
  }
  errorBox.textContent = message;
  errorBox.classList.add('is-visible');
}

// Validates the current question and moves to the next step or early Basic Routine.
function goNext() {
  const question = QUESTIONS[currentIndex];

  if (!hasAnswer(question)) {
    const message = question.multiple
      ? 'Ве молиме изберете барем еден одговор пред да продолжите.'
      : 'Ве молиме изберете одговор пред да продолжите.';
    showError(message);
    return;
  }

  // Client rule: normal skin stops early and goes straight to the Basic Routine.
  if (question.id === 'skinType' && answers.skinType === 'normal') {
    showResult(answers);
    return;
  }

  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex += 1;
    showQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    showResult(answers);
  }
}

// Moves back to the previous question (keeping saved answers) or to the welcome screen.
function goBack() {
  if (currentIndex > 0) {
    currentIndex -= 1;
    showQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    start();
  }
}

// Draws the current question from QUESTIONS with progress, options, validation and Back.
function showQuestion() {
  clearScreen();

  const question = QUESTIONS[currentIndex];
  const card = makeElement('section', 'quiz-card fade-in');

  // Progress header: "Прашање 3 од 16" + question group name
  const progressRow = makeElement('div', 'quiz-progress-row');
  const progressText = makeElement(
    'p',
    'quiz-progress-text',
    `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`
  );
  const groupText = makeElement('p', 'quiz-group', question.group);
  progressRow.append(progressText, groupText);

  // Subtle progress bar
  const track = makeElement('div', 'progress-track');
  const fill = makeElement('div', 'progress-fill');
  const percent = Math.round(((currentIndex + 1) / QUESTIONS.length) * 100);
  fill.style.width = `${percent}%`;
  track.append(fill);

  // Question heading and optional multi-select hint
  const heading = makeElement('h1', 'quiz-question', question.text);
  card.append(progressRow, track, heading);

  if (question.multiple) {
    const hint = makeElement('p', 'quiz-hint', 'Можете да изберете повеќе одговори.');
    card.append(hint);
  }

  // Answer options list
  const optionsList = makeElement('div', 'options-list');
  question.options.forEach(option => {
    optionsList.append(createOptionButton(question, option));
  });

  // Validation error placeholder (hidden until needed)
  const errorBox = makeElement('p', 'quiz-error');
  errorBox.id = 'quiz-error';
  errorBox.setAttribute('role', 'alert');

  // Back and Continue buttons
  const actions = makeElement('div', 'quiz-actions');
  const backButton = makeElement('button', 'btn-secondary', 'Назад');
  backButton.type = 'button';
  backButton.addEventListener('click', goBack);

  const isLast = currentIndex === QUESTIONS.length - 1;
  const nextLabel = isLast ? 'Заврши' : 'Продолжи';
  const nextButton = makeElement('button', 'btn-primary', nextLabel);
  nextButton.type = 'button';
  nextButton.addEventListener('click', goNext);

  actions.append(backButton, nextButton);
  card.append(optionsList, errorBox, actions);
  app.append(card);
}

// Turns the customer's answers into the 15 true/false flags defined in rules.js.
function getFlags(userAnswers) {
  const problems = Array.isArray(userAnswers.problems) ? userAnswers.problems : [];

  return {
    oily: userAnswers.skinType === 'oily',
    dry: userAnswers.skinType === 'dry',
    tight: userAnswers.afterWash === 'tight' || userAnswers.afterWash === 'partly-tight',
    sensitive: userAnswers.sensitivity === 'often' || userAnswers.sensitivity === 'very',
    pores: problems.includes('pores'),
    peeling: problems.includes('dry-peeling'),
    spots: problems.includes('pigment-spots') || problems.includes('acne-marks'),
    blackheads: Boolean(userAnswers.blackheads) && userAnswers.blackheads !== 'no',
    acneRed: userAnswers.acne === 'red',
    acneWhiteOrNone: userAnswers.acne === 'white' || userAnswers.acne === 'none',
    anyAcne:
      problems.includes('acne') ||
      (Boolean(userAnswers.acne) && userAnswers.acne !== 'none'),
    under14: userAnswers.age === 'under-14',
    over20:
      Boolean(userAnswers.age) &&
      userAnswers.age !== 'under-14' &&
      userAnswers.age !== '14-20',
    shortRoutine: userAnswers.routineTime === '2-3-min',
    longRoutine: userAnswers.routineTime === '10-min'
  };
}

// Picks the first matching routine from ROUTINE_SETS (or BASIC_ROUTINE) and maps product IDs to PRODUCTS.
function getRoutine(userAnswers) {
  let chosenSet = BASIC_ROUTINE;

  if (userAnswers.skinType !== 'normal') {
    const flags = getFlags(userAnswers);
    const matched = ROUTINE_SETS.find(set => {
      const allNeedsTrue = set.needs.every(flag => flags[flag]);
      const noMustNotTrue = !set.mustNot.some(flag => flags[flag]);
      return allNeedsTrue && noMustNotTrue;
    });

    if (matched) {
      chosenSet = matched;
    }
  }

  const products = chosenSet.products
    .map(id => PRODUCTS.find(product => product.id === id))
    .filter(Boolean);

  return {
    id: chosenSet.id,
    products,
    missing: chosenSet.missing || [],
    needs: chosenSet.needs || []
  };
}

// Summarizes the customer's skin type and characteristics strictly from their answers.
function getSkinProfile(userAnswers) {
  const skinTypeLabel = SKIN_TYPE_LABELS[userAnswers.skinType] || 'Вашиот тип на кожа';
  const characteristics = [];

  if (userAnswers.skinType === 'normal') {
    return { skinTypeLabel, characteristics };
  }

  const flags = getFlags(userAnswers);
  const problems = Array.isArray(userAnswers.problems) ? userAnswers.problems : [];

  if (flags.tight) characteristics.push('Затегнатост по миење');
  if (flags.sensitive) characteristics.push('Чувствителна кожа');
  if (flags.pores) characteristics.push('Проширени пори');
  if (flags.blackheads) characteristics.push('Затнати пори и црнки');
  if (flags.peeling) characteristics.push('Сувост и лупење');
  if (flags.spots) characteristics.push('Дамки и флеки');
  if (flags.anyAcne) characteristics.push('Акни и неправилности');

  const isDehydrated =
    problems.includes('dehydrated') ||
    (Boolean(userAnswers.dehydration) && userAnswers.dehydration !== 'no');
  if (isDehydrated) {
    characteristics.push('Дехидрирана кожа');
  }

  return { skinTypeLabel, characteristics };
}

// Builds the "Вашиот профил на кожа" summary card shown above the recommended products.
function createProfileSection(userAnswers) {
  const profile = getSkinProfile(userAnswers);
  const section = makeElement('section', 'profile-card');
  const title = makeElement('h2', 'profile-title', 'Вашиот профил на кожа');

  const summaryText =
    userAnswers.skinType === 'normal'
      ? 'Врз основа на вашиот одговор за нормална кожа, прашалникот заврши порано со предлог за Основна рутина.'
      : 'Овие карактеристики се извлечени директно од вашите одговори во прашалникот:';
  const summary = makeElement('p', 'profile-summary', summaryText);

  const tags = makeElement('div', 'profile-tags');
  tags.append(makeElement('span', 'profile-tag is-primary', profile.skinTypeLabel));

  profile.characteristics.forEach(item => {
    tags.append(makeElement('span', 'profile-tag', item));
  });

  section.append(title, summary, tags);
  return section;
}

// Builds an honest Macedonian recommendation explanation based only on the matched rules.
function getRecommendationReason(routine, userAnswers) {
  if (routine.id === 'basic') {
    if (userAnswers.skinType === 'normal') {
      return 'Овој производ е дел од Основната рутина на Pura Perla, препорачана за нормална кожа според правилата на советникот.';
    }
    return 'Овој производ е дел од Основната рутина на Pura Perla, препорачана како балансиран почеток за вашата комбинација на одговори.';
  }

  const matchedLabels = routine.needs.map(flag => FLAG_LABELS[flag]).filter(Boolean);
  return `Овој производ е дел од рутината на Pura Perla избрана според вашите одговори: ${matchedLabels.join(', ')}.`;
}

// Builds one product card with photo, collection, stock, orientation price, why-toggle and shop link.
function createProductCard(product, reasonText) {
  const card = makeElement('article', 'product-card');

  // Product photo from products.js
  const media = makeElement('div', 'product-media');
  const image = document.createElement('img');
  image.className = 'product-image';
  image.src = product.image;
  image.alt = product.name;
  media.append(image);

  const body = makeElement('div', 'product-body');

  // Collection + stock availability badges
  const meta = makeElement('div', 'product-meta');
  const collection = makeElement('span', 'product-collection', product.collection);
  const stockBadge = makeElement(
    'span',
    product.inStock ? 'stock-badge in-stock' : 'stock-badge out-of-stock',
    product.inStock ? 'На залиха' : 'Нема на залиха'
  );
  meta.append(collection, stockBadge);

  // Real product name and orientation price
  const name = makeElement('h3', 'product-name', product.name);
  const price = makeElement('p', 'product-price', `Ориентациона цена: ${product.price} ден.`);

  // Interactive "Зошто ви го препорачуваме?" toggle
  const whyButton = makeElement('button', 'why-toggle', 'Зошто ви го препорачуваме?');
  whyButton.type = 'button';
  whyButton.setAttribute('aria-expanded', 'false');

  const whyPanel = makeElement('p', 'why-panel', reasonText);

  whyButton.addEventListener('click', () => {
    const isOpen = whyPanel.classList.toggle('is-open');
    whyButton.setAttribute('aria-expanded', String(isOpen));
  });

  // Link to the real product page on puraperla.mk
  const shopLink = makeElement('a', 'product-link', 'Види на puraperla.mk');
  shopLink.href = product.url;
  shopLink.target = '_blank';
  shopLink.rel = 'noopener';

  body.append(meta, name, price, whyButton, whyPanel, shopLink);
  card.append(media, body);
  return card;
}

// Draws the full result screen: profile, product cards, missing note, disclaimer and restart.
function showResult(completedAnswers) {
  clearScreen();

  const routine = getRoutine(completedAnswers);
  const reasonText = getRecommendationReason(routine, completedAnswers);
  const screen = makeElement('div', 'result-screen fade-in');

  // Header
  const header = makeElement('header', 'result-header');
  const eyebrow = makeElement(
    'p',
    'hero-eyebrow',
    routine.id === 'basic' ? 'Основна рутина · Pura Perla' : 'Персонализиран предлог · Pura Perla'
  );
  const title = makeElement('h1', 'result-title', 'Вашиот ритуал за нега');
  const subtitle = makeElement(
    'p',
    'result-subtitle',
    'Производите подолу се избрани според вашите одговори и матрицата за препораки на Pura Perla.'
  );
  header.append(eyebrow, title, subtitle);

  // Skin profile card
  const profileSection = createProfileSection(completedAnswers);

  // Recommended products grid
  const productsGrid = makeElement('section', 'products-grid');
  productsGrid.setAttribute('aria-label', 'Препорачани производи');
  routine.products.forEach(product => {
    productsGrid.append(createProductCard(product, reasonText));
  });

  screen.append(header, profileSection, productsGrid);

  // Missing-item note (shown for Set 5 where Lavender soap is not on the shop yet)
  if (routine.missing.length > 0) {
    const missingBox = makeElement('aside', 'missing-note');
    const missingTitle = makeElement('p', 'missing-note-title', 'Дополнителна напомена за оваа рутина');
    const translated = routine.missing.map(item => MISSING_TRANSLATIONS[item] || item);
    const missingText = makeElement('p', 'missing-note-text', translated.join(', '));
    missingBox.append(missingTitle, missingText);
    screen.append(missingBox);
  }

  // Exact required disclaimer
  const disclaimer = makeElement('p', 'disclaimer-box', DISCLAIMER_TEXT);

  // Restart button
  const footerActions = makeElement('div', 'result-footer-actions');
  const restartButton = makeElement('button', 'btn-primary', 'Почни одново');
  restartButton.type = 'button';
  restartButton.addEventListener('click', restart);
  footerActions.append(restartButton);

  screen.append(disclaimer, footerActions);
  app.append(screen);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Connects the top navigation links to the welcome screen, info section and advisor.
function setupNavigation() {
  const navBrand = document.getElementById('nav-brand');
  const navHome = document.getElementById('nav-home');
  const navAbout = document.getElementById('nav-about');
  const navAdvisor = document.getElementById('nav-advisor');

  navBrand.addEventListener('click', event => {
    event.preventDefault();
    start();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  navHome.addEventListener('click', event => {
    event.preventDefault();
    start();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  navAbout.addEventListener('click', event => {
    event.preventDefault();
    const stepsSection = document.getElementById('how-it-works');
    if (!stepsSection) {
      start();
    }
    const target = document.getElementById('how-it-works');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });

  navAdvisor.addEventListener('click', beginAdvisor);
}

// Draws the welcome screen inside <main id="app">.
function start() {
  clearScreen();
  setActiveNav('nav-home');
  const hero = createHeroSection();
  const steps = createStepsSection();
  app.append(hero, steps);
}

setupNavigation();
start();
