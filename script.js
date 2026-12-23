/* =====================================================================
   SECURECHECK — Password Strength Analyzer & CSPRNG Generator
   Zero-Knowledge • Client-Side Only • No Storage • No Logging
   ===================================================================== */

(() => {
  'use strict';

  // Enable progressive reveal animations only when JS runs
  document.documentElement.classList.add('js-animate');

  // ==================== Curated Local Data ====================
  const COMMON_PASSWORDS = new Set([
    'password', 'password1', 'password123', 'passw0rd', 'p@ssword', 'p@ssw0rd',
    '123456', '1234567', '12345678', '123456789', '1234567890', '12345', '1234',
    '123123', '111111', '000000', '654321', '987654321', '112233', '121212',
    'qwerty', 'qwertyuiop', 'qwerty123', 'qwerty1', 'qazwsx', '1q2w3e4r', '1qaz2wsx',
    'asdfgh', 'asdfghjkl', 'zxcvbn', 'zxcvbnm', 'azerty', 'admin', 'admin123',
    'administrator', 'root', 'toor', 'letmein', 'welcome', 'welcome1', 'welcome123',
    'iloveyou', 'love', 'lovely', 'monkey', 'dragon', 'master', 'shadow', 'sunshine',
    'princess', 'football', 'baseball', 'soccer', 'basketball', 'batman', 'superman',
    'spiderman', 'starwars', 'naruto', 'pokemon', 'trustno1', 'freedom', 'michael',
    'jennifer', 'jessica', 'ashley', 'jordan', 'daniel', 'robert', 'thomas', 'charlie',
    'buster', 'harley', 'ginger', 'bailey', 'cookie', 'pepper', 'maggie', 'cheese',
    'coffee', 'pizza', 'matrix', 'hacker', 'cyber', 'security', 'secure', 'secret',
    'pass', 'passwd', 'pass123', 'login', 'guest', 'test', 'testing', 'demo',
    'changeme', 'default', 'abc123', 'abcd1234', 'a1b2c3d4', 'alpha', 'beta',
    'summer', 'winter', 'spring', 'autumn', 'fall', 'monday', 'friday', 'sunday',
    'january', 'february', 'march', 'april', 'august', 'october', 'november', 'december',
    'india', 'india123', 'london', 'paris', 'tokyo', 'newyork', 'access', 'adobe123',
    'photoshop', 'computer', 'internet', 'network', 'server', 'system', 'oracle',
    'microsoft', 'google', 'apple', 'samsung', 'netflix', 'spotify', 'discord',
    'killer', 'hunter', 'soccer1', 'hockey', 'tennis', 'cricket', 'golden', 'silver',
    'diamond', 'phoenix', 'thunder', 'tigers', 'eagles', 'warriors', 'legend',
    'flower', 'purple', 'orange', 'yellow', 'whatever', 'nothing', 'anything',
    'mustang', 'camaro', 'corvette', 'ferrari', 'yamaha', 'honda', 'suzuki',
    'ninja', 'ranger', 'sniper', 'knight', 'angel', 'heaven', 'winner', 'lucky',
    'money', 'dollar', 'forever', 'friends', 'family', 'school', 'college', 'student'
  ]);

  const SEASON_AND_MONTH_WORDS = [
    'spring', 'summer', 'autumn', 'fall', 'winter',
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
    'password', 'welcome', 'admin', 'qwerty', 'secret', 'login', 'secure'
  ];

  const KEYBOARD_ROWS = [
    'qwertyuiop',
    'asdfghjkl',
    'zxcvbnm',
    '1234567890',
    '!@#$%^&*()',
    '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p',
    'qazwsxedcrfvtgbyhnujmikolp'
  ];

  const CHAR_POOLS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?'
  };

  const AMBIGUOUS_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I']);

  const PASSPHRASE_WORDS = [
    'anchor', 'arctic', 'armor', 'atlas', 'aurora', 'badge', 'beacon', 'binary',
    'bison', 'blade', 'blizzard', 'bolt', 'breeze', 'bridge', 'bronze', 'canyon',
    'carbon', 'castle', 'cedar', 'cipher', 'citadel', 'cobalt', 'comet', 'compass',
    'copper', 'coral', 'cosmos', 'crater', 'crest', 'crimson', 'crown', 'crystal',
    'current', 'dagger', 'delta', 'desert', 'drift', 'dynamo', 'eclipse', 'ember',
    'emerald', 'engine', 'falcon', 'fathom', 'fjord', 'flame', 'flint', 'forest',
    'forge', 'fortress', 'fossil', 'frost', 'galaxy', 'garnet', 'geyser', 'glacier',
    'granite', 'gravity', 'griffin', 'harbor', 'hawk', 'helix', 'horizon', 'hunter',
    'indigo', 'island', 'ivory', 'jacket', 'jaguar', 'jasper', 'jester', 'juniper',
    'kernel', 'kinetic', 'knight', 'kraken', 'lagoon', 'lantern', 'laser', 'laurel',
    'ledger', 'legend', 'lichen', 'lizard', 'lotus', 'magnet', 'mantis', 'marble',
    'marine', 'meadow', 'meteor', 'mirror', 'monarch', 'monsoon', 'mosaic', 'nebula',
    'nectar', 'nickel', 'nimble', 'nomad', 'nova', 'obsidian', 'ocean', 'onyx',
    'opal', 'oracle', 'orbit', 'orchid', 'osprey', 'oxygen', 'palace', 'panther',
    'pebble', 'pelican', 'pepper', 'phantom', 'photon', 'pioneer', 'planet', 'plasma',
    'portal', 'prism', 'pulse', 'python', 'quartz', 'quiver', 'radar', 'raven',
    'reactor', 'reef', 'relic', 'ridge', 'ripple', 'river', 'rocket', 'saffron',
    'sapphire', 'saturn', 'scarlet', 'scepter', 'sector', 'shadow', 'shield', 'signal',
    'silver', 'siren', 'socket', 'solstice', 'sonar', 'spark', 'specter', 'sphere',
    'spiral', 'spruce', 'strata', 'summit', 'surge', 'switch', 'talon', 'tempest',
    'thistle', 'thunder', 'tiger', 'timber', 'titanium', 'token', 'torrent', 'tower',
    'tundra', 'turbine', 'umber', 'valiant', 'valley', 'vector', 'velvet', 'vertex',
    'vessel', 'vortex', 'walrus', 'warden', 'willow', 'wizard', 'zenith', 'zephyr'
  ];

  const LEET_MAP = {
    '@': 'a', '4': 'a', '8': 'b', '3': 'e', '1': 'i', '!': 'i',
    '|': 'l', '0': 'o', '$': 's', '5': 's', '7': 't', '+': 't',
    '9': 'g', '2': 'z'
  };

  // ==================== DOM Elements ====================
  const dom = {
    menuToggle: document.getElementById('menu-toggle'),
    mainNav: document.getElementById('main-nav'),
    navLinks: Array.from(document.querySelectorAll('.nav-link')),

    analyzerForm: document.getElementById('analyzer-form'),
    passwordInput: document.getElementById('password-input'),
    toggleVisibility: document.getElementById('toggle-visibility'),
    clearPassword: document.getElementById('clear-password'),
    lengthBadge: document.getElementById('length-badge'),
    presetChips: Array.from(document.querySelectorAll('.preset-chip')),

    strengthDashboard: document.getElementById('strength-dashboard'),
    scoreRing: document.getElementById('score-ring'),
    scoreValue: document.getElementById('score-value'),
    strengthBar: document.getElementById('strength-bar'),
    strengthLabel: document.getElementById('strength-label'),
    entropyValue: document.getElementById('entropy-value'),
    strengthAnnouncement: document.getElementById('strength-announcement'),

    checksList: document.getElementById('checks-list'),
    weaknessList: document.getElementById('weakness-list'),
    suggestionList: document.getElementById('suggestion-list'),
    jumpToGenerator: document.getElementById('jump-to-generator'),

    reportStatus: document.getElementById('report-status'),
    reportLength: document.getElementById('report-length'),
    reportScore: document.getElementById('report-score'),
    reportRating: document.getElementById('report-rating'),
    reportEntropy: document.getElementById('report-entropy'),
    reportCrackFast: document.getElementById('report-crack-fast'),
    reportCrackSlow: document.getElementById('report-crack-slow'),
    reportCharset: document.getElementById('report-charset'),
    segUpper: document.getElementById('seg-upper'),
    segLower: document.getElementById('seg-lower'),
    segNum: document.getElementById('seg-num'),
    segSym: document.getElementById('seg-sym'),
    segOther: document.getElementById('seg-other'),
    countUpper: document.getElementById('count-upper'),
    countLower: document.getElementById('count-lower'),
    countNum: document.getElementById('count-num'),
    countSym: document.getElementById('count-sym'),
    reportRecommendations: document.getElementById('report-recommendations'),
    reportSummarySource: document.getElementById('report-summary-source'),
    downloadReportBtn: document.getElementById('download-report-btn'),
    downloadJsonBtn: document.getElementById('download-json-btn'),

    tabRandom: document.getElementById('tab-random'),
    tabPassphrase: document.getElementById('tab-passphrase'),
    panelRandom: document.getElementById('panel-random'),
    panelPassphrase: document.getElementById('panel-passphrase'),
    generatedOutput: document.getElementById('generated-output'),
    regenerateBtn: document.getElementById('regenerate-btn'),
    genTierBadge: document.getElementById('gen-tier-badge'),
    genEntropy: document.getElementById('gen-entropy'),
    genCrack: document.getElementById('gen-crack'),
    genWarning: document.getElementById('gen-warning'),
    sendToAnalyzerBtn: document.getElementById('send-to-analyzer-btn'),

    lengthSlider: document.getElementById('length-slider'),
    lengthOutput: document.getElementById('length-output'),
    lengthPills: Array.from(document.querySelectorAll('.length-pill')),
    optUpper: document.getElementById('opt-upper'),
    optLower: document.getElementById('opt-lower'),
    optNumbers: document.getElementById('opt-numbers'),
    optSymbols: document.getElementById('opt-symbols'),
    optAmbiguous: document.getElementById('opt-ambiguous'),

    wordsSlider: document.getElementById('words-slider'),
    wordsOutput: document.getElementById('words-output'),
    optCapitalize: document.getElementById('opt-capitalize'),
    optPassNum: document.getElementById('opt-pass-num'),
    separatorSelect: document.getElementById('separator-select'),

    filterBtns: Array.from(document.querySelectorAll('.filter-btn')),
    tipCards: Array.from(document.querySelectorAll('.tip-card')),
    hygieneChecks: Array.from(document.querySelectorAll('.hygiene-check')),
    hygieneScore: document.getElementById('hygiene-score'),
    hygieneMessage: document.getElementById('hygiene-message')
  };

  let latestReport = null;
  let generatorMode = 'random';
  let lastAnnouncedTier = '';

  // ==================== CSPRNG Helpers (No Math.random) ====================
  function hasWebCrypto() {
    return typeof window.crypto !== 'undefined' && typeof window.crypto.getRandomValues === 'function';
  }

  /**
   * Returns a cryptographically secure, unbiased integer in [0, max).
   * Uses rejection sampling to eliminate modulo bias.
   */
  function secureRandomInt(max) {
    if (!Number.isInteger(max) || max <= 0) {
      throw new Error('Invalid upper bound for secureRandomInt');
    }
    if (!hasWebCrypto()) {
      throw new Error('Web Crypto API is unavailable in this browser.');
    }
    const uint32Max = 0x100000000;
    const limit = Math.floor(uint32Max / max) * max;
    const buf = new Uint32Array(1);
    let value;
    do {
      window.crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }

  /**
   * Shuffles an array in-place using Fisher-Yates + CSPRNG.
   */
  function secureShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = secureRandomInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // ==================== Pattern Detection Helpers ====================
  function normalizeLeet(str) {
    let out = '';
    for (const ch of str.toLowerCase()) {
      out += Object.prototype.hasOwnProperty.call(LEET_MAP, ch) ? LEET_MAP[ch] : ch;
    }
    return out;
  }

  function detectRepeatedChars(pw) {
    const consecutiveMatch = pw.match(/(.)\1{2,}/g);
    const hasConsecutive = Boolean(consecutiveMatch);
    let maxRun = 1;
    let currentRun = 1;
    for (let i = 1; i < pw.length; i += 1) {
      if (pw[i] === pw[i - 1]) {
        currentRun += 1;
        if (currentRun > maxRun) maxRun = currentRun;
      } else {
        currentRun = 1;
      }
    }

    // Repeated substring of length >= 2 (e.g. "abab", "123123")
    const hasRepeatedChunk = pw.length >= 4 && /(.{2,})\1+/i.test(pw);

    return {
      found: hasConsecutive || hasRepeatedChunk,
      hasConsecutive,
      hasRepeatedChunk,
      maxRun
    };
  }

  function detectSequences(pw) {
    const lower = pw.toLowerCase();
    let hasAlphaSeq = false;
    let hasNumSeq = false;
    let hasKeyboardWalk = false;

    // Alphabetical or numerical ascending/descending runs of length >= 3
    for (let i = 0; i <= lower.length - 3; i += 1) {
      const a = lower.charCodeAt(i);
      const b = lower.charCodeAt(i + 1);
      const c = lower.charCodeAt(i + 2);

      const d1 = b - a;
      const d2 = c - b;

      if ((d1 === 1 && d2 === 1) || (d1 === -1 && d2 === -1)) {
        const isLetters = a >= 97 && a <= 122 && b >= 97 && b <= 122 && c >= 97 && c <= 122;
        const isDigits = a >= 48 && a <= 57 && b >= 48 && b <= 57 && c >= 48 && c <= 57;
        if (isLetters) hasAlphaSeq = true;
        if (isDigits) hasNumSeq = true;
      }
    }

    // Keyboard walks of length >= 4 (forward or reverse)
    if (lower.length >= 4) {
      for (const row of KEYBOARD_ROWS) {
        const revRow = row.split('').reverse().join('');
        for (let i = 0; i <= lower.length - 4; i += 1) {
          const slice = lower.slice(i, i + 4);
          if (row.includes(slice) || revRow.includes(slice)) {
            hasKeyboardWalk = true;
            break;
          }
        }
        if (hasKeyboardWalk) break;
      }
    }

    return {
      found: hasAlphaSeq || hasNumSeq || hasKeyboardWalk,
      hasAlphaSeq,
      hasNumSeq,
      hasKeyboardWalk
    };
  }

  function detectCommonPassword(pw) {
    const lower = pw.toLowerCase();
    const trimmed = lower.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
    const leet = normalizeLeet(pw);
    const leetTrimmed = normalizeLeet(trimmed);
    const strippedAlpha = leetTrimmed.replace(/[^a-z]/g, '');
    const alphaOnlyNoBang = normalizeLeet(lower.replace(/!/g, '')).replace(/[^a-z]/g, '');

    if (COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(trimmed)) {
      return { found: true, kind: 'exact' };
    }
    if (COMMON_PASSWORDS.has(leet) || COMMON_PASSWORDS.has(leetTrimmed)) {
      return { found: true, kind: 'leet' };
    }
    if (
      (strippedAlpha.length >= 4 && COMMON_PASSWORDS.has(strippedAlpha)) ||
      (alphaOnlyNoBang.length >= 4 && COMMON_PASSWORDS.has(alphaOnlyNoBang))
    ) {
      const baseLen = Math.max(strippedAlpha.length, alphaOnlyNoBang.length);
      // e.g. "P@ssw0rd2025!" or "welcome_123"
      if (pw.length <= baseLen + 6) {
        return { found: true, kind: 'variant' };
      }
    }

    // Common word + year pattern (e.g. Summer2026)
    const hasYearPattern = /(19\d{2}|20\d{2})/.test(pw);
    if (hasYearPattern) {
      for (const word of SEASON_AND_MONTH_WORDS) {
        if (
          (strippedAlpha.includes(word) || alphaOnlyNoBang.includes(word)) &&
          pw.length <= 16
        ) {
          return { found: true, kind: 'word-year' };
        }
      }
    }

    return { found: false, kind: 'none', hasYearPattern };
  }

  // ==================== Entropy & Crack-Time Model ====================
  function formatCrackTime(seconds) {
    if (!Number.isFinite(seconds) || seconds > 3.15576e16) {
      return 'Millions of centuries+';
    }
    if (seconds < 0.001) return 'Instant (< 1 ms)';
    if (seconds < 1) return 'Instant (< 1 second)';
    if (seconds < 60) {
      const s = Math.round(seconds);
      return `${s} ${s === 1 ? 'second' : 'seconds'}`;
    }
    const minutes = seconds / 60;
    if (minutes < 60) {
      const m = Math.round(minutes);
      return `${m} ${m === 1 ? 'minute' : 'minutes'}`;
    }
    const hours = minutes / 60;
    if (hours < 24) {
      const h = Math.round(hours);
      return `${h} ${h === 1 ? 'hour' : 'hours'}`;
    }
    const days = hours / 24;
    if (days < 30) {
      const d = Math.round(days);
      return `${d} ${d === 1 ? 'day' : 'days'}`;
    }
    const months = days / 30.44;
    if (months < 12) {
      const mo = Math.round(months);
      return `${mo} ${mo === 1 ? 'month' : 'months'}`;
    }
    const years = days / 365.25;
    if (years < 1000) {
      const y = Math.round(years);
      return `${y} ${y === 1 ? 'year' : 'years'}`;
    }
    if (years < 1e6) return `${(years / 1000).toFixed(1)} thousand years`;
    if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
    if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
    return `${(years / 1e12).toFixed(1)} trillion+ years`;
  }

  function classifyScore(score) {
    if (score < 20) return { key: 'very-weak', label: 'Very Weak' };
    if (score < 40) return { key: 'weak', label: 'Weak' };
    if (score < 60) return { key: 'medium', label: 'Medium' };
    if (score < 80) return { key: 'strong', label: 'Strong' };
    return { key: 'very-strong', label: 'Very Strong' };
  }

  // ==================== Core Password Analyzer ====================
  function analyzePassword(pw) {
    if (!pw || pw.length === 0) {
      return null;
    }

    const chars = Array.from(pw);
    const length = chars.length;

    let upper = 0;
    let lower = 0;
    let numbers = 0;
    let symbols = 0;
    let other = 0;

    for (const ch of chars) {
      if (ch >= 'A' && ch <= 'Z') upper += 1;
      else if (ch >= 'a' && ch <= 'z') lower += 1;
      else if (ch >= '0' && ch <= '9') numbers += 1;
      else if (ch.charCodeAt(0) <= 126 && ch.charCodeAt(0) >= 32) symbols += 1;
      else other += 1;
    }

    const uniqueCount = new Set(chars).size;
    const uniquenessRatio = uniqueCount / length;

    let charsetSize = 0;
    if (upper > 0) charsetSize += 26;
    if (lower > 0) charsetSize += 26;
    if (numbers > 0) charsetSize += 10;
    if (symbols > 0) charsetSize += 33;
    if (other > 0) charsetSize += 64;

    const classCount = [upper > 0, lower > 0, numbers > 0, symbols > 0].filter(Boolean).length;

    const repeats = detectRepeatedChars(pw);
    const sequences = detectSequences(pw);
    const common = detectCommonPassword(pw);

    // Entropy estimate (adjusted for predictable patterns)
    let entropy = charsetSize > 0 ? length * Math.log2(charsetSize) : 0;

    if (common.found) {
      if (common.kind === 'exact') entropy = Math.min(entropy, 12);
      else if (common.kind === 'leet') entropy = Math.min(entropy, 18);
      else entropy = Math.min(entropy, 26);
    }
    if (repeats.hasConsecutive) entropy *= 0.82;
    if (repeats.hasRepeatedChunk) entropy *= 0.8;
    if (sequences.hasAlphaSeq || sequences.hasNumSeq) entropy *= 0.84;
    if (sequences.hasKeyboardWalk) entropy *= 0.78;
    if (uniquenessRatio < 0.65 && length >= 6) entropy *= 0.85;
    entropy = Math.max(0, Number(entropy.toFixed(1)));

    // Average search space time: 2^(entropy - 1) guesses
    const avgGuesses = Math.pow(2, Math.max(0, entropy - 1));
    const crackFast = formatCrackTime(avgGuesses / 1e11); // 100B/s fast GPU
    const crackSlow = formatCrackTime(avgGuesses / 1e4);  // 10k/s bcrypt/Argon2

    // Scoring Model (0 - 100)
    let score = 0;

    // 1. Length points (up to 45)
    if (length >= 16) score += 45;
    else if (length >= 14) score += 40;
    else if (length >= 12) score += 34;
    else if (length >= 10) score += 26;
    else if (length >= 8) score += 18;
    else score += Math.max(2, length * 2);

    // 2. Character class diversity (up to 35)
    score += classCount * 6.5; // up to 26
    if (classCount === 4) score += 9;
    else if (classCount === 3) score += 5;

    // 3. Entropy & uniqueness bonus (up to 20)
    const entropyBonus = Math.min(12, entropy / 7.5);
    const uniqueBonus = Math.min(8, uniquenessRatio * 8);
    score += entropyBonus + uniqueBonus;

    // Penalties
    const weaknesses = [];
    const suggestions = [];

    if (length < 8) {
      score -= 18;
      weaknesses.push({ sev: 'high', text: `Very short password (${length} characters) — vulnerable to instant brute-force.` });
      suggestions.push({ sev: 'high', text: 'Increase length to at least 12–16 characters (every extra character multiplies crack time).' });
    } else if (length < 12) {
      score -= 6;
      weaknesses.push({ sev: 'medium', text: `Length (${length} chars) is below the modern 12+ character baseline.` });
      suggestions.push({ sev: 'medium', text: 'Extend to 12–16+ characters or switch to a 4–6 word random passphrase.' });
    }

    if (upper === 0) {
      weaknesses.push({ sev: 'medium', text: 'Missing uppercase letters (A–Z).' });
      suggestions.push({ sev: 'info', text: 'Add uppercase letters distributed naturally — not only at the start.' });
    }
    if (lower === 0) {
      weaknesses.push({ sev: 'medium', text: 'Missing lowercase letters (a–z).' });
      suggestions.push({ sev: 'info', text: 'Include lowercase letters to widen the character search space.' });
    }
    if (numbers === 0) {
      weaknesses.push({ sev: 'medium', text: 'Missing numeric digits (0–9).' });
      suggestions.push({ sev: 'info', text: 'Mix unpredictable digits inside the password rather than appending years.' });
    }
    if (symbols === 0) {
      weaknesses.push({ sev: 'medium', text: 'Missing special characters (!@#$%^&*...).' });
      suggestions.push({ sev: 'info', text: 'Add special symbols to raise character pool size from 62 to 95.' });
    }

    if (repeats.hasConsecutive) {
      score -= Math.min(16, 6 + repeats.maxRun * 2);
      weaknesses.push({ sev: 'high', text: `Contains ${repeats.maxRun} repeated consecutive characters.` });
      suggestions.push({ sev: 'medium', text: 'Break up repeated character runs with varied, unpredictable characters.' });
    }
    if (repeats.hasRepeatedChunk) {
      score -= 10;
      weaknesses.push({ sev: 'medium', text: 'Contains a repeated multi-character pattern.' });
      suggestions.push({ sev: 'medium', text: 'Avoid repeating the same syllable, digit group, or word twice.' });
    }

    if (sequences.hasAlphaSeq) {
      score -= 12;
      weaknesses.push({ sev: 'high', text: 'Contains an alphabetical sequence (e.g., abc or cba).' });
      suggestions.push({ sev: 'medium', text: 'Replace sequential letters with random characters.' });
    }
    if (sequences.hasNumSeq) {
      score -= 12;
      weaknesses.push({ sev: 'high', text: 'Contains a sequential numeric run (e.g., 123 or 321).' });
      suggestions.push({ sev: 'medium', text: 'Avoid consecutive digits; use CSPRNG-generated numbers instead.' });
    }
    if (sequences.hasKeyboardWalk) {
      score -= 15;
      weaknesses.push({ sev: 'high', text: 'Contains a predictable keyboard-row walk pattern.' });
      suggestions.push({ sev: 'high', text: 'Eliminate adjacent keyboard patterns — cracking dictionaries test these early.' });
    }

    if (common.found) {
      if (common.kind === 'exact') {
        score = Math.min(score, 12);
        weaknesses.unshift({ sev: 'high', text: 'Matches a widely breached common password.' });
        suggestions.unshift({ sev: 'high', text: 'Replace immediately — attackers test exact common passwords within milliseconds.' });
      } else if (common.kind === 'leet') {
        score = Math.min(score, 22);
        weaknesses.unshift({ sev: 'high', text: 'Matches a common password using leetspeak substitutions (e.g., @ for a, 0 for o).' });
        suggestions.unshift({ sev: 'high', text: 'Avoid predictable symbol swaps; modern hashcat rules reverse leetspeak automatically.' });
      } else if (common.kind === 'variant') {
        score = Math.min(score, 32);
        weaknesses.unshift({ sev: 'high', text: 'Built around a known common word with simple additions.' });
        suggestions.unshift({ sev: 'high', text: 'Use unrelated random words or a fully random password instead of modifying a common word.' });
      } else if (common.kind === 'word-year') {
        score = Math.min(score, 38);
        weaknesses.unshift({ sev: 'high', text: 'Matches a predictable word/season + year pattern.' });
        suggestions.unshift({ sev: 'high', text: 'Remove dates and calendar words; attackers routinely combine them in targeted wordlists.' });
      }
    } else if (common.hasYearPattern && length <= 14) {
      score -= 8;
      weaknesses.push({ sev: 'medium', text: 'Contains a 4-digit year-like number sequence.' });
      suggestions.push({ sev: 'info', text: 'Avoid birth years, graduation years, or current calendar years.' });
    }

    if (length >= 8 && uniquenessRatio < 0.55) {
      score -= 10;
      weaknesses.push({ sev: 'medium', text: 'Low character variety — too few unique characters for its length.' });
      suggestions.push({ sev: 'medium', text: 'Increase the diversity of unique characters across the password.' });
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    const tier = classifyScore(score);

    // Positive feedback when strong
    if (weaknesses.length === 0) {
      weaknesses.push({ sev: 'good', text: 'No common passwords, repeated runs, or predictable keyboard sequences detected.' });
    }
    if (suggestions.length === 0) {
      suggestions.push({ sev: 'good', text: 'Strong candidate! Store it uniquely in a password manager and enable 2FA/MFA.' });
      if (length < 16) {
        suggestions.push({ sev: 'info', text: 'Optional upgrade: extending to 16–20+ characters adds even larger future-proof margin.' });
      }
    }

    return {
      length,
      counts: { upper, lower, numbers, symbols, other },
      charsetSize,
      classCount,
      uniqueCount,
      entropy,
      crackFast,
      crackSlow,
      score,
      tier,
      checks: {
        length: length >= 12,
        uppercase: upper > 0,
        lowercase: lower > 0,
        numbers: numbers > 0,
        symbols: symbols > 0,
        repeats: !repeats.found,
        sequences: !sequences.found,
        common: !common.found
      },
      weaknesses,
      suggestions
    };
  }

  // ==================== UI Rendering: Analyzer & Report ====================
  function setCheckItem(key, state, note) {
    const item = dom.checksList.querySelector(`[data-check="${key}"]`);
    if (!item) return;
    item.classList.remove('is-pass', 'is-fail');
    const badge = item.querySelector('.check-badge');
    const noteEl = document.getElementById(`check-${key}-note`);

    if (state === 'pass') {
      item.classList.add('is-pass');
      badge.textContent = '✓';
    } else if (state === 'fail') {
      item.classList.add('is-fail');
      badge.textContent = '✕';
    } else {
      badge.textContent = '–';
    }
    if (noteEl && note) noteEl.textContent = note;
  }

  function renderFeedbackList(listEl, items, emptyText) {
    listEl.replaceChildren();
    if (!items || items.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = emptyText;
      listEl.append(li);
      return;
    }
    for (const entry of items) {
      const li = document.createElement('li');
      li.className = `sev-${entry.sev}`;
      li.textContent = entry.text;
      listEl.append(li);
    }
  }

  function buildSanitizedReportText(report) {
    const timestamp = new Date().toISOString();
    const lines = [
      'SECURECHECK — PASSWORD ANALYSIS REPORT (SANITIZED)',
      '==================================================',
      `Generated: ${timestamp}`,
      'Note: The analyzed password is NEVER included in this report.',
      '',
      `Strength Score:     ${report.score} / 100`,
      `Classification:     ${report.tier.label}`,
      `Password Length:    ${report.length} characters`,
      `Unique Characters:  ${report.uniqueCount}`,
      `Character Pool:     ${report.charsetSize}`,
      `Effective Entropy:  ${report.entropy} bits`,
      `Crack Time (Fast):  ${report.crackFast} (100B guesses/sec)`,
      `Crack Time (Slow):  ${report.crackSlow} (10k guesses/sec)`,
      '',
      'Character Composition:',
      `  - Uppercase:  ${report.counts.upper} (${Math.round((report.counts.upper / report.length) * 100)}%)`,
      `  - Lowercase:  ${report.counts.lower} (${Math.round((report.counts.lower / report.length) * 100)}%)`,
      `  - Digits:     ${report.counts.numbers} (${Math.round((report.counts.numbers / report.length) * 100)}%)`,
      `  - Symbols:    ${report.counts.symbols} (${Math.round((report.counts.symbols / report.length) * 100)}%)`,
      '',
      'Detected Weaknesses:'
    ];
    for (const w of report.weaknesses) {
      lines.push(`  - ${w.text}`);
    }
    lines.push('', 'Recommendations:');
    for (const s of report.suggestions) {
      lines.push(`  - ${s.text}`);
    }
    return lines.join('\n');
  }

  function resetAnalyzerUI() {
    latestReport = null;
    lastAnnouncedTier = '';
    dom.clearPassword.disabled = true;
    dom.lengthBadge.textContent = '0 characters';

    dom.strengthDashboard.dataset.level = 'empty';
    dom.scoreRing.setAttribute('value', '0');
    dom.scoreRing.setAttribute('aria-valuetext', 'No password entered');
    dom.scoreValue.textContent = '0';
    dom.strengthBar.setAttribute('value', '0');
    dom.strengthBar.setAttribute('aria-valuetext', 'No password entered');
    dom.strengthLabel.textContent = 'Awaiting Input';
    dom.entropyValue.textContent = '0.0 bits';
    dom.strengthAnnouncement.textContent = 'Enter a password above to begin local security analysis.';

    setCheckItem('length', 'idle', 'Aim for 12–16+ characters');
    setCheckItem('uppercase', 'idle', '0 detected');
    setCheckItem('lowercase', 'idle', '0 detected');
    setCheckItem('numbers', 'idle', '0 detected');
    setCheckItem('symbols', 'idle', '0 detected');
    setCheckItem('repeats', 'idle', 'Checks runs & repeats');
    setCheckItem('sequences', 'idle', 'abc, 123, qwerty, asdf');
    setCheckItem('common', 'idle', 'Local dictionary & leet check');

    renderFeedbackList(dom.weaknessList, null, 'No password analyzed yet. Risk indicators will appear here.');
    renderFeedbackList(dom.suggestionList, null, 'Enter a password to receive personalized hardening recommendations.');

    dom.reportStatus.textContent = 'IDLE';
    dom.reportStatus.style.color = '';
    dom.reportStatus.style.borderColor = '';
    dom.reportLength.textContent = '0 chars';
    dom.reportScore.textContent = '0 / 100';
    dom.reportRating.textContent = '—';
    dom.reportRating.style.color = '';
    dom.reportEntropy.textContent = '0.0 bits';
    dom.reportCrackFast.textContent = '—';
    dom.reportCrackSlow.textContent = '—';
    dom.reportCharset.textContent = 'Pool: 0';
    dom.segUpper.style.width = '0%';
    dom.segLower.style.width = '0%';
    dom.segNum.style.width = '0%';
    dom.segSym.style.width = '0%';
    dom.segOther.style.width = '0%';
    dom.countUpper.textContent = '0 (0%)';
    dom.countLower.textContent = '0 (0%)';
    dom.countNum.textContent = '0 (0%)';
    dom.countSym.textContent = '0 (0%)';

    dom.reportRecommendations.replaceChildren();
    const li = document.createElement('li');
    li.textContent = 'Awaiting password input for evaluation.';
    dom.reportRecommendations.append(li);

    dom.reportSummarySource.value = '';
  }

  function updateAnalyzerUI() {
    const pw = dom.passwordInput.value;
    if (!pw) {
      resetAnalyzerUI();
      return;
    }

    const report = analyzePassword(pw);
    latestReport = report;
    dom.clearPassword.disabled = false;

    const charLabel = report.length === 1 ? 'character' : 'characters';
    dom.lengthBadge.textContent = `${report.length} ${charLabel}`;

    const valueText = `${report.score} out of 100, ${report.tier.label}`;
    dom.strengthDashboard.dataset.level = report.tier.key;
    dom.scoreRing.setAttribute('value', String(report.score));
    dom.scoreRing.setAttribute('aria-valuetext', valueText);
    dom.scoreValue.textContent = String(report.score);
    dom.strengthBar.setAttribute('value', String(report.score));
    dom.strengthBar.setAttribute('aria-valuetext', valueText);
    dom.strengthLabel.textContent = report.tier.label;
    dom.entropyValue.textContent = `${report.entropy.toFixed(1)} bits`;

    if (lastAnnouncedTier !== report.tier.label) {
      dom.strengthAnnouncement.textContent = `Strength rating: ${report.tier.label} (${report.score}/100). Estimated crack resistance against slow hashes: ${report.crackSlow}.`;
      lastAnnouncedTier = report.tier.label;
    }

    // Update criteria checklist
    setCheckItem('length', report.checks.length ? 'pass' : 'fail', `${report.length} characters ${report.checks.length ? '✓' : '(need 12+)'}`);
    setCheckItem('uppercase', report.checks.uppercase ? 'pass' : 'fail', `${report.counts.upper} detected`);
    setCheckItem('lowercase', report.checks.lowercase ? 'pass' : 'fail', `${report.counts.lower} detected`);
    setCheckItem('numbers', report.checks.numbers ? 'pass' : 'fail', `${report.counts.numbers} detected`);
    setCheckItem('symbols', report.checks.symbols ? 'pass' : 'fail', `${report.counts.symbols} detected`);
    setCheckItem('repeats', report.checks.repeats ? 'pass' : 'fail', report.checks.repeats ? 'No repeat runs found' : 'Repeated pattern detected');
    setCheckItem('sequences', report.checks.sequences ? 'pass' : 'fail', report.checks.sequences ? 'No sequences detected' : 'Predictable sequence found');
    setCheckItem('common', report.checks.common ? 'pass' : 'fail', report.checks.common ? 'Not in common corpus' : 'Matches common pattern');

    renderFeedbackList(dom.weaknessList, report.weaknesses, 'No weaknesses detected.');
    renderFeedbackList(dom.suggestionList, report.suggestions, 'No further improvements required.');

    // Update live Analysis Report card
    const tierColorMap = {
      'very-weak': 'var(--accent-danger)',
      'weak': 'var(--accent-weak)',
      'medium': 'var(--accent-medium)',
      'strong': 'var(--accent-strong)',
      'very-strong': 'var(--accent-very-strong)'
    };
    const tierColor = tierColorMap[report.tier.key] || 'var(--text-primary)';

    dom.reportStatus.textContent = report.tier.key === 'very-strong' || report.tier.key === 'strong' ? 'SAFE' : 'RISK';
    dom.reportStatus.style.color = tierColor;
    dom.reportStatus.style.borderColor = tierColor;
    dom.reportLength.textContent = `${report.length} chars`;
    dom.reportScore.textContent = `${report.score} / 100`;
    dom.reportRating.textContent = report.tier.label;
    dom.reportRating.style.color = tierColor;
    dom.reportEntropy.textContent = `${report.entropy.toFixed(1)} bits`;
    dom.reportCrackFast.textContent = report.crackFast;
    dom.reportCrackSlow.textContent = report.crackSlow;
    dom.reportCharset.textContent = `Pool: ${report.charsetSize}`;

    const pct = (n) => `${((n / report.length) * 100).toFixed(1)}%`;
    const intPct = (n) => `${Math.round((n / report.length) * 100)}%`;

    dom.segUpper.style.width = pct(report.counts.upper);
    dom.segLower.style.width = pct(report.counts.lower);
    dom.segNum.style.width = pct(report.counts.numbers);
    dom.segSym.style.width = pct(report.counts.symbols);
    dom.segOther.style.width = pct(report.counts.other);

    dom.countUpper.textContent = `${report.counts.upper} (${intPct(report.counts.upper)})`;
    dom.countLower.textContent = `${report.counts.lower} (${intPct(report.counts.lower)})`;
    dom.countNum.textContent = `${report.counts.numbers} (${intPct(report.counts.numbers)})`;
    dom.countSym.textContent = `${report.counts.symbols} (${intPct(report.counts.symbols)})`;

    dom.reportRecommendations.replaceChildren();
    for (const rec of report.suggestions.slice(0, 4)) {
      const li = document.createElement('li');
      li.textContent = rec.text;
      dom.reportRecommendations.append(li);
    }

    dom.reportSummarySource.value = buildSanitizedReportText(report);
  }

  // ==================== Report Downloads (Sanitized, Client-Side) ====================
  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  dom.downloadReportBtn.addEventListener('click', () => {
    if (!latestReport) {
      dom.strengthAnnouncement.textContent = 'Enter a password first before downloading a report.';
      dom.passwordInput.focus();
      return;
    }
    triggerDownload('securecheck-analysis-report.txt', buildSanitizedReportText(latestReport), 'text/plain;charset=utf-8');
  });

  dom.downloadJsonBtn.addEventListener('click', () => {
    if (!latestReport) {
      dom.strengthAnnouncement.textContent = 'Enter a password first before exporting JSON.';
      dom.passwordInput.focus();
      return;
    }
    const sanitized = {
      tool: 'SecureCheck Password Strength Analyzer',
      timestamp: new Date().toISOString(),
      passwordIncluded: false,
      length: latestReport.length,
      uniqueCharacters: latestReport.uniqueCount,
      characterPoolSize: latestReport.charsetSize,
      composition: latestReport.counts,
      score: latestReport.score,
      rating: latestReport.tier.label,
      entropyBits: latestReport.entropy,
      estimatedCrackTimeFastGpu: latestReport.crackFast,
      estimatedCrackTimeSlowHash: latestReport.crackSlow,
      checks: latestReport.checks,
      weaknesses: latestReport.weaknesses.map((w) => w.text),
      recommendations: latestReport.suggestions.map((s) => s.text)
    };
    triggerDownload('securecheck-analysis-report.json', JSON.stringify(sanitized, null, 2), 'application/json;charset=utf-8');
  });

  // ==================== Password & Passphrase Generator ====================
  function filterPool(pool, excludeAmbiguous) {
    if (!excludeAmbiguous) return pool;
    return Array.from(pool).filter((ch) => !AMBIGUOUS_CHARS.has(ch)).join('');
  }

  function showGenWarning(message) {
    dom.genWarning.textContent = message;
    dom.genWarning.hidden = false;
  }

  function clearGenWarning() {
    dom.genWarning.hidden = true;
    dom.genWarning.textContent = '';
  }

  function generateRandomPassword() {
    clearGenWarning();
    const length = Number(dom.lengthSlider.value);
    const excludeAmbiguous = dom.optAmbiguous.checked;

    const selectedSets = [];
    if (dom.optUpper.checked) selectedSets.push(filterPool(CHAR_POOLS.upper, excludeAmbiguous));
    if (dom.optLower.checked) selectedSets.push(filterPool(CHAR_POOLS.lower, excludeAmbiguous));
    if (dom.optNumbers.checked) selectedSets.push(filterPool(CHAR_POOLS.numbers, excludeAmbiguous));
    if (dom.optSymbols.checked) selectedSets.push(filterPool(CHAR_POOLS.symbols, excludeAmbiguous));

    if (selectedSets.length === 0) {
      showGenWarning('Select at least one character type to generate a password.');
      return '';
    }

    const combinedPool = selectedSets.join('');
    const result = [];

    // Guarantee at least one character from each enabled class
    for (const set of selectedSets) {
      if (result.length < length) {
        result.push(set[secureRandomInt(set.length)]);
      }
    }

    while (result.length < length) {
      result.push(combinedPool[secureRandomInt(combinedPool.length)]);
    }

    secureShuffle(result);
    return result.join('');
  }

  function generatePassphrase() {
    clearGenWarning();
    const count = Number(dom.wordsSlider.value);
    const capitalize = dom.optCapitalize.checked;
    const appendNum = dom.optPassNum.checked;
    const separator = dom.separatorSelect.value;

    const picked = [];
    for (let i = 0; i < count; i += 1) {
      let word = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
      if (capitalize) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      picked.push(word);
    }

    if (appendNum) {
      const idx = secureRandomInt(picked.length);
      const digit = secureRandomInt(90) + 10; // 2-digit number 10–99
      picked[idx] = `${picked[idx]}${digit}`;
    }

    return picked.join(separator);
  }

  function updateGeneratorOutput() {
    try {
      const generated = generatorMode === 'random'
        ? generateRandomPassword()
        : generatePassphrase();

      if (!generated) return;
      dom.generatedOutput.value = generated;

      // Evaluate generated strength using accurate entropy for the generator mode
      let displayEntropy;
      if (generatorMode === 'random') {
        const analysis = analyzePassword(generated);
        displayEntropy = analysis ? analysis.entropy : 0;
        const tierLabel = analysis ? analysis.tier.label : 'Strong';
        const tierKey = analysis ? analysis.tier.key : 'strong';
        dom.genTierBadge.textContent = tierLabel;
        updateGenBadgeColor(tierKey);
        dom.genCrack.textContent = `Slow hash: ${analysis ? analysis.crackSlow : '—'}`;
      } else {
        const wordCount = Number(dom.wordsSlider.value);
        const wordEntropy = wordCount * Math.log2(PASSPHRASE_WORDS.length);
        const numEntropy = dom.optPassNum.checked ? Math.log2(90) : 0;
        displayEntropy = Number((wordEntropy + numEntropy).toFixed(1));
        const tier = displayEntropy >= 55 ? { key: 'very-strong', label: 'Very Strong' }
          : displayEntropy >= 40 ? { key: 'strong', label: 'Strong' }
          : { key: 'medium', label: 'Medium' };
        dom.genTierBadge.textContent = tier.label;
        updateGenBadgeColor(tier.key);
        const slowTime = formatCrackTime(Math.pow(2, Math.max(0, displayEntropy - 1)) / 1e4);
        dom.genCrack.textContent = `Slow hash: ${slowTime}`;
      }

      dom.genEntropy.textContent = `~${displayEntropy.toFixed(1)} bits entropy`;
    } catch {
      showGenWarning('Cryptographic randomness (crypto.getRandomValues) is unavailable in this browser.');
    }
  }

  function updateGenBadgeColor(tierKey) {
    const colorMap = {
      'very-weak': 'var(--accent-danger)',
      'weak': 'var(--accent-weak)',
      'medium': 'var(--accent-medium)',
      'strong': 'var(--accent-strong)',
      'very-strong': 'var(--accent-very-strong)'
    };
    const color = colorMap[tierKey] || 'var(--neon-green)';
    dom.genTierBadge.style.color = color;
    dom.genTierBadge.style.borderColor = color;
    dom.genTierBadge.style.background = `color-mix(in srgb, ${color} 14%, transparent)`;
  }

  function syncSliderValue(slider) {
    slider.style.setProperty('--attr-min', slider.min || 0);
    slider.style.setProperty('--attr-max', slider.max || 100);
    slider.style.setProperty('--control-value', slider.value);
  }

  function updateLengthPills(val) {
    for (const pill of dom.lengthPills) {
      pill.classList.toggle('is-active', Number(pill.dataset.length) === Number(val));
    }
  }

  function enforceAtLeastOneClass(event) {
    const checkboxes = [dom.optUpper, dom.optLower, dom.optNumbers, dom.optSymbols];
    const checkedCount = checkboxes.filter((cb) => cb.checked).length;
    if (checkedCount === 0) {
      event.target.checked = true;
      showGenWarning('At least one character class must remain enabled.');
      return;
    }
    updateGeneratorOutput();
  }

  // ==================== Modern Copy Button (Invoker Commands + Fallback) ====================
  const copyTimers = new WeakMap();
  let lastCopyMessage = '';

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    if (!tip) return;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastCopyMessage) message += '\u00A0';
    lastCopyMessage = message;
    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      tip.textContent = message;
    });
    copyTimers.set(button, setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2000));
  }

  async function copyFromTarget(button, target) {
    if (!button || !target) return;
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) {
      reportCopy(button, false);
      return;
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        reportCopy(button, true);
      } else if (legacyCopy(text)) {
        reportCopy(button, true);
      } else {
        reportCopy(button, false);
      }
    } catch {
      reportCopy(button, legacyCopy(text));
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener('command', (event) => {
      if (event.command === '--copy') {
        copyFromTarget(event.source, event.target);
      }
    }, true);
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyFromTarget(button, target);
    });
  }

  // ==================== Progress Ring attr() Fallback ====================
  if (!CSS.supports('width: attr(value type(<number>))')) {
    const syncRing = () => {
      dom.scoreRing.style.setProperty('--value', dom.scoreRing.getAttribute('value') || '0');
    };
    syncRing();
    const ringObserver = new MutationObserver(syncRing);
    ringObserver.observe(dom.scoreRing, {
      attributes: true,
      attributeFilter: ['value']
    });
  }

  // ==================== Event Bindings ====================
  // Prevent accidental page reload on Enter
  dom.analyzerForm.addEventListener('submit', (e) => e.preventDefault());

  dom.passwordInput.addEventListener('input', updateAnalyzerUI);

  dom.toggleVisibility.addEventListener('click', () => {
    const isHidden = dom.passwordInput.type === 'password';
    dom.passwordInput.type = isHidden ? 'text' : 'password';
    dom.toggleVisibility.setAttribute('aria-pressed', String(isHidden));
    dom.toggleVisibility.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    dom.passwordInput.focus();
  });

  dom.clearPassword.addEventListener('click', () => {
    dom.passwordInput.value = '';
    resetAnalyzerUI();
    dom.passwordInput.focus();
  });

  for (const chip of dom.presetChips) {
    chip.addEventListener('click', () => {
      dom.passwordInput.value = chip.dataset.sample || '';
      updateAnalyzerUI();
      dom.passwordInput.focus();
    });
  }

  dom.jumpToGenerator.addEventListener('click', () => {
    document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
    updateGeneratorOutput();
  });

  // Generator tabs
  function switchGeneratorMode(mode) {
    generatorMode = mode;
    const isRandom = mode === 'random';
    dom.tabRandom.classList.toggle('is-active', isRandom);
    dom.tabRandom.setAttribute('aria-selected', String(isRandom));
    dom.panelRandom.hidden = !isRandom;

    dom.tabPassphrase.classList.toggle('is-active', !isRandom);
    dom.tabPassphrase.setAttribute('aria-selected', String(!isRandom));
    dom.panelPassphrase.hidden = isRandom;

    updateGeneratorOutput();
  }

  dom.tabRandom.addEventListener('click', () => switchGeneratorMode('random'));
  dom.tabPassphrase.addEventListener('click', () => switchGeneratorMode('passphrase'));

  // Sliders & controls
  dom.lengthSlider.addEventListener('input', () => {
    const val = dom.lengthSlider.value;
    dom.lengthOutput.textContent = val;
    dom.lengthSlider.setAttribute('aria-valuetext', `${val} characters`);
    syncSliderValue(dom.lengthSlider);
    updateLengthPills(val);
    updateGeneratorOutput();
  });

  for (const pill of dom.lengthPills) {
    pill.addEventListener('click', () => {
      const val = pill.dataset.length;
      dom.lengthSlider.value = val;
      dom.lengthOutput.textContent = val;
      dom.lengthSlider.setAttribute('aria-valuetext', `${val} characters`);
      syncSliderValue(dom.lengthSlider);
      updateLengthPills(val);
      updateGeneratorOutput();
    });
  }

  dom.wordsSlider.addEventListener('input', () => {
    const val = dom.wordsSlider.value;
    dom.wordsOutput.textContent = val;
    dom.wordsSlider.setAttribute('aria-valuetext', `${val} words`);
    syncSliderValue(dom.wordsSlider);
    updateGeneratorOutput();
  });

  [dom.optUpper, dom.optLower, dom.optNumbers, dom.optSymbols].forEach((cb) => {
    cb.addEventListener('change', enforceAtLeastOneClass);
  });
  dom.optAmbiguous.addEventListener('change', updateGeneratorOutput);
  dom.optCapitalize.addEventListener('change', updateGeneratorOutput);
  dom.optPassNum.addEventListener('change', updateGeneratorOutput);
  dom.separatorSelect.addEventListener('change', updateGeneratorOutput);

  dom.regenerateBtn.addEventListener('click', () => {
    dom.regenerateBtn.classList.remove('is-spinning');
    void dom.regenerateBtn.offsetWidth;
    dom.regenerateBtn.classList.add('is-spinning');
    updateGeneratorOutput();
  });

  dom.sendToAnalyzerBtn.addEventListener('click', () => {
    const generated = dom.generatedOutput.value;
    if (!generated) return;
    dom.passwordInput.value = generated;
    updateAnalyzerUI();
    document.getElementById('analyzer').scrollIntoView({ behavior: 'smooth' });
  });

  // Security Tips Filtering
  for (const btn of dom.filterBtns) {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      for (const b of dom.filterBtns) b.classList.toggle('is-active', b === btn);
      for (const card of dom.tipCards) {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
      }
    });
  }

  // Personal Security Hygiene Self-Check
  function updateHygieneScore() {
    const checked = dom.hygieneChecks.filter((cb) => cb.checked).length;
    const total = dom.hygieneChecks.length;
    dom.hygieneScore.textContent = `${checked} / ${total} Ready`;

    if (checked === 0) {
      dom.hygieneMessage.textContent = 'Toggle the habits you already follow to calculate your baseline defense score.';
      dom.hygieneScore.style.color = 'var(--electric-blue-soft)';
    } else if (checked <= 2) {
      dom.hygieneMessage.textContent = 'High exposure: prioritize enabling 2FA on your email and adopting unique passwords right away.';
      dom.hygieneScore.style.color = 'var(--accent-weak)';
    } else if (checked <= 4) {
      dom.hygieneMessage.textContent = 'Solid progress! Closing the remaining gap(s) will significantly harden your account security.';
      dom.hygieneScore.style.color = 'var(--electric-blue-soft)';
    } else {
      dom.hygieneMessage.textContent = 'Excellent cyber hygiene — you follow all five foundational defense-in-depth practices!';
      dom.hygieneScore.style.color = 'var(--neon-green)';
    }
  }

  for (const cb of dom.hygieneChecks) {
    cb.addEventListener('change', updateHygieneScore);
  }

  // ==================== Navigation & Mobile Menu ====================
  function closeMenu() {
    dom.mainNav.classList.remove('is-open');
    dom.menuToggle.setAttribute('aria-expanded', 'false');
  }

  dom.menuToggle.addEventListener('click', () => {
    const open = dom.mainNav.classList.toggle('is-open');
    dom.menuToggle.setAttribute('aria-expanded', String(open));
  });

  for (const link of dom.navLinks) {
    link.addEventListener('click', closeMenu);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dom.mainNav.classList.contains('is-open')) {
      closeMenu();
      dom.menuToggle.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (
      dom.mainNav.classList.contains('is-open') &&
      !dom.mainNav.contains(e.target) &&
      !dom.menuToggle.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Active Section Scroll Spy + Reveal Animations
  if ('IntersectionObserver' in window) {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          for (const link of dom.navLinks) {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          }
        }
      }
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });

    sections.forEach((section) => navObserver.observe(section));

    const reveals = Array.from(document.querySelectorAll('.reveal'));
    const revealObserver = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });

    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // ==================== Initialize ====================
  syncSliderValue(dom.lengthSlider);
  syncSliderValue(dom.wordsSlider);
  updateLengthPills(dom.lengthSlider.value);
  updateGeneratorOutput();
  resetAnalyzerUI();
  updateHygieneScore();
})();
