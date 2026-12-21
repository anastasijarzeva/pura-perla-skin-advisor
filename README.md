# Pura Perla – Clean Skin Ritual Advisor

A mobile-friendly skincare routine advisor built with plain HTML, CSS, and JavaScript for **Pura Perla** (`puraperla.mk`, natural handmade cosmetics from Skopje).

**Live URL:** `[Add your Netlify URL here after deployment]`

## What the app does

Customers answer Pura Perla's 16-question skin questionnaire one question at a time (in Macedonian) and receive:

- **Вашиот профил на кожа** — a personalized skin profile summarizing their skin type and characteristics based strictly on their answers.
- **Вашиот ритуал за нега** — a skincare routine of real Pura Perla products with orientation prices, availability badges (`На залиха` / `Нема на залиха`), interactive **„Зошто ви го препорачуваме?“** explanations, direct links to `puraperla.mk`, and the required disclaimer.

Answers stay only in the browser while the page is open and are never saved or sent anywhere.

## How the routine logic works

1. If the customer selects **Нормална** (`normal`) on Question 3 (`skinType`), the questionnaire stops early and returns `BASIC_ROUTINE` (`GLOWY SKIN SERUM` + `THE ULTIMATE HYALURONIC MOISTURIZER`).
2. Otherwise, `getFlags(answers)` converts the customer's answers into the 15 `true`/`false` flags defined in `rules.js`.
3. `getRoutine(answers)` checks `ROUTINE_SETS` in exact order (`1, 2, 3, 4, 6, 5`) using `find()`, `every()`, and `some()` to pick the first set where every `needs` flag is `true` and every `mustNot` flag is `false`.
4. If no set matches, `getRoutine(answers)` falls back to `BASIC_ROUTINE`.
5. The selected product IDs are mapped to real product objects from `PRODUCTS` (`products.js`) and returned as `{ id, products, missing, needs }`.

## Running locally

No build tools, npm packages, or server are required:

1. Double-click `app.html` to open it in Chrome or Edge.
2. To verify the routine logic, press **F12 → Console** and run:
   ```js
   runTests(getRoutine)
   ```
   All **14 of 14** test cases should pass.

## Project files

| File | Purpose |
|---|---|
| `app.html` | Semantic page layout, official Pura Perla logo, navigation, footer, and script load order |
| `styles.css` | Luxury minimalist, mobile-first design (360 px phone, tablet, and desktop) |
| `app.js` | Welcome screen, 16-question flow, `getFlags()`, `getRoutine()`, Skin Profile, and result cards |
| `plan.md` | Project plan, wireframe, and implementation steps |
| `products.js` | Client product catalogue (`PRODUCTS`, unmodified starter-kit file) |
| `questions.js` | Client questionnaire (`QUESTIONS`, unmodified starter-kit file) |
| `rules.js` | Client decision matrix (`FLAGS`, `ROUTINE_SETS`, `BASIC_ROUTINE`, unmodified starter-kit file) |
| `test-cases.js` | 14 test cases and `runTests()` (unmodified starter-kit file) |
| `data.js` | Optional sample weather data (unmodified starter-kit file) |

## Preparing for GitHub & Netlify deployment

1. Install Git (if not already installed on this computer) and initialize or copy these files into your portfolio GitHub repository.
2. Link `app.html` from your portfolio navigation menu.
3. Commit your files and push to GitHub.
4. In **Netlify**, choose **Add new site → Import an existing project**, connect your GitHub repository, leave the build command empty, set the publish directory to `.` (or your portfolio root), and deploy.
5. Paste the live Netlify URL at the top of this `README.md` and test the live link on a phone.
