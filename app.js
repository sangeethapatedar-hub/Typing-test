/* ==========================================================================
   CYBERTYPE CORE ENGINE & GAME LOGIC
   ========================================================================== */

// --- 1. SOUND SYNTHESIS ENGINE (Web Audio API) ---
class AudioSynth {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      // AudioContext is initialized on first user interaction due to browser policies
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Synthesizes a mechanical keyboard click
  playClick(isSpace = false, isBackspace = false) {
    if (!this.enabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    
    // 1. Click switch snap (high pitch)
    const oscClick = this.ctx.createOscillator();
    const gainClick = this.ctx.createGain();
    oscClick.connect(gainClick);
    gainClick.connect(this.ctx.destination);
    
    // 2. Housing resonance thud (low pitch)
    const oscThud = this.ctx.createOscillator();
    const gainThud = this.ctx.createGain();
    oscThud.connect(gainThud);
    gainThud.connect(this.ctx.destination);
    
    if (isSpace) {
      // Deeper thud for spacebar
      oscClick.type = 'triangle';
      oscClick.frequency.setValueAtTime(1000, now);
      oscClick.frequency.exponentialRampToValueAtTime(100, now + 0.02);
      
      gainClick.gain.setValueAtTime(0.04, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      
      oscThud.type = 'sine';
      oscThud.frequency.setValueAtTime(80, now);
      oscThud.frequency.exponentialRampToValueAtTime(40, now + 0.08);
      
      gainThud.gain.setValueAtTime(0.15, now);
      gainThud.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      
      oscClick.start(now);
      oscThud.start(now);
      oscClick.stop(now + 0.03);
      oscThud.stop(now + 0.09);
    } else if (isBackspace) {
      // Dull toggle pitch
      oscClick.type = 'triangle';
      oscClick.frequency.setValueAtTime(600, now);
      oscClick.frequency.exponentialRampToValueAtTime(200, now + 0.03);
      gainClick.gain.setValueAtTime(0.05, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      
      oscClick.start(now);
      oscClick.stop(now + 0.04);
    } else {
      // Standard key click
      oscClick.type = 'triangle';
      oscClick.frequency.setValueAtTime(1600, now);
      oscClick.frequency.exponentialRampToValueAtTime(400, now + 0.015);
      
      gainClick.gain.setValueAtTime(0.08, now);
      gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
      
      oscThud.type = 'sine';
      oscThud.frequency.setValueAtTime(140, now);
      oscThud.frequency.exponentialRampToValueAtTime(70, now + 0.04);
      
      gainThud.gain.setValueAtTime(0.12, now);
      gainThud.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      
      oscClick.start(now);
      oscThud.start(now);
      oscClick.stop(now + 0.02);
      oscThud.stop(now + 0.05);
    }
  }

  // Synthesizes a game error buzz
  playError() {
    if (!this.enabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now); // Low buzz
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Synthesizes a level-up or success chime
  playSuccess() {
    if (!this.enabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    // Play a dual C-G major interval
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.connect(gain);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(783.99, now); // G5
    osc2.connect(gain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
  }

  // Synthesizes a matrix system beep
  playSystemBeep(freq = 600, duration = 0.08) {
    if (!this.enabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

const synth = new AudioSynth();


// --- 2. DATA DICTIONARIES ---
const wordBank = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", 
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", 
  "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", 
  "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", 
  "then", "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", 
  "first", "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us"
];

const symbolBank = ["&", "*", "!", "@", "#", "$", "%", "^", "/", ".", ",", "'", ";", "\\"];

const codeSnippetBank = [
  "const link = document.querySelector('.key');",
  "if (user && user.score > highScore) { return true; }",
  "let delta = (height / width) * 100;",
  "console.log(`Alert: ${error.message}`);",
  "const filter = (item) => item !== null;",
  "for (let i = 0; i < array.length; i++) { count += i; }",
  "const regex = /^[a-zA-Z0-9._%+-]+$/;",
  "let isValid = (a && b) || !c;",
  "const data = { name: 'Cyber', symbols: ['&', '*', '!'] };",
  "return response ? response.data : null;",
  "let multiplier = count > 10 ? 1.5 : 1.0;"
];


// --- 3. CHAR TO PHYSICAL KEYBOARD CODES MAPPING ---
// Map characters to physical keyboard codes to guide typing
const charToKeyMap = {
  // Letters
  'a': 'KeyA', 'b': 'KeyB', 'c': 'KeyC', 'd': 'KeyD', 'e': 'KeyE', 'f': 'KeyF', 'g': 'KeyG', 'h': 'KeyH', 'i': 'KeyI', 'j': 'KeyJ', 'k': 'KeyK', 'l': 'KeyL', 'm': 'KeyM', 'n': 'KeyN', 'o': 'KeyO', 'p': 'KeyP', 'q': 'KeyQ', 'r': 'KeyR', 's': 'KeyS', 't': 'KeyT', 'u': 'KeyU', 'v': 'KeyV', 'w': 'KeyW', 'x': 'KeyX', 'y': 'KeyY', 'z': 'KeyZ',
  'A': 'KeyA', 'B': 'KeyB', 'C': 'KeyC', 'D': 'KeyD', 'E': 'KeyE', 'F': 'KeyF', 'G': 'KeyG', 'H': 'KeyH', 'I': 'KeyI', 'J': 'KeyJ', 'K': 'KeyK', 'L': 'KeyL', 'M': 'KeyM', 'N': 'KeyN', 'O': 'KeyO', 'P': 'KeyP', 'Q': 'KeyQ', 'R': 'KeyR', 'S': 'KeyS', 'T': 'KeyT', 'U': 'KeyU', 'V': 'KeyV', 'W': 'KeyW', 'X': 'KeyX', 'Y': 'KeyY', 'Z': 'KeyZ',
  // Numbers
  '1': 'Digit1', '2': 'Digit2', '3': 'Digit3', '4': 'Digit4', '5': 'Digit5', '6': 'Digit6', '7': 'Digit7', '8': 'Digit8', '9': 'Digit9', '0': 'Digit0',
  // Symbols (lower-case / unshifted)
  '`': 'Backquote', '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash', ' ': 'Space',
  // Symbols (upper-case / shifted)
  '~': 'Backquote', '!': 'Digit1', '@': 'Digit2', '#': 'Digit3', '$': 'Digit4', '%': 'Digit5', '^': 'Digit6', '&': 'Digit7', '*': 'Digit8', '(': 'Digit9', ')': 'Digit0', '_': 'Minus', '+': 'Equal', '{': 'BracketLeft', '}': 'BracketRight', '|': 'Backslash', ':': 'Semicolon', '"': 'Quote', '<': 'Comma', '>': 'Period', '?': 'Slash'
};

const shiftedChars = '~!@#$%^&*()_+{}|:"<>?ABCDEFGHIJKLMNOPQRSTUVWXYZ';


// --- 4. GAME STATE VARIABLES ---

// Mode switching
let currentMode = 'classic'; // 'classic' | 'arcade' | 'stats'

// Classic Speed Test State
let classicDifficulty = 'words';
let classicDuration = 30; // seconds
let classicTimeLeft = 30;
let classicTimer = null;
let classicIsRunning = false;
let classicWordsString = "";
let classicCorrectCount = 0;
let classicErrorCount = 0;
let classicTotalTypedCount = 0;

// Arcade Mode State
let arcadeIsRunning = false;
let arcadeScore = 0;
let arcadeMultiplier = 1.0;
let arcadeStreak = 0;
let arcadeLives = 5;
let arcadeLevel = 1;
let arcadeActiveWords = [];
let arcadeSpawnInterval = 3000; // ms
let arcadeSpawnTimer = null;
let arcadeAnimationId = null;
let arcadeBaseSpeed = 0.8; // px/frame
const arcadeLaserLineY = 340; // laser threshold in screen pixels

// History database
let sessionHistory = [];


// --- 5. DOM ELEMENTS CACHE ---
const dom = {
  // Navigation
  tabClassic: document.getElementById('mode-classic-btn'),
  tabArcade: document.getElementById('mode-arcade-btn'),
  tabStats: document.getElementById('mode-stats-btn'),
  sectionClassic: document.getElementById('classic-game-section'),
  sectionArcade: document.getElementById('arcade-game-section'),
  sectionStats: document.getElementById('stats-section'),
  
  // App-wide
  soundToggle: document.getElementById('sound-toggle'),
  themeToggle: document.getElementById('theme-toggle'),
  
  // Classic Controls & Inputs
  difficultyChips: document.querySelectorAll('#difficulty-select .select-chip'),
  timeChips: document.querySelectorAll('#time-select .select-chip'),
  liveWpm: document.getElementById('live-wpm'),
  liveAccuracy: document.getElementById('live-accuracy'),
  liveTimer: document.getElementById('live-timer'),
  liveCpm: document.getElementById('live-cpm'),
  wordsWrapper: document.getElementById('words-wrapper'),
  wordsInput: document.getElementById('words-input'),
  classicTypingArea: document.getElementById('classic-typing-area'),
  resetClassicBtn: document.getElementById('reset-classic-btn'),
  
  // Arcade Elements
  arcadeScore: document.getElementById('arcade-score'),
  arcadeMultiplier: document.getElementById('arcade-multiplier'),
  arcadeLives: document.getElementById('arcade-lives'),
  arcadeLevel: document.getElementById('arcade-level'),
  arcadeScreen: document.getElementById('arcade-screen-container'),
  startArcadeOverlay: document.getElementById('arcade-start-overlay'),
  gameoverArcadeOverlay: document.getElementById('arcade-gameover-overlay'),
  startArcadeBtn: document.getElementById('start-arcade-btn'),
  restartArcadeBtn: document.getElementById('restart-arcade-btn'),
  arcadeInput: document.getElementById('arcade-typed-input'),
  arcadeFinalScore: document.getElementById('arcade-final-score'),
  
  // Stats/Matrix
  statsHighScore: document.getElementById('stats-high-score'),
  statsBestWpm: document.getElementById('stats-best-wpm'),
  statsAvgWpm: document.getElementById('stats-avg-wpm'),
  statsAvgAccuracy: document.getElementById('stats-avg-accuracy'),
  statsTotalTests: document.getElementById('stats-total-tests'),
  historyTbody: document.getElementById('history-tbody'),
  emptyHistoryMsg: document.getElementById('empty-history-msg'),
  clearHistoryBtn: document.getElementById('clear-history-btn'),
  
  // Keyboard
  visualKeyboard: document.getElementById('visual-keyboard')
};


// --- 6. INITIALISATION & MODE ROUTER ---

function initApp() {
  loadHistory();
  bindGlobalEvents();
  setupClassicTest();
  updateStatsScreen();
  
  // Synchronise sound UI
  dom.soundToggle.innerHTML = synth.enabled ? "🔊 Sounds: ON" : "🔇 Sounds: OFF";
}

function bindGlobalEvents() {
  // Tab Routing
  dom.tabClassic.addEventListener('click', () => switchTab('classic'));
  dom.tabArcade.addEventListener('click', () => switchTab('arcade'));
  dom.tabStats.addEventListener('click', () => switchTab('stats'));
  
  // App-wide buttons
  dom.soundToggle.addEventListener('click', () => {
    const enabled = synth.toggle();
    dom.soundToggle.innerHTML = enabled ? "🔊 Sounds: ON" : "🔇 Sounds: OFF";
    synth.playSystemBeep(800, 0.05);
  });
  
  dom.themeToggle.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    if (currentTheme === 'terminal') {
      document.body.removeAttribute('data-theme');
      dom.themeToggle.innerHTML = "🎨 Theme: Cyber";
    } else {
      document.body.setAttribute('data-theme', 'terminal');
      dom.themeToggle.innerHTML = "🎨 Theme: Terminal";
    }
    synth.playSystemBeep(600, 0.06);
  });

  // Global physical keyboard listener for animations
  document.addEventListener('keydown', handleGlobalKeyDown);
  document.addEventListener('keyup', handleGlobalKeyUp);
}

function switchTab(mode) {
  if (mode === currentMode) return;
  
  // Stop current timers
  resetClassicTest();
  stopArcadeGame();
  
  currentMode = mode;
  synth.playSystemBeep(500, 0.05);

  // Tab buttons state
  [dom.tabClassic, dom.tabArcade, dom.tabStats].forEach(t => t.classList.remove('active'));
  [dom.sectionClassic, dom.sectionArcade, dom.sectionStats].forEach(s => s.classList.remove('active-section'));

  if (mode === 'classic') {
    dom.tabClassic.classList.add('active');
    dom.sectionClassic.classList.add('active-section');
    setupClassicTest();
  } else if (mode === 'arcade') {
    dom.tabArcade.classList.add('active');
    dom.sectionArcade.classList.add('active-section');
    initArcadeLobby();
  } else if (mode === 'stats') {
    dom.tabStats.classList.add('active');
    dom.sectionStats.classList.add('active-section');
    updateStatsScreen();
  }
  
  // Clear any existing keyboard guide highlights
  clearKeyboardGuideHighlights();
}


// --- 7. KEYBOARD VISUALISATION GUIDE LOGIC ---

function handleGlobalKeyDown(e) {
  // Focus logic: If typing test is focused, or arcade is focused
  let keyNode = dom.visualKeyboard.querySelector(`.key[data-key="${e.code}"]`);
  if (keyNode) {
    keyNode.classList.add('pressed');
  }
}

function handleGlobalKeyUp(e) {
  let keyNode = dom.visualKeyboard.querySelector(`.key[data-key="${e.code}"]`);
  if (keyNode) {
    keyNode.classList.remove('pressed');
  }
}

function clearKeyboardGuideHighlights() {
  dom.visualKeyboard.querySelectorAll('.key').forEach(k => k.classList.remove('next-key'));
}

// Highlights what key user should press next
function updateKeyboardGuide(char) {
  clearKeyboardGuideHighlights();
  if (!char) return;
  
  const keycode = charToKeyMap[char];
  if (keycode) {
    const targetKey = dom.visualKeyboard.querySelector(`.key[data-key="${keycode}"]`);
    if (targetKey) {
      targetKey.classList.add('next-key');
    }
  }
  
  // If the character requires holding shift key, highlight both shift keys
  if (shiftedChars.includes(char)) {
    const shiftLeft = dom.visualKeyboard.querySelector('.key[data-key="ShiftLeft"]');
    const shiftRight = dom.visualKeyboard.querySelector('.key[data-key="ShiftRight"]');
    if (shiftLeft) shiftLeft.classList.add('next-key');
    if (shiftRight) shiftRight.classList.add('next-key');
  }
}


// --- 8. GAME MODE 1: CLASSIC SPEED TEST ENGINE ---

function setupClassicTest() {
  // Load UI event listeners for chips
  dom.difficultyChips.forEach(chip => {
    chip.removeEventListener('click', handleDiffChange);
    chip.addEventListener('click', handleDiffChange);
  });
  dom.timeChips.forEach(chip => {
    chip.removeEventListener('click', handleTimeChange);
    chip.addEventListener('click', handleTimeChange);
  });
  
  dom.classicTypingArea.removeEventListener('click', focusClassicInput);
  dom.classicTypingArea.addEventListener('click', focusClassicInput);
  
  dom.wordsInput.removeEventListener('input', processClassicInput);
  dom.wordsInput.addEventListener('input', processClassicInput);
  
  dom.wordsInput.removeEventListener('keydown', handleClassicKeys);
  dom.wordsInput.addEventListener('keydown', handleClassicKeys);
  
  dom.resetClassicBtn.removeEventListener('click', resetClassicTest);
  dom.resetClassicBtn.addEventListener('click', resetClassicTest);

  // Focus blur visual indicators
  dom.wordsInput.addEventListener('focus', () => dom.classicTypingArea.classList.remove('blurred'));
  dom.wordsInput.addEventListener('blur', () => dom.classicTypingArea.classList.add('blurred'));

  resetClassicTest();
}

function handleDiffChange(e) {
  dom.difficultyChips.forEach(c => c.classList.remove('active'));
  e.target.classList.add('active');
  classicDifficulty = e.target.getAttribute('data-type');
  synth.playSystemBeep(650, 0.05);
  resetClassicTest();
}

function handleTimeChange(e) {
  dom.timeChips.forEach(c => c.classList.remove('active'));
  e.target.classList.add('active');
  classicDuration = parseInt(e.target.getAttribute('data-time'));
  synth.playSystemBeep(650, 0.05);
  resetClassicTest();
}

function focusClassicInput() {
  dom.wordsInput.focus();
}

function resetClassicTest() {
  clearInterval(classicTimer);
  classicIsRunning = false;
  classicTimeLeft = classicDuration;
  classicCorrectCount = 0;
  classicErrorCount = 0;
  classicTotalTypedCount = 0;
  
  dom.liveTimer.textContent = classicTimeLeft;
  dom.liveWpm.textContent = "0";
  dom.liveAccuracy.textContent = "100%";
  dom.liveCpm.textContent = "0";
  dom.wordsInput.value = "";
  
  // Generate random content block
  classicWordsString = generateTextData(classicDifficulty, 100);
  renderCharacters(classicWordsString);
  updateKeyboardGuide(classicWordsString[0]);
  
  dom.classicTypingArea.classList.add('blurred');
}

function generateTextData(mode, count) {
  if (mode === 'code') {
    // Programmer Mode: join segments of code templates
    let lines = [];
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * codeSnippetBank.length);
      lines.push(codeSnippetBank[idx]);
    }
    return lines.join(" ");
  }

  let list = [];
  for (let i = 0; i < count; i++) {
    const rWord = wordBank[Math.floor(Math.random() * wordBank.length)];
    
    if (mode === 'mixed') {
      const rand = Math.random();
      if (rand < 0.2) {
        // Append symbol to word (e.g. "hello!")
        const rSym = symbolBank[Math.floor(Math.random() * symbolBank.length)];
        list.push(rWord + rSym);
      } else if (rand < 0.3) {
        // Enclose word in symbols (e.g. "*world*")
        const rSym = symbolBank[Math.floor(Math.random() * symbolBank.length)];
        list.push(rSym + rWord + rSym);
      } else if (rand < 0.4) {
        // Just standalone symbols
        const rSym1 = symbolBank[Math.floor(Math.random() * symbolBank.length)];
        const rSym2 = symbolBank[Math.floor(Math.random() * symbolBank.length)];
        list.push(rWord);
        list.push(rSym1 + rSym2);
      } else {
        list.push(rWord);
      }
    } else {
      list.push(rWord);
    }
  }
  return list.join(" ");
}

function renderCharacters(text) {
  dom.wordsWrapper.innerHTML = '';
  // Convert characters into individual HTML spans
  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.classList.add('char');
    if (i === 0) span.classList.add('current');
    
    // Handle space spacing visibly if needed, else normal text character
    span.textContent = text[i];
    dom.wordsWrapper.appendChild(span);
  }
}

function handleClassicKeys(e) {
  // Mechanical keystroke sound triggered early on keydown
  if (e.key === "Backspace") {
    synth.playClick(false, true);
  } else if (e.key === " ") {
    synth.playClick(true);
  } else if (e.key.length === 1) {
    synth.playClick();
  }
}

function processClassicInput() {
  if (!classicIsRunning && dom.wordsInput.value.length > 0) {
    // Start speed test on first valid character input
    classicIsRunning = true;
    startClassicTimer();
  }
  
  const typedVal = dom.wordsInput.value;
  const typedLength = typedVal.length;
  const totalChars = classicWordsString.length;
  
  const spans = dom.wordsWrapper.querySelectorAll('.char');
  
  // Prevent typing past string limits
  if (typedLength > totalChars) {
    dom.wordsInput.value = typedVal.substring(0, totalChars);
    return;
  }
  
  classicCorrectCount = 0;
  classicErrorCount = 0;
  
  for (let i = 0; i < spans.length; i++) {
    const charSpan = spans[i];
    charSpan.className = 'char'; // Reset status
    
    if (i < typedLength) {
      const isCorrect = typedVal[i] === classicWordsString[i];
      if (isCorrect) {
        charSpan.classList.add('correct');
        classicCorrectCount++;
      } else {
        charSpan.classList.add('incorrect');
        classicErrorCount++;
      }
    } else if (i === typedLength) {
      charSpan.classList.add('current');
      // Scroll into view logic inside wrapper
      scrollTextLine(charSpan);
    }
  }

  // Trigger screen shake on active typing errors
  const lastCharIndex = typedLength - 1;
  if (lastCharIndex >= 0 && typedVal[lastCharIndex] !== classicWordsString[lastCharIndex]) {
    triggerScreenShake();
    synth.playError();
  }

  // Next key indicator
  const nextTargetChar = classicWordsString[typedLength] || null;
  updateKeyboardGuide(nextTargetChar);

  // Update accuracy & raw characters stats
  classicTotalTypedCount = typedLength;
  recalcLiveStats();

  // Handle victory scenario (completed paragraph before time limit)
  if (typedLength === totalChars) {
    endClassicTest(true);
  }
}

// Adjust scroll position dynamically so active typed row is always visible
function scrollTextLine(element) {
  const container = dom.wordsWrapper;
  const elementOffsetTop = element.offsetTop;
  const containerHeight = container.clientHeight;
  
  // Simple offset scroll adjusting rows
  if (elementOffsetTop > containerHeight / 2) {
    container.scrollTop = elementOffsetTop - (containerHeight / 2) + 20;
  } else {
    container.scrollTop = 0;
  }
}

function triggerScreenShake() {
  dom.classicTypingArea.classList.remove('shake-screen');
  // Trigger layout reflow
  void dom.classicTypingArea.offsetWidth;
  dom.classicTypingArea.classList.add('shake-screen');
  setTimeout(() => dom.classicTypingArea.classList.remove('shake-screen'), 150);
}

function startClassicTimer() {
  classicTimer = setInterval(() => {
    classicTimeLeft--;
    dom.liveTimer.textContent = classicTimeLeft;
    recalcLiveStats();
    
    if (classicTimeLeft <= 0) {
      endClassicTest(false);
    }
  }, 1000);
}

function recalcLiveStats() {
  const timeElapsed = classicDuration - classicTimeLeft;
  if (timeElapsed <= 0) return;
  
  // Standard WPM = (Total Correct Letters / 5) / time elapsed in minutes
  const wpm = Math.round((classicCorrectCount / 5) / (timeElapsed / 60));
  const accuracy = classicTotalTypedCount > 0 
    ? Math.round((classicCorrectCount / classicTotalTypedCount) * 100) 
    : 100;
  const cpm = Math.round(classicCorrectCount / (timeElapsed / 60));
  
  dom.liveWpm.textContent = wpm;
  dom.liveAccuracy.textContent = `${accuracy}%`;
  dom.liveCpm.textContent = cpm;
}

function endClassicTest(completedEarly) {
  clearInterval(classicTimer);
  classicIsRunning = false;
  synth.playSuccess();
  
  const finalTimeElapsed = classicDuration - classicTimeLeft || 1;
  const finalWpm = Math.round((classicCorrectCount / 5) / (finalTimeElapsed / 60));
  const finalAccuracy = classicTotalTypedCount > 0 
    ? Math.round((classicCorrectCount / classicTotalTypedCount) * 100) 
    : 0;
  
  // Record session in log
  const sessionResult = {
    date: new Date().toLocaleString(),
    mode: `Speed Test (${classicDifficulty})`,
    wpm: finalWpm,
    accuracy: finalAccuracy,
    errors: classicErrorCount
  };
  
  sessionHistory.unshift(sessionResult);
  saveHistory();
  updateStatsScreen();
  
  // Release keyboard selection
  dom.wordsInput.blur();
  clearKeyboardGuideHighlights();
  
  alert(`✨ Speed Test Completed!\nSpeed: ${finalWpm} WPM\nAccuracy: ${finalAccuracy}%\nErrors: ${classicErrorCount}`);
  resetClassicTest();
}


// --- 9. GAME MODE 2: FALLING SYMBOLS ARCADE ENGINE ---

function initArcadeLobby() {
  dom.startArcadeOverlay.classList.remove('hidden');
  dom.gameoverArcadeOverlay.classList.add('hidden');
  dom.arcadeInput.value = "";
  dom.arcadeInput.disabled = true;
  arcadeIsRunning = false;
  
  dom.startArcadeBtn.removeEventListener('click', startArcadeGame);
  dom.startArcadeBtn.addEventListener('click', startArcadeGame);
  
  dom.restartArcadeBtn.removeEventListener('click', startArcadeGame);
  dom.restartArcadeBtn.addEventListener('click', startArcadeGame);

  dom.arcadeInput.removeEventListener('input', processArcadeInput);
  dom.arcadeInput.addEventListener('input', processArcadeInput);

  dom.arcadeInput.removeEventListener('keydown', handleArcadeKeys);
  dom.arcadeInput.addEventListener('keydown', handleArcadeKeys);
}

function startArcadeGame() {
  // Clear any existing active elements
  const existingWords = dom.arcadeScreen.querySelectorAll('.falling-word');
  existingWords.forEach(w => w.remove());
  
  arcadeActiveWords = [];
  arcadeScore = 0;
  arcadeMultiplier = 1.0;
  arcadeStreak = 0;
  arcadeLives = 5;
  arcadeLevel = 1;
  arcadeSpawnInterval = 3000;
  
  updateArcadeStatsUI();
  
  dom.startArcadeOverlay.classList.add('hidden');
  dom.gameoverArcadeOverlay.classList.add('hidden');
  
  dom.arcadeInput.disabled = false;
  dom.arcadeInput.value = "";
  dom.arcadeInput.focus();
  
  arcadeIsRunning = true;
  
  // Audio chime init
  synth.playSuccess();

  // Spawner loop
  spawnArcadeWord();
  arcadeSpawnTimer = setInterval(spawnArcadeWord, arcadeSpawnInterval);
  
  // Physics renderer loop
  arcadeAnimationId = requestAnimationFrame(updateArcadePhysics);
}

function updateArcadeStatsUI() {
  dom.arcadeScore.textContent = String(arcadeScore).padStart(6, '0');
  dom.arcadeMultiplier.textContent = `${arcadeMultiplier.toFixed(1)}x`;
  dom.arcadeLevel.textContent = arcadeLevel;
  
  // Lives to hearts mapping
  let heartStr = "";
  for (let i = 0; i < 5; i++) {
    heartStr += i < arcadeLives ? "❤️ " : "🖤 ";
  }
  dom.arcadeLives.textContent = heartStr.trim();
}

function spawnArcadeWord() {
  if (!arcadeIsRunning) return;
  
  // Generate random content string: blend word and symbols
  let text = "";
  if (arcadeLevel === 1) {
    // Basic words
    text = wordBank[Math.floor(Math.random() * wordBank.length)];
  } else if (arcadeLevel === 2) {
    // Words and common symbols mixed
    if (Math.random() > 0.4) {
      text = wordBank[Math.floor(Math.random() * wordBank.length)];
    } else {
      const sym = symbolBank[Math.floor(Math.random() * symbolBank.length)];
      text = sym + wordBank[Math.floor(Math.random() * wordBank.length)];
    }
  } else {
    // Highly dense symbol bundles
    const rIdx1 = Math.floor(Math.random() * symbolBank.length);
    const rIdx2 = Math.floor(Math.random() * symbolBank.length);
    const word = wordBank[Math.floor(Math.random() * wordBank.length)];
    text = symbolBank[rIdx1] + word + symbolBank[rIdx2];
  }
  
  // Create element node
  const wordEl = document.createElement('div');
  wordEl.classList.add('falling-word');
  
  // Format as spans for letter-match highlighting
  for (let i = 0; i < text.length; i++) {
    const charSpan = document.createElement('span');
    charSpan.classList.add('unmatched');
    charSpan.textContent = text[i];
    wordEl.appendChild(charSpan);
  }
  
  // Position horizontally randomly inside boundary bounds
  const screenWidth = dom.arcadeScreen.clientWidth;
  const wordWidthEst = text.length * 12 + 24; // approximation
  const leftX = Math.floor(Math.random() * (screenWidth - wordWidthEst)) + (wordWidthEst / 2);
  
  wordEl.style.left = `${leftX}px`;
  wordEl.style.top = `0px`;
  
  dom.arcadeScreen.appendChild(wordEl);
  
  // Track state
  arcadeActiveWords.push({
    element: wordEl,
    text: text,
    y: 0,
    matchedCount: 0
  });

  // Guide keyboard to highlight the oldest falling item's first character
  highlightOldestWordTargetKey();
}

function highlightOldestWordTargetKey() {
  if (arcadeActiveWords.length > 0) {
    // Target the one closest to breaching first
    const oldestWord = arcadeActiveWords[0];
    const currentTyped = dom.arcadeInput.value;
    
    if (oldestWord.text.startsWith(currentTyped)) {
      const nextChar = oldestWord.text[currentTyped.length];
      updateKeyboardGuide(nextChar);
    } else {
      updateKeyboardGuide(oldestWord.text[0]);
    }
  } else {
    clearKeyboardGuideHighlights();
  }
}

function updateArcadePhysics() {
  if (!arcadeIsRunning) return;
  
  const currentSpeed = arcadeBaseSpeed + (arcadeLevel * 0.25);
  
  for (let i = arcadeActiveWords.length - 1; i >= 0; i--) {
    const word = arcadeActiveWords[i];
    word.y += currentSpeed;
    word.element.style.top = `${word.y}px`;
    
    // Collision detection with Laser firewall limit
    if (word.y >= arcadeLaserLineY) {
      // Breach! Lose life
      word.element.remove();
      arcadeActiveWords.splice(i, 1);
      
      arcadeLives--;
      arcadeStreak = 0;
      arcadeMultiplier = 1.0;
      updateArcadeStatsUI();
      synth.playError();
      triggerArcadeScreenShake();
      
      if (arcadeLives <= 0) {
        endArcadeGame();
        return;
      }
      
      highlightOldestWordTargetKey();
    }
  }
  
  arcadeAnimationId = requestAnimationFrame(updateArcadePhysics);
}

function triggerArcadeScreenShake() {
  dom.arcadeScreen.classList.remove('shake-screen');
  void dom.arcadeScreen.offsetWidth;
  dom.arcadeScreen.classList.add('shake-screen');
  setTimeout(() => dom.arcadeScreen.classList.remove('shake-screen'), 150);
}

function handleArcadeKeys(e) {
  // Keypress audio sync
  if (e.key === "Backspace") {
    synth.playClick(false, true);
  } else if (e.key === " ") {
    synth.playClick(true);
  } else if (e.key.length === 1) {
    synth.playClick();
  }
}

function processArcadeInput() {
  const currentTyped = dom.arcadeInput.value;
  
  // Highlight matched parts of words dynamically
  arcadeActiveWords.forEach(word => {
    const spans = word.element.querySelectorAll('span');
    
    if (word.text.startsWith(currentTyped) && currentTyped.length > 0) {
      word.matchedCount = currentTyped.length;
      spans.forEach((span, index) => {
        if (index < currentTyped.length) {
          span.className = 'matched';
        } else {
          span.className = 'unmatched';
        }
      });
    } else {
      word.matchedCount = 0;
      spans.forEach(span => span.className = 'unmatched');
    }
  });

  // Verify match completion
  const matchingIndex = arcadeActiveWords.findIndex(word => word.text === currentTyped);
  
  if (matchingIndex !== -1) {
    // Target vaporized!
    const targetWord = arcadeActiveWords[matchingIndex];
    
    // Spawn particles explosion
    spawnVaporizeParticles(targetWord.element.offsetLeft, targetWord.y);
    
    targetWord.element.remove();
    arcadeActiveWords.splice(matchingIndex, 1);
    
    // Recalc score
    const pointsAwarded = Math.round(targetWord.text.length * 10 * arcadeMultiplier);
    arcadeScore += pointsAwarded;
    
    // Streak calculations
    arcadeStreak++;
    if (arcadeStreak % 5 === 0) {
      arcadeMultiplier += 0.2;
    }
    
    // Check level progression every 150 points
    const previousLevel = arcadeLevel;
    arcadeLevel = Math.floor(arcadeScore / 150) + 1;
    if (arcadeLevel > previousLevel) {
      synth.playSuccess();
      adjustArcadeSpawnSpeed();
    } else {
      synth.playSystemBeep(900, 0.05);
    }
    
    // Reset input
    dom.arcadeInput.value = "";
    updateArcadeStatsUI();
  }

  highlightOldestWordTargetKey();
}

function adjustArcadeSpawnSpeed() {
  // Speed up word generation based on levels
  clearInterval(arcadeSpawnTimer);
  arcadeSpawnInterval = Math.max(1000, 3000 - (arcadeLevel * 400));
  arcadeSpawnTimer = setInterval(spawnArcadeWord, arcadeSpawnInterval);
}

function spawnVaporizeParticles(x, y) {
  const particleColors = [varColor('--accent-blue'), varColor('--accent-pink'), varColor('--accent-purple')];
  
  for (let i = 0; i < 15; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = `${x + 20}px`;
    p.style.top = `${y + 10}px`;
    
    // Random trajectories using CSS variables read by keyframes
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.floor(Math.random() * 80) + 30;
    const dx = `${Math.cos(angle) * distance}px`;
    const dy = `${Math.sin(angle) * distance}px`;
    
    p.style.setProperty('--dx', dx);
    p.style.setProperty('--dy', dy);
    
    p.style.backgroundColor = particleColors[Math.floor(Math.random() * particleColors.length)];
    dom.arcadeScreen.appendChild(p);
    
    setTimeout(() => p.remove(), 500);
  }
}

// Utility to read HSL variable values from CSS stylesheet dynamically
function varColor(cssVar) {
  return getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
}

function stopArcadeGame() {
  arcadeIsRunning = false;
  clearInterval(arcadeSpawnTimer);
  cancelAnimationFrame(arcadeAnimationId);
}

function endArcadeGame() {
  stopArcadeGame();
  synth.playError();
  
  dom.arcadeInput.disabled = true;
  dom.arcadeInput.blur();
  
  dom.arcadeFinalScore.textContent = String(arcadeScore).padStart(6, '0');
  dom.gameoverArcadeOverlay.classList.remove('hidden');
  
  // Record session results
  const sessionResult = {
    date: new Date().toLocaleString(),
    mode: `Laser Arcade (Level ${arcadeLevel})`,
    wpm: Math.round(arcadeScore / 10), // approximation index
    accuracy: 100, // standard accuracy for arcade clearance
    errors: 5 - arcadeLives
  };
  
  sessionHistory.unshift(sessionResult);
  saveHistory();
  updateStatsScreen();
  clearKeyboardGuideHighlights();
}


// --- 10. STATISTICS & LOCAL DATABASE PERSISTENCE ---

function loadHistory() {
  const data = localStorage.getItem('cybertype_history');
  if (data) {
    try {
      sessionHistory = JSON.parse(data);
    } catch (e) {
      sessionHistory = [];
    }
  } else {
    sessionHistory = [];
  }
}

function saveHistory() {
  localStorage.setItem('cybertype_history', JSON.stringify(sessionHistory));
}

function updateStatsScreen() {
  // Render list values in table
  dom.historyTbody.innerHTML = '';
  
  if (sessionHistory.length === 0) {
    dom.emptyHistoryMsg.style.display = 'block';
    dom.statsHighScore.textContent = "0";
    dom.statsBestWpm.textContent = "0";
    dom.statsAvgWpm.textContent = "0";
    dom.statsAvgAccuracy.textContent = "0%";
    dom.statsTotalTests.textContent = "0";
    return;
  }
  
  dom.emptyHistoryMsg.style.display = 'none';
  
  let bestWpm = 0;
  let totalWpm = 0;
  let totalAccuracy = 0;
  let arcadeHighScore = 0;
  let speedTestsCount = 0;
  
  sessionHistory.forEach(item => {
    // Add row to table
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.date}</td>
      <td>${item.mode}</td>
      <td>${item.wpm}</td>
      <td>${item.accuracy}%</td>
      <td>${item.errors}</td>
    `;
    dom.historyTbody.appendChild(row);
    
    // Totals calculations
    if (item.mode.includes('Speed Test')) {
      speedTestsCount++;
      totalWpm += item.wpm;
      totalAccuracy += item.accuracy;
      if (item.wpm > bestWpm) {
        bestWpm = item.wpm;
      }
    } else if (item.mode.includes('Laser Arcade')) {
      // Approximated score from stats
      const approxScore = item.wpm * 10;
      if (approxScore > arcadeHighScore) {
        arcadeHighScore = approxScore;
      }
    }
  });
  
  const avgWpm = speedTestsCount > 0 ? Math.round(totalWpm / speedTestsCount) : 0;
  const avgAcc = speedTestsCount > 0 ? Math.round(totalAccuracy / speedTestsCount) : 0;
  
  dom.statsHighScore.textContent = arcadeHighScore;
  dom.statsBestWpm.textContent = bestWpm;
  dom.statsAvgWpm.textContent = avgWpm;
  dom.statsAvgAccuracy.textContent = `${avgAcc}%`;
  dom.statsTotalTests.textContent = speedTestsCount;
  
  dom.clearHistoryBtn.removeEventListener('click', clearHistoryData);
  dom.clearHistoryBtn.addEventListener('click', clearHistoryData);
}

function clearHistoryData() {
  if (confirm("⚠️ System override sequence: Are you sure you want to erase the typing training record?")) {
    sessionHistory = [];
    saveHistory();
    updateStatsScreen();
    synth.playSystemBeep(300, 0.2);
  }
}

// Start Application initialization
document.addEventListener('DOMContentLoaded', initApp);
