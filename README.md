# SecureCheck — Password Strength Analyzer

**SecureCheck** is a modern, zero-knowledge, client-side cybersecurity web application that analyzes passwords in real time, identifies structural weaknesses and common breached patterns, projects brute-force crack resistance, and generates cryptographically secure passwords and passphrases directly in the browser.

Built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES2022+)** — zero external JS dependencies, zero backend required, and zero password storage or network transmission.

---

## Key Features

### 1. Real-Time Password Analyzer
- Show/hide password toggle (`aria-pressed`) and instant **Clear** button.
- Live keystroke analysis covering:
  - Password length & unique character ratio
  - Uppercase letters (`A–Z`), lowercase letters (`a–z`), numbers (`0–9`), and special symbols
  - Consecutive repeated characters & repeated multi-character substrings
  - Alphabetical sequences (`abc`, `cba`), numerical sequences (`123`, `321`), and keyboard walks (`qwerty`, `asdf`, `zxcv`)
  - Local common-password corpus check with **leetspeak normalization** (e.g., `P@ssw0rd123!` → `password`) and season/word + year detection
- One-click **Demo Samples** for quick classroom/project demonstrations (`Common`, `Pattern`, `Medium`, `Strong`, `Very Strong`).

### 2. Dynamic Password Strength Meter (0 – 100)
- Semantic circular **progress ring** and horizontal **progress bar** built on native `<progress>`.
- Five color-coded classification tiers:
  - `0 – 19`: **Very Weak**
  - `20 – 39`: **Weak**
  - `40 – 59`: **Medium**
  - `60 – 79`: **Strong**
  - `80 – 100`: **Very Strong**
- Effective entropy calculation (bits) adjusted for pattern and dictionary penalties.

### 3. Intelligent Password Improvement Engine
- Prioritized weakness diagnostics and tailored hardening recommendations based on the exact deficiencies detected.
- One-click jump to **Generate Stronger Replacement**.

### 4. Cryptographically Secure Password Generator
- Dual generation modes:
  - **Random Password Mode**: Adjustable length (`8–64` chars), quick length presets (`12`, `16`, `24`, `32`), toggles for uppercase, lowercase, numbers, special characters, and optional exclusion of ambiguous characters (`O, 0, I, l, 1`).
  - **Diceware Passphrase Mode**: 3–8 random words with capitalization, separator selection, and optional random number suffix.
- Uses `window.crypto.getRandomValues()` with **rejection sampling** (unbiased modulo) and **Fisher-Yates shuffling**. Never uses `Math.random()`.
- One-click **Copy** button (with fallback) and **Analyze This Password →** integration.

### 5. Live Analysis Report
- Displays password length, strength score, tier rating, effective entropy, character composition breakdown bar + counts/percentages, and crack-time estimates for both fast GPU hashing (`100B/s`) and slow salted hashing (`10k/s`).
- **Copy Report**, **Download .TXT**, and **Download JSON** export sanitized reports that **never** include the actual password.

### 6. Security Tips & Hygiene Self-Check
- Filterable cybersecurity cards covering Password Protection, Password Reuse, 2FA/MFA, Password Managers, Avoiding Personal Information, and NIST SP 800-63B length guidance.
- Interactive 5-point **Personal Security Hygiene Check** (never saved).

### 7. Navigation & Design
- Sticky glassmorphism navigation (`Home`, `Password Analyzer`, `Password Generator`, `Security Tips`, `About`) with active scroll-spy and responsive mobile drawer menu.
- Black & dark charcoal theme with neon green (`#00ff88`) and electric blue (`#00b4ff`) accents, accessible `:focus-visible` outlines, and `prefers-reduced-motion` support.

---

## Security & Privacy Architecture

| Control | Implementation |
| --- | --- |
| **No Network Exfiltration** | Meta Content Security Policy enforces `connect-src 'none'` and `form-action 'none'`. |
| **No Persistence** | Zero use of `localStorage`, `sessionStorage`, cookies, or IndexedDB. |
| **No Console Leaks** | Zero `console.log`, `console.warn`, or `console.error` calls on passwords or generated secrets. |
| **Safe Browser Input** | `autocomplete="new-password"`, `spellcheck="false"`, `autocapitalize="off"`, `autocorrect="off"`. |
| **CSPRNG Generation** | Rejection-sampled `window.crypto.getRandomValues()` + Fisher-Yates shuffle. |
| **Sanitized Exports** | Copied and downloaded reports omit the raw password string completely. |

---

## Project Structure

```text
SecureCheck 2/
├── index.html          # Semantic HTML5 application structure & strict CSP
├── style.css           # Dark glassmorphism design system & responsive layouts
├── script.js           # Local analysis engine, CSPRNG generator & UI logic
├── README.md           # Documentation & startup guide
└── assets/
    ├── favicon.svg     # SecureCheck shield browser favicon
    └── logo.svg        # SecureCheck brand mark
```

---

## How to Run Locally

You can open `index.html` directly in a modern browser, **or** serve it over `http://localhost` so the modern Async Clipboard API (`navigator.clipboard.writeText()`) runs in a secure context:

### Option 1: Using Node.js (npx)
```bash
npx --yes serve . -l 5500
```
Then open: `http://localhost:5500`

### Option 2: Using Python 3
```bash
python -m http.server 5500
```
Then open: `http://localhost:5500`

### Option 3: VS Code Live Server
Open the folder in VS Code, right-click `index.html`, and choose **Open with Live Server**.

---

## Verification Notes

- Check **DevTools → Network** while typing passwords to confirm **0 bytes** are sent externally.
- Check **DevTools → Application → Storage** to confirm `localStorage` and `sessionStorage` remain empty.
- Check **DevTools → Console** to confirm zero password logs and zero runtime errors.
- Note on CSP & Google Fonts: The application uses a crisp system fallback font stack (`Inter` / `JetBrains Mono` fallbacks) and works completely offline even if external font loading is blocked.
