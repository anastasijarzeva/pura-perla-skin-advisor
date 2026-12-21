# Implementation Plan – Pura Perla – Clean Skin Ritual Advisor

> Status: **approved.** Step 1 (skeleton + welcome screen) is done. Next: Step 2a.
> Main spec: the teacher's **Project Specification v2** (`Pura-Perla-Project-Specification-v2.docx`),
> together with the starter kit (`SPEC.md`, `AGENTS.md`, data files). No starter file was changed.

---

## 0. Project summary (required in plan.md by Spec v2)

**The customer:** Pura Perla (puraperla.mk), a natural, handmade cosmetics brand from Skopje.
Its customers are mostly informed women aged 30–65 → calm, clear Macedonian text, big
easy-to-tap buttons, readable font sizes.

**Must-haves (from Spec v2):**
- All 16 questions from `questions.js`, one at a time, with "Прашање X од 16", "Назад",
  multi-select for `problems`, and a clear message when nothing is picked.
- Normal skin stops early and gets the Basic routine.
- Hand-written `getFlags()` and `getRoutine()` that follow `rules.js`; `runTests(getRoutine)` → 14/14.
- Result cards: name, collection, link to puraperla.mk, out-of-stock label, "Ориентациона цена: 980 ден."
- The disclaimer on the result screen, "Почни одново", no medical claims, no invented facts.
- `createElement` + `textContent` only. Works on a 360 px phone. On Netlify, linked from the portfolio.
- No customer data saved or sent.

**Chosen extra (own idea): "Вашиот профил на кожа" + "Зошто ми го препорачувате овој производ?"**
Spec v2 allows "a 'why this product' line … or the pupil's own idea agreed with the mentor".
→ Please confirm the idea with your mentor. Details in section 10.

**Wireframe (question → result):**

```
┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────────┐
│      PURA PERLA      │   │ Прашање 3 од 16      │   │ Вашиот профил на кожа    │
│                      │   │ ЗАПОЗНАЈ ЈА КОЖАТА   │   │ Тип: Масна               │
│        (pearl)       │   │ Како би го опишале   │   │ [Проширени пори][Црнки]  │
│ Откријте го вашиот   │──▶│ вашиот тип на кожа?  │──▶├──────────────────────────┤
│ ритуал за нега       │   │ [ Нормална…       ]  │   │ Вашиот ритуал за нега    │
│                      │   │ [ Сува…           ]  │   │ ┌──────────────────────┐ │
│    [ Започни ]       │   │ [ Масна…          ]  │   │ │ YOUTH GLOW SERUM     │ │
│ 16 прашања · ...     │   │ (error message)      │   │ │ Лице · Ориент. цена  │ │
└──────────────────────┘   │ [Назад]              │   │ │ [Зошто ми го …? ▼]   │ │
                           └──────────────────────┘   │ │ Види на puraperla.mk │ │
                                                      │ └──────────────────────┘ │
                                                      │ Disclaimer               │
                                                      │ [ Почни одново ]         │
                                                      └──────────────────────────┘
```

---

## 1. What every provided file does

| File | What it is | Do we edit it? |
|---|---|---|
| `Pura-Perla-Project-Specification-v2.docx` | **Main spec** from the teacher: requirements, rubric (70 pts), deliverables (incl. this `plan.md`, AI Usage Report, reflection). | — |
| `Pura_Perla_Skin_Care_Questionnaire.docx` | The client's original questionnaire + 6 suggestions. I checked: it matches `questions.js` and `rules.js`. | — |
| `AGENTS.md` | Rules for me (the AI): plain JS, no `innerHTML`, small steps, explain everything, Macedonian UI text. | No |
| `SPEC.md` | The teacher's one-page spec: what to build, "Must have", "Done when". | No |
| `prompts.md` | Ready-made prompts, one per build step (Step 1–6 + extras). We follow this order. | No |
| `README.md` | Starter-kit readme. In the last step we **rewrite** it for our app (live URL, how `getRoutine` works). | Yes, at the end |
| `products.js` | `const PRODUCTS` – 43 real products (id, name, collection, gender, price, oldPrice, onSale, inStock, size, url, image, description). | **Never** |
| `products.json` | The same 43 products as JSON (I checked: identical to `products.js`). We **don't use it** – opening `app.html` from disk can't `fetch` local JSON. | No |
| `questions.js` | `const QUESTIONS` – the 16 questions in order. Each has `id`, `group`, `text`, `multiple`, `decidesRoutine`, `options` (`value` + Macedonian `label`). | **Never** |
| `rules.js` | `FLAGS` (15 yes/no rules), `ROUTINE_SETS` (6 routines, in checking order 1,2,3,4,**6**,5), `BASIC_ROUTINE` (the fallback). | **Never** |
| `test-cases.js` | `TEST_CASES` (14 example customers + expected result) and `runTests(getRoutine)` which prints a pass/fail table. | **Never** |
| `data.js` | `SAMPLE_WEATHER` – only for the optional weather extra. | No |
| `decision-matrix.md`, `test-cases.md`, `client-questions.md` | The same data as above, written as easy-to-read tables. Reading material only. | No |
| `.agents/workflows/` | Slash commands: `/explain`, `/check`, `/commit`. | No |

**Beginner note – how the files "talk" to each other:**
Each data file creates a `const` (like `PRODUCTS`). When `app.html` loads the files with
`<script>` tags, those constants become available to every script loaded **after** them.
That is why the load order matters: `products.js → questions.js → rules.js → data.js → test-cases.js → app.js`.
Our `app.js` comes last, so it can read everything.

---

## 2. How questions, answers, flags, sets and products connect

```mermaid
flowchart LR
  Q["QUESTIONS<br/>(questions.js)"] -->|customer clicks| A["answers object"]
  A -->|getFlags| F["flags<br/>true/false"]
  F -->|getRoutine checks| S["ROUTINE_SETS<br/>or BASIC_ROUTINE"]
  S -->|product ids| P["PRODUCTS<br/>(products.js)"]
  P --> R["Result cards"]
```

1. **Question → answer.** Every question has an `id` (e.g. `skinType`). Every option has a
   `value` (e.g. `'oily'`) and a Macedonian `label` the customer sees.
   We save `answers[question.id] = option.value`, for example:
   `{ gender: 'female', age: '20-29', skinType: 'oily', problems: ['pores', 'acne'] }`
2. **Answers → flags.** `FLAGS` in `rules.js` turns answers into simple yes/no facts,
   e.g. `oily` is true when `skinType` is `'oily'`.
3. **Flags → routine set.** Each set has `needs` (flags that must be true) and `mustNot`
   (flags that must be false). The first set that fits wins.
4. **Set → products.** A set lists product **ids** (e.g. `[21, 2, 14]`). We look up the full
   product in `PRODUCTS` by id to get the name, price, link, stock.

Only 8 answers decide the routine (`decidesRoutine: true`): `age`, `skinType`, `afterWash`,
`sensitivity`, `problems`, `blackheads`, `acne`, `routineTime`.
The others (`gender`, `goal`, `dehydration`, `seasons`, `spf`, `priority`, `currentRoutine`,
`texture`) are still asked (the client wants them) but do not change the result.

I checked that all 12 product ids used in the rules exist in `PRODUCTS`:

| id | Product | Note |
|---|---|---|
| 1 | GLOWY SKIN SERUM | |
| 2 | ANTI-OXIDANT SERUM | |
| 3 | YOUTH GLOW SERUM | |
| 4 | BRIGHTENING SERUM | |
| 14 | МАСКА ЗА ЛИЦЕ СО ЗЕЛЕНА ГЛИНА | |
| 15 | ПИЛИНГЗА ЛИЦЕ СО ЗЕЛЕНА ГЛИНА | (typo "ПИЛИНГЗА" is in the client data – we keep it) |
| 16 | МАСКА ЗА ЛИЦЕ СО БЕЛА ГЛИНА | |
| 17 | ПИЛИНГ ЗА ЛИЦЕ СО БЕЛА ГЛИНА | |
| 21 | САПУН ЗА ЛИЦЕ СО АКТИВЕН ЈАГЛЕН | **out of stock** (`inStock: false`) |
| 23 | ULTRA-CALMING MOISTURIZER | |
| 24 | THE ULTIMATE HYALURONIC MOISTURIZER | |
| 39 | МАСЛЕН ОТСТРАНУВАЧ НА ШМИНКА | |

---

## 3. How the 16-question questionnaire works

We keep just **two pieces of state** (state = data that changes while the app runs):

```js
let answers = {};        // what the customer picked so far
let currentIndex = 0;    // which question we are showing (0 = first)
```

Screen flow:

```mermaid
flowchart TD
  W["Welcome screen<br/>button Започни"] --> Q["Show QUESTIONS[currentIndex]"]
  Q -->|single choice click| SAVE["save answer"]
  SAVE -->|skinType is normal| RES["Result screen"]
  SAVE -->|otherwise| NEXT{"last question?"}
  Q -->|multiple: Продолжи| VAL{"at least 1 picked?"}
  VAL -->|no| ERR["show Macedonian error message"] --> Q
  VAL -->|yes| NEXT
  NEXT -->|no| INC["currentIndex + 1"] --> Q
  NEXT -->|yes| RES
  Q -->|Назад| DEC["currentIndex - 1<br/>keep old answer"] --> Q
  RES -->|Почни одново| W
```

Each question screen shows:
- the `group` name (small title), the question `text`, one button per option (`label`),
- progress: **"Прашање 3 од 16"** (`currentIndex + 1` and `QUESTIONS.length`),
- a **"Назад"** button (on question 1 it goes back to the welcome screen),
- the earlier answer is highlighted when you come back (so Back "keeps" it).

**Single choice** (15 questions): click → save → go to next question.
**Multiple choice** (only `problems`, `multiple: true`): clicks toggle options on/off in an
array; a **"Продолжи"** button goes on. If the array is empty we show a message like
"Ве молиме изберете барем еден одговор." and stay.

All text is shown with `document.createElement` + `textContent` (never `innerHTML` –
`innerHTML` can run unwanted code if text contains HTML; `textContent` is always safe).

---

## 4. Normal skin → early Basic Routine

`skinType` is question 3. When the customer clicks **"Нормална…"** (value `'normal'`):
1. we save `answers.skinType = 'normal'`,
2. we **don't** go to question 4 – we call `showResult(answers)` straight away,
3. `getRoutine` sees `skinType === 'normal'` and returns `BASIC_ROUTINE`
   (GLOWY SKIN SERUM + THE ULTIMATE HYALURONIC MOISTURIZER).

Why the extra check inside `getRoutine` too? If someone answered all questions, went Back to
question 3 and changed to "Нормална", old answers are still in `answers`. The explicit check makes
sure normal skin **always** gets the Basic routine. It also makes test case 1 clear.

---

## 5. How `getFlags()` and `getRoutine()` work

### `getFlags(answers)` → an object with 15 true/false values

One line per flag, copying the rule written in `FLAGS`. Important: answers can be **missing**
(the test cases skip some questions), so we guard with `|| []` for `problems`.

| Flag | True when |
|---|---|
| oily | skinType is `'oily'` |
| dry | skinType is `'dry'` |
| tight | afterWash is `'tight'` or `'partly-tight'` |
| sensitive | sensitivity is `'often'` or `'very'` |
| pores | problems includes `'pores'` |
| peeling | problems includes `'dry-peeling'` |
| spots | problems includes `'pigment-spots'` or `'acne-marks'` |
| blackheads | blackheads is answered **and** not `'no'` |
| acneRed | acne is `'red'` |
| acneWhiteOrNone | acne is `'white'` or `'none'` |
| anyAcne | problems includes `'acne'`, **or** acne is answered and not `'none'` |
| under14 | age is `'under-14'` |
| over20 | age is answered and not `'under-14'` / `'14-20'` (so 20–29 counts as "over20") |
| shortRoutine | routineTime is `'2-3-min'` |
| longRoutine | routineTime is `'10-min'` |

Sketch (idea only, final code comes in Step 3):
```js
const problems = answers.problems || [];   // empty array if not answered
oily: answers.skinType === 'oily',
blackheads: answers.blackheads !== undefined && answers.blackheads !== 'no',
```

### `getRoutine(answers)` → `{ id, products, missing }`

1. If `answers.skinType === 'normal'` → use `BASIC_ROUTINE`.
2. Otherwise `const flags = getFlags(answers)`.
3. `ROUTINE_SETS.find(set => set.needs.every(f => flags[f]) && !set.mustNot.some(f => flags[f]))`
   – `find` walks the array **in order** and stops at the first match. That's why set 6 must stay
   before set 5 (we never sort the array).
4. No match → `BASIC_ROUTINE`.
5. Turn product ids into full products: `ids.map(id => PRODUCTS.find(p => p.id === id))`.
6. Return `{ id: set.id or 'basic', products: [...], missing: set.missing or [] }`.

`runTests` only reads `result.id`, so `id` must be the number `1–6` or the string `'basic'`.

---

## 6. How the 14 test cases are used

After Step 4 you open `app.html`, press **F12 → Console**, type `runTests(getRoutine)` and see a
table plus "14 of 14 tests passed". I already checked every case by hand against the rules – all
14 are consistent, so a correct `getRoutine` passes them all **without** special tricks.

| # | Case | Expected | Why (in short) |
|---|---|---|---|
| 1 | Normal skin | basic | early stop |
| 2 | Combination | basic | not oily or dry → no set fits |
| 3 | Set 1 | 1 | oily, pores, blackheads, red acne, under 14 |
| 4 | Set 2 | 2 | same but white acne |
| 5 | Set 3 | 3 | 20–29, spots, red acne, 2–3 min |
| 6 | Set 4 | 4 | 30–39, acne-marks = spots, no acne, 10 min |
| 7 | Set 5 | 5 | dry, tight, very sensitive, peeling, 2–3 min (no spots → set 6 fails) |
| 8 | Set 6 | 6 | dry, tight, peeling, spots, acne, 30–39 |
| 9 | Set 6 before 5 | 6 | fits **both** 6 and 5 → order decides |
| 10 | Oily without pores | basic | `pores` false |
| 11 | No blackheads | basic | `blackheads: 'no'` → false |
| 12 | Red acne, 5 min | basic | set 3 needs 2–3 min, set 4 needs white/no acne |
| 13 | Dry, 14–20 | basic | `over20` false |
| 14 | Dry, not sensitive | basic | no spots (set 6) and `sometimes` ≠ sensitive (set 5) |

If a test fails, I first **explain why** (which flag was wrong) before changing anything.

---

## 7. Files we will create

| File | Purpose |
|---|---|
| `app.html` | The page: `<meta charset="UTF-8">` (needed for Cyrillic), viewport meta for phones, header, `<main id="app">`, footer, the 6 scripts in order. |
| `styles.css` | Mobile-first design (360 px first), Pura Perla look: clean, soft, pearl colours. |
| `app.js` | All our code: screens, `answers`, `getFlags`, `getRoutine`, `showResult`. |
| `README.md` | Rewritten in the last step. |

`app.js` will be a normal script (not `type="module"`), so `getRoutine` is visible in the console
for `runTests`, and the page works by double-clicking `app.html`.

Planned functions in `app.js` (each short, with a one-line comment):
`start()`, `clearScreen()`, `showQuestion()`, `createOptionButton()`, `selectSingle()`,
`toggleMultiple()`, `goNext()`, `goBack()`, `showError()`, `getFlags()`, `getRoutine()`,
`createProductCard()`, `showResult()`, `restart()`.
Extra feature: `getSkinProfile()`, `showSkinProfile()`, `getRecommendationReason()`, `createWhyToggle()`.

Already done in Step 1: `makeElement()`, `clearScreen()`, `start()`.

---

## 8. Order of implementation (one small step at a time)

After **each** step: you test in the browser → `/explain` → `/commit`.

| Step | What | How you test it |
|---|---|---|
| 0 | Check the rules (no code) | I list what we build in 5 bullets |
| 1 | Skeleton: `app.html`, `styles.css`, `start()` welcome screen with "Започни" | Open `app.html`, see the welcome screen |
| 2a | Show **one** question from `QUESTIONS` with option buttons | Click "Започни", see question 1 |
| 2b | Single-choice click saves answer + goes next, progress "Прашање X од 16" | Console: `answers` grows |
| 2c | "Назад" button that keeps the old answer highlighted | Go back, see your choice |
| 2d | Multiple choice for `problems` + "Продолжи" + validation message | Click Продолжи with nothing picked |
| 2e | Normal-skin early stop (`showResult` only `console.log` for now) | Pick "Нормална" on Q3 |
| 3 | `getFlags(answers)` | `console.log(getFlags(...))` with the example from prompts.md |
| 4 | `getRoutine(answers)` | `runTests(getRoutine)` → 14 of 14 |
| 5 | Result screen: cards, ориентациона цена, out-of-stock label, link, missing note, disclaimer, "Почни одново" | Try normal skin + test case 5 answers |
| 6a | Extra: `getSkinProfile()` (data only) | `getSkinProfile(TEST_CASES[4].answers)` in the console |
| 6b | Extra: show the profile card on the result screen | Finish the questions, see the profile |
| 6c | Extra: `getRecommendationReason()` + "Зошто ми го препорачувате…?" toggle | Click it, the text opens/closes |
| 7 | 360 px check, README, Netlify steps, `/check` | DevTools phone view |

✅ = done: Step 1.

---

## 9. Conflicts and missing information I found

**Decisions confirmed with you:**

1. **Set 5 "missing" note:** translate into Macedonian in `app.js`:
   `"Сапун со лаванда (сè уште не е достапен во продавницата)"`.
2. **Routine title:** do not show the English `who` text; use a Macedonian title such as
   `"Вашиот ритуал за нега"` (and `"Основна рутина"` for the Basic routine).
3. **Project Specification v2:** `Pura-Perla-Project-Specification-v2.docx` is our main spec,
   together with the starter kit files.
4. **Prices:** always show as orientation prices, e.g. `"Ориентациона цена: 980 ден."`.

**Things that are just good to know (no decision needed):**

5. **The charcoal soap (id 21) is out of stock**, but it is in sets 1, 2, 3, 4 and 6. We still
   show it (the client chose it) with a "Нема на залиха" label, as the spec asks.
6. **`problems` has no "none of these" option**, but the spec says you can't continue without an
   answer. So the customer must pick at least one problem. We follow the spec.
7. **Progress after early stop:** normal skin ends at "Прашање 3 од 16" – that's expected.
8. **`combination` and `unsure` skin always get the Basic routine** – no set uses them. The client
   confirmed this (`BASIC_ROUTINE.who`).
9. **Age labels overlap** ("14-20" and "20–29" both contain 20). Client data – we keep it.
10. **`mustNot: ["under14"]` in sets 3 & 4 is effectively a safety net** – any under-14 customer
    who fits set 3/4 already fits set 1/2 first. Harmless; we implement it exactly as written.
11. **Missing answers in test cases** (e.g. no `afterWash` in tests 4–6) – `getFlags` must not crash
    on `undefined`. Hence `answers.problems || []`.
12. **Same word, two places:** `acne` is both a question id and a value inside `problems`. Easy to
    mix up – the flag `anyAcne` uses both.
13. **`products.json` is not needed** – it duplicates `products.js`.
14. **This computer has no Git (and no Node.js) installed.** `/commit` and the Netlify-from-GitHub
    deploy need Git. You'll need to install Git (git-scm.com) before the first commit, or use your
    school computer. Node is not needed.
15. **Portfolio link:** the spec says link `app.html` from your portfolio – your portfolio project is
    not in this folder, so we'll handle that in the last step.
16. **AI Usage Report:** the spec asks you to log what AI helped with. Tell me if you want a
    `ai-usage.md` file here to fill in as we go.

---

## 10. Original Extra Feature: "Вашиот профил на кожа" + "Зошто ми го препорачувате овој производ?"

We will build this in Step 6 (after the core app and all 14 tests work):

### Part A – "Вашиот профил на кожа" (Your Skin Profile)
Shown on the result screen right above the recommended routine:
- **Skin type:** translated directly from `answers.skinType` (Нормална, Сува, Масна, Комбинирана, Не сте сигурни).
- **Characteristics (tags/chips):** built only from the customer's answers and `getFlags(answers)`, for example:
  - `tight` → Затегнатост по миење
  - `sensitive` → Чувствителна кожа
  - `pores` → Проширени пори
  - `blackheads` → Затнати пори и црнки
  - `peeling` → Сувост и лупење
  - `spots` → Дамки / флеки
  - `anyAcne` → Акни и неправилности
  - `dehydration` (if `'constantly'` or `'winter'` or `'after-washing'`, or `problems` includes `'dehydrated'`) → Дехидрирана кожа
- For normal skin (early stop), it shows a short profile: skin type **"Нормална"** and a note that no extra questions were needed.

### Part B – Interactive "Зошто ми го препорачувате овој производ?"
On each product card, a small button **"Зошто ми го препорачувате овој производ?"** toggles a hidden explanation box open/closed:
- Built strictly from `routine.id`, the matched set's `needs` flags in `rules.js`, and the customer's answers — **never** invented product benefits or medical claims.
- For Sets 1–6: explains that this product is part of the Pura Perla routine set matched to the customer's exact characteristics (listing the Macedonian labels of the matched `needs` flags, e.g. *масна кожа, проширени пори, црнки, кратка рутина*).
- For Basic Routine (`'basic'`):
  - if `skinType === 'normal'`: explains it is part of the Basic routine chosen by Pura Perla for normal skin.
  - otherwise: explains it is part of the Basic routine chosen by Pura Perla as a balanced starting routine for their combination of answers.

---

## 11. Progress & Next Step

- ✅ **Step 1 done:** `app.html`, `styles.css`, `app.js` (welcome screen with `start()`).
- **Next:** **Step 2a** – show the first question from `QUESTIONS` when the user clicks **"Започни"**.
