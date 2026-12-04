/* ============================================================================
   1. SISTEMA DE ÁUDIO PROCEDURAL (WEB AUDIO API)
============================================================================ */
const AudioSys = {
  ctx: null,
  musicOn: true,
  sfxOn: true,
  musicVol: 0.35,
  sfxVol: 0.6,
  musicTimer: null,
  noteIdx: 0,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.startMusicLoop();
  },

  updateSettings() {
    this.musicOn = document.getElementById('cfg-music-on').checked;
    this.sfxOn = document.getElementById('cfg-sfx-on').checked;
    this.musicVol = parseFloat(document.getElementById('cfg-music-vol').value);
    this.sfxVol = parseFloat(document.getElementById('cfg-sfx-vol').value);
    SaveSys.save();
  },

  syncFromPause() {
    this.musicOn = document.getElementById('pause-music-on').checked;
    this.sfxOn = document.getElementById('pause-sfx-on').checked;
    this.musicVol = parseFloat(document.getElementById('pause-music-vol').value);
    this.sfxVol = parseFloat(document.getElementById('pause-sfx-vol').value);
    document.getElementById('cfg-music-on').checked = this.musicOn;
    document.getElementById('cfg-sfx-on').checked = this.sfxOn;
    document.getElementById('cfg-music-vol').value = this.musicVol;
    document.getElementById('cfg-sfx-vol').value = this.sfxVol;
    SaveSys.save();
  },

  playTone(freq, dur, type = 'sine', vol = 0.2, slide = null) {
    if (!this.sfxOn) return;
    this.init();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, this.ctx.currentTime + dur);
    g.gain.setValueAtTime(vol * this.sfxVol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start();
    o.stop(this.ctx.currentTime + dur);
  },

  sfx(name) {
    if (!this.sfxOn) return;
    switch (name) {
      case 'open': this.playTone(320, 0.14, 'triangle', 0.25, 490); break;
      case 'close': this.playTone(430, 0.12, 'triangle', 0.22, 240); break;
      case 'pop': this.playTone(580, 0.09, 'sine', 0.25, 760); break;
      case 'crack':
        this.playTone(180, 0.08, 'square', 0.2, 90);
        setTimeout(() => this.playTone(400, 0.06, 'triangle', 0.15, 220), 50);
        break;
      case 'mix': this.playTone(260 + Math.random() * 120, 0.07, 'sine', 0.15); break;
      case 'water': this.playTone(720, 0.18, 'sine', 0.12, 520); break;
      case 'ovenDing':
        this.playTone(880, 0.35, 'sine', 0.3);
        setTimeout(() => this.playTone(1174, 0.45, 'sine', 0.3), 180);
        break;
      case 'star':
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.playTone(f, 0.25, 'triangle', 0.25), i * 110));
        break;
      case 'error': this.playTone(200, 0.2, 'sawtooth', 0.15, 140); break;
    }
  },

  startMusicLoop() {
    if (this.musicTimer) return;
    const notes = [523.25, 659.25, 587.33, 440.0, 523.25, 392.0, 440.0, 587.33];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx || this.ctx.state !== 'running') return;
      const f = notes[this.noteIdx % notes.length];
      this.noteIdx++;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.06 * this.musicVol, this.ctx.currentTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.9);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + 0.95);
    }, 950);
  }
};

/* ============================================================================
   2. ILUSTRAÇÕES VETORIAIS (SVG) DOS INGREDIENTES, UTENSÍLIOS E RECEITAS
============================================================================ */
const ITEM_ARTS = {
  milk: `<svg viewBox="0 0 48 54">
    <path d="M16,12 L32,12 L35,20 L35,48 Q35,50 33,50 L15,50 Q13,50 13,48 L13,20 Z" fill="#ffffff" stroke="#5c4338" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="17" y="6" width="14" height="6" rx="2" fill="#74c0fc" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="14" y="25" width="20" height="14" fill="#a5d8ff"/>
    <circle cx="24" cy="32" r="4" fill="#ffffff"/>
  </svg>`,

  eggs: `<svg viewBox="0 0 54 44">
    <rect x="5" y="20" width="44" height="18" rx="5" fill="#e6ccb2" stroke="#5c4338" stroke-width="2.5"/>
    <ellipse cx="15" cy="18" rx="6" ry="8" fill="#fff3e0" stroke="#5c4338" stroke-width="2.2"/>
    <ellipse cx="27" cy="18" rx="6" ry="8" fill="#ffe8cc" stroke="#5c4338" stroke-width="2.2"/>
    <ellipse cx="39" cy="18" rx="6" ry="8" fill="#fff3e0" stroke="#5c4338" stroke-width="2.2"/>
    <path d="M5,26 L49,26" stroke="#5c4338" stroke-width="2"/>
  </svg>`,

  butter: `<svg viewBox="0 0 52 40">
    <rect x="4" y="26" width="44" height="8" rx="4" fill="#f8f9fa" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="11" y="13" width="30" height="14" rx="3" fill="#ffe066" stroke="#5c4338" stroke-width="2.4"/>
    <path d="M16,13 L16,27 M36,13 L36,27" stroke="#f59f00" stroke-width="2"/>
  </svg>`,

  creamcheese: `<svg viewBox="0 0 50 44">
    <ellipse cx="25" cy="33" rx="19" ry="7" fill="#d0ebff" stroke="#5c4338" stroke-width="2.4"/>
    <path d="M6,17 L6,33 A19,7 0 0,0 44,33 L44,17 Z" fill="#ffffff" stroke="#5c4338" stroke-width="2.4"/>
    <ellipse cx="25" cy="17" rx="19" ry="7" fill="#74c0fc" stroke="#5c4338" stroke-width="2.4"/>
    <ellipse cx="25" cy="17" rx="11" ry="3.5" fill="#fff9db"/>
  </svg>`,

  strawberry: `<svg viewBox="0 0 52 44">
    <rect x="6" y="22" width="40" height="17" rx="4" fill="#a8e6cf" stroke="#5c4338" stroke-width="2.3"/>
    <path d="M18,12 C13,12 11,17 13,22 C15,26 18,28 18,28 C18,28 21,26 23,22 C25,17 23,12 18,12 Z" fill="#ff4d6d" stroke="#5c4338" stroke-width="2"/>
    <path d="M33,11 C28,11 26,16 28,21 C30,25 33,27 33,27 C33,27 36,25 38,21 C40,16 38,11 33,11 Z" fill="#ff5d8f" stroke="#5c4338" stroke-width="2"/>
    <path d="M14,13 L18,16 L22,13 M29,12 L33,15 L37,12" fill="none" stroke="#52b788" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,

  chantilly: `<svg viewBox="0 0 46 56">
    <rect x="13" y="20" width="20" height="30" rx="4" fill="#fff0f6" stroke="#5c4338" stroke-width="2.5"/>
    <path d="M16,20 L23,7 L30,20 Z" fill="#ffffff" stroke="#5c4338" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M14,31 Q23,26 32,31 L32,41 Q23,36 14,41 Z" fill="#ff8fab"/>
  </svg>`,

  buttermilk: `<svg viewBox="0 0 48 54">
    <rect x="12" y="16" width="24" height="34" rx="4" fill="#fff9db" stroke="#5c4338" stroke-width="2.5"/>
    <path d="M12,16 L18,9 L30,9 L36,16 Z" fill="#ffe8cc" stroke="#5c4338" stroke-width="2.4" stroke-linejoin="round"/>
    <rect x="15" y="25" width="18" height="14" rx="2" fill="#ffd166"/>
  </svg>`,

  flour: `<svg viewBox="0 0 48 54">
    <path d="M11,14 L37,14 L39,48 Q39,50 36,50 L12,50 Q9,50 9,48 Z" fill="#f8edeb" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M11,14 L14,8 L34,8 L37,14 Z" fill="#e2c5a8" stroke="#5c4338" stroke-width="2.4"/>
    <circle cx="24" cy="31" r="8" fill="#ffb703" opacity="0.85"/>
    <path d="M24,25 L24,37 M21,28 L24,25 L27,28 M21,32 L24,29 L27,32" stroke="#5c4338" stroke-width="1.8" fill="none"/>
  </svg>`,

  sugar: `<svg viewBox="0 0 48 54">
    <rect x="11" y="16" width="26" height="34" rx="6" fill="#e3fafc" stroke="#5c4338" stroke-width="2.5"/>
    <rect x="14" y="10" width="20" height="6" rx="2" fill="#ff8fab" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="15" y="26" width="18" height="13" rx="3" fill="#ffffff" stroke="#5c4338" stroke-width="1.8"/>
    <polygon points="24,28 26,32 30,32 27,34 28,38 24,36 20,38 21,34 18,32 22,32" fill="#ffd166"/>
  </svg>`,

  cocoa: `<svg viewBox="0 0 48 52">
    <rect x="12" y="15" width="24" height="33" rx="4" fill="#7f4f24" stroke="#5c4338" stroke-width="2.5"/>
    <rect x="10" y="10" width="28" height="6" rx="2" fill="#d4a373" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="15" y="23" width="18" height="15" rx="2" fill="#faedcd"/>
    <rect x="19" y="26" width="10" height="9" rx="1" fill="#582f0e"/>
  </svg>`,

  bakingpow: `<svg viewBox="0 0 44 50">
    <rect x="12" y="16" width="20" height="30" rx="5" fill="#fff0f3" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="11" y="11" width="22" height="6" rx="2" fill="#ff758f" stroke="#5c4338" stroke-width="2.4"/>
    <circle cx="22" cy="31" r="6" fill="#ffd166"/>
  </svg>`,

  redcolor: `<svg viewBox="0 0 42 50">
    <rect x="14" y="21" width="14" height="25" rx="4" fill="#ff4d6d" stroke="#5c4338" stroke-width="2.4"/>
    <path d="M17,21 L18,12 L24,12 L25,21 Z" fill="#ffffff" stroke="#5c4338" stroke-width="2.2"/>
    <rect x="18" y="7" width="6" height="6" rx="3" fill="#5c4338"/>
  </svg>`,

  chocochips: `<svg viewBox="0 0 48 52">
    <path d="M11,13 L37,13 L39,47 Q39,49 36,49 L12,49 Q9,49 9,47 Z" fill="#ffe5d9" stroke="#5c4338" stroke-width="2.5"/>
    <path d="M24,23 L29,31 L19,31 Z M18,35 L23,43 L13,43 Z M30,35 L35,43 L25,43 Z" fill="#582f0e"/>
  </svg>`,

  vanilla: `<svg viewBox="0 0 42 52">
    <rect x="13" y="20" width="16" height="28" rx="4" fill="#b08968" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="16" y="11" width="10" height="9" rx="2" fill="#ffe8d6" stroke="#5c4338" stroke-width="2.2"/>
    <circle cx="21" cy="34" r="5" fill="#fff3b0"/>
  </svg>`,

  bowl: `<svg viewBox="0 0 56 44">
    <path d="M7,16 Q9,38 28,38 Q47,38 49,16 Z" fill="#fff0f5" stroke="#5c4338" stroke-width="2.6"/>
    <ellipse cx="28" cy="16" rx="21" ry="5" fill="#ffd6e0" stroke="#5c4338" stroke-width="2.4"/>
    <path d="M11,25 Q28,30 45,25" fill="none" stroke="#ff8fab" stroke-width="2.5"/>
  </svg>`,

  whisk: `<svg viewBox="0 0 44 54">
    <rect x="19" y="5" width="6" height="22" rx="3" fill="#ff8fab" stroke="#5c4338" stroke-width="2.3"/>
    <ellipse cx="22" cy="37" rx="8" ry="11" fill="none" stroke="#5c4338" stroke-width="2.2"/>
    <ellipse cx="22" cy="37" rx="4" ry="11" fill="none" stroke="#8d99ae" stroke-width="2"/>
  </svg>`,

 sieve: `<svg viewBox="0 0 56 44">
    <path d="M16,18 Q18,34 32,34 Q46,34 48,18 Z" fill="#e9ecef" stroke="#5c4338" stroke-width="2.4"/>
    <line x1="4" y1="18" x2="50" y2="18" stroke="#5c4338" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M22,22 L42,22 M24,27 L40,27" stroke="#adb5bd" stroke-width="1.8"/>
  </svg>`,

  cakepan: `<svg viewBox="0 0 56 42">
    <path d="M8,16 L12,34 L44,34 L48,16 Z" fill="#ced4da" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="28" cy="16" rx="20" ry="5" fill="#adb5bd" stroke="#5c4338" stroke-width="2.4"/>
  </svg>`,

  bakingtray: `<svg viewBox="0 0 56 40">
    <polygon points="6,24 14,14 42,14 50,24" fill="#dee2e6" stroke="#5c4338" stroke-width="2.4" stroke-linejoin="round"/>
    <rect x="6" y="24" width="44" height="6" rx="2" fill="#adb5bd" stroke="#5c4338" stroke-width="2.4"/>
  </svg>`,

 spatula: `<svg viewBox="0 0 44 54">
    <rect x="20" y="5" width="5" height="24" rx="2.5" fill="#d4a373" stroke="#5c4338" stroke-width="2.2"/>
    <rect x="14" y="28" width="17" height="18" rx="4" fill="#ff8fab" stroke="#5c4338" stroke-width="2.4"/>
  </svg>`,

  scoop: `<svg viewBox="0 0 46 52">
    <rect x="20" y="5" width="5" height="23" rx="2.5" fill="#74c69d" stroke="#5c4338" stroke-width="2.2"/>
    <path d="M13,28 A9,9 0 0,0 32,28 Z" fill="#ced4da" stroke="#5c4338" stroke-width="2.4"/>
  </svg>`,

  pipingbag: `<svg viewBox="0 0 48 52">
    <polygon points="12,10 36,10 24,42" fill="#ffffff" stroke="#5c4338" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M15,18 L33,18 M18,26 L30,26" stroke="#ff8fab" stroke-width="2.5"/>
    <polygon points="21,41 27,41 24,48" fill="#adb5bd" stroke="#5c4338" stroke-width="1.8"/>
  </svg>`,

  measurer: `<svg viewBox="0 0 52 44">
    <path d="M14,14 L18,36 L38,36 L42,14 Z" fill="#d0ebff" stroke="#5c4338" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M41,18 L48,18 L48,26 L40,26" fill="none" stroke="#5c4338" stroke-width="2.4"/>
    <line x1="22" y1="21" x2="30" y2="21" stroke="#ff5d8f" stroke-width="2"/>
    <line x1="22" y1="27" x2="28" y2="27" stroke="#ff5d8f" stroke-width="2"/>
  </svg>`,

  recipe_cake_straw: `<svg viewBox="0 0 60 54">
    <rect x="10" y="24" width="40" height="22" rx="5" fill="#ffd6e0" stroke="#5c4338" stroke-width="2.6"/>
    <path d="M10,26 Q16,32 22,26 Q28,32 34,26 Q40,32 46,26 L50,24 L10,24 Z" fill="#ffffff"/>
    <circle cx="30" cy="18" r="6" fill="#ff4d6d" stroke="#5c4338" stroke-width="2.2"/>
  </svg>`,

  recipe_red_velvet: `<svg viewBox="0 0 60 54">
    <rect x="10" y="22" width="40" height="24" rx="5" fill="#c92a42" stroke="#5c4338" stroke-width="2.6"/>
    <rect x="10" y="31" width="40" height="5" fill="#fff9db"/>
    <rect x="10" y="20" width="40" height="6" rx="3" fill="#fff9db" stroke="#5c4338" stroke-width="2.2"/>
  </svg>`,

  recipe_cookie: `<svg viewBox="0 0 60 54">
    <circle cx="30" cy="28" r="18" fill="#d99b66" stroke="#5c4338" stroke-width="2.6"/>
    <circle cx="23" cy="22" r="3" fill="#4a2c18"/>
    <circle cx="35" cy="24" r="3" fill="#4a2c18"/>
    <circle cx="28" cy="34" r="3.2" fill="#4a2c18"/>
    <circle cx="37" cy="33" r="2.5" fill="#4a2c18"/>
  </svg>`,

  recipe_cupcake: `<svg viewBox="0 0 60 54">
    <polygon points="16,28 44,28 40,46 20,46" fill="#ff8fab" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14,28 Q14,14 30,14 Q46,14 46,28 Z" fill="#fff3b0" stroke="#5c4338" stroke-width="2.5"/>
    <circle cx="30" cy="11" r="4" fill="#ff4d6d" stroke="#5c4338" stroke-width="2"/>
  </svg>`,

  recipe_rainbow: `<svg viewBox="0 0 60 54">
    <rect x="10" y="20" width="40" height="26" rx="5" fill="#ffd1dc" stroke="#5c4338" stroke-width="2.6"/>
    <rect x="12" y="26" width="36" height="4" fill="#ffd166"/>
    <rect x="12" y="32" width="36" height="4" fill="#a8e6cf"/>
    <rect x="12" y="38" width="36" height="4" fill="#a5d8ff"/>
  </svg>`,

  cheese: `<svg viewBox="0 0 52 44">
    <path d="M8,32 L26,11 L44,24 L44,35 L8,35 Z" fill="#ffd166" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="23" cy="27" r="3" fill="#f4a261"/>
    <circle cx="34" cy="29" r="2.5" fill="#f4a261"/>
    <circle cx="29" cy="20" r="2" fill="#f4a261"/>
  </svg>`,

  herbs: `<svg viewBox="0 0 46 52">
    <rect x="13" y="18" width="20" height="30" rx="5" fill="#d8f3dc" stroke="#5c4338" stroke-width="2.4"/>
    <rect x="12" y="12" width="22" height="6" rx="2" fill="#74c69d" stroke="#5c4338" stroke-width="2.3"/>
    <path d="M23,39 Q17,32 19,25 Q23,31 23,39 Q29,32 27,25 Q23,31 23,39 Z" fill="#40916c"/>
  </svg>`,

  recipe_pao_queijo: `<svg viewBox="0 0 60 54">
    <ellipse cx="22" cy="34" rx="13" ry="10" fill="#f4c97a" stroke="#5c4338" stroke-width="2.5"/>
    <ellipse cx="39" cy="34" rx="13" ry="10" fill="#eab65d" stroke="#5c4338" stroke-width="2.5"/>
    <ellipse cx="30" cy="24" rx="14" ry="11" fill="#ffd98e" stroke="#5c4338" stroke-width="2.5"/>
  </svg>`,

  recipe_muffin: `<svg viewBox="0 0 60 54">
    <polygon points="17,28 43,28 39,46 21,46" fill="#a5d8ff" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M13,28 Q13,13 30,13 Q47,13 47,28 Z" fill="#f4c97a" stroke="#5c4338" stroke-width="2.5"/>
    <circle cx="24" cy="21" r="2.5" fill="#52b788"/>
    <circle cx="35" cy="19" r="2.5" fill="#40916c"/>
    <circle cx="30" cy="25" r="2.3" fill="#ffd166"/>
  </svg>`,

  recipe_empada: `<svg viewBox="0 0 60 54">
    <polygon points="13,26 47,26 41,45 19,45" fill="#e6b87d" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="30" cy="26" rx="18" ry="6" fill="#ffd166" stroke="#5c4338" stroke-width="2.5"/>
    <circle cx="30" cy="26" r="3" fill="#52b788"/>
  </svg>`,

  recipe_tart: `<svg viewBox="0 0 60 54">
    <path d="M10,28 L50,28 L45,45 L15,45 Z" fill="#deb374" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="12" y="23" width="36" height="6" rx="3" fill="#fff9db" stroke="#5c4338" stroke-width="2.2"/>
    <circle cx="22" cy="20" r="3" fill="#52b788" stroke="#5c4338" stroke-width="1.5"/>
    <circle cx="30" cy="19" r="3" fill="#40916c" stroke="#5c4338" stroke-width="1.5"/>
    <circle cx="38" cy="20" r="3" fill="#52b788" stroke="#5c4338" stroke-width="1.5"/>
  </svg>`,

  recipe_quiche: `<svg viewBox="0 0 60 54">
    <path d="M9,26 L51,26 L46,45 L14,45 Z" fill="#d99b66" stroke="#5c4338" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="30" cy="26" rx="21" ry="6" fill="#ffe066" stroke="#5c4338" stroke-width="2.4"/>
    <circle cx="23" cy="26" r="2.5" fill="#52b788"/>
    <circle cx="36" cy="26" r="2.5" fill="#ff5d8f"/>
  </svg>`,
};




function getItemArt(id) {
  return ITEM_ARTS[id] || ITEM_ARTS.bowl;
}

/* ============================================================================
   3. CATÁLOGO DE ITENS, MÓVEIS E RECEITAS
============================================================================ */
const ITEMS = {
  milk:       { name: 'Leite', loc: 'fridge', shelf: 1, unit: 'ml', stepVal: 50, min: 50, max: 400 },
  buttermilk: { name: 'Leitelho', loc: 'fridge', shelf: 1, unit: 'ml', stepVal: 50, min: 50, max: 300 },
  chantilly:  { name: 'Chantilly', loc: 'fridge', shelf: 1, unit: 'ml', stepVal: 50, min: 50, max: 300 },
  eggs:       { name: 'Ovos', loc: 'fridge', shelf: 2, unit: 'un', stepVal: 1, min: 1, max: 6 },
  butter:     { name: 'Manteiga', loc: 'fridge', shelf: 2, unit: 'g', stepVal: 25, min: 25, max: 250 },
  creamcheese:{ name: 'Cream Cheese', loc: 'fridge', shelf: 2, unit: 'g', stepVal: 50, min: 50, max: 300 },
  strawberry: { name: 'Morangos', loc: 'fridge', shelf: 'crisper', unit: 'un', stepVal: 2, min: 2, max: 12 },
  cheese:     { name: 'Queijo Ralado', loc: 'fridge', shelf: 1, unit: 'g', stepVal: 50, min: 50, max: 300 },
  flour:      { name: 'Farinha', loc: 'pantry', shelf: 1, unit: 'xíc', stepVal: 0.5, min: 0.5, max: 4 },
  sugar:      { name: 'Açúcar', loc: 'pantry', shelf: 1, unit: 'xíc', stepVal: 0.5, min: 0.5, max: 3 },
  cocoa:      { name: 'Cacau em Pó', loc: 'pantry', shelf: 1, unit: 'colher', stepVal: 1, min: 1, max: 6 },
  bakingpow:  { name: 'Fermento', loc: 'pantry', shelf: 2, unit: 'colher', stepVal: 1, min: 1, max: 4 },
  redcolor:   { name: 'Corante Vermelho', loc: 'pantry', shelf: 2, unit: 'gotas', stepVal: 5, min: 5, max: 25 },
  chocochips: { name: 'Gotas Chocolate', loc: 'pantry', shelf: 2, unit: 'xíc', stepVal: 0.5, min: 0.5, max: 2 },
  vanilla:    { name: 'Baunilha', loc: 'pantry', shelf: 2, unit: 'colher', stepVal: 1, min: 1, max: 4 },
  herbs:      { name: 'Ervas Finas', loc: 'pantry', shelf: 2, unit: 'colher', stepVal: 1, min: 1, max: 4 },
  bowl:       { name: 'Tigela', loc: 'utensils', shelf: 1, isTool: true },
  whisk:      { name: 'Batedor', loc: 'utensils', shelf: 1, isTool: true },
  sieve:      { name: 'Peneira', loc: 'utensils', shelf: 1, isTool: true },
  cakepan:    { name: 'Forma de Bolo', loc: 'utensils', shelf: 2, isTool: true },
  bakingtray: { name: 'Assadeira', loc: 'utensils', shelf: 2, isTool: true },

  spatula:    { name: 'Espátula', loc: 'drawers', isTool: true },
  scoop:      { name: 'Colher Massa', loc: 'drawers', isTool: true },
  pipingbag:  { name: 'Saco Confeitar', loc: 'drawers', isTool: true },
  measurer:   { name: 'Medidores', loc: 'drawers', isTool: true }
};

const RECIPES = [
  {
    id: 'strawberry_cake',
    name: 'Bolo de Morango',
    category: 'Bolos',
    artKey: 'recipe_cake_straw',
    difficulty: 'Fácil',
    timeEst: '3 min',
    temp: 180,
    unlockStars: 0,
    batterColor: '#ffd6e0',
    bakedColor: '#f3c6a5',
    shape: 'cake',
    desc: 'Um bolo fofinho e delicado com morangos frescos e cobertura de chantilly.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Abra o armário de utensílios e pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Abra a despensa e meça 2 xíc de Farinha.' },
      { type: 'minigame', mg: 'sift', tool: 'sieve', text: 'Pegue a Peneira no armário para peneirar a farinha.' },
      { type: 'measure', item: 'sugar', target: 1, text: 'Adicione 1 xíc de Açúcar da despensa.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Abra a geladeira e adicione 100 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 3, text: 'Pegue os Ovos na geladeira e quebre 3 unidades.' },
      { type: 'measure', item: 'milk', target: 200, text: 'Adicione 200 ml de Leite da geladeira.' },
      { type: 'measure', item: 'strawberry', target: 6, text: 'Pegue 6 Morangos na gaveta da geladeira.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento da despensa.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Pegue o Batedor e misture bem a massa.' },
      { type: 'tool', item: 'cakepan', text: 'Pegue a Forma de Bolo para transferir a massa.' },
      { type: 'oven', temp: 180, text: 'Abra o Forno, ajuste para 180°C e asse até o ponto perfeito!' },
      { type: 'decor', text: 'Decore seu Bolo de Morango com chantilly e frutas!' }
    ]
  },
  {
    id: 'red_velvet',
    name: 'Bolo Red Velvet',
    category: 'Bolos',
    artKey: 'recipe_red_velvet',
    difficulty: 'Médio',
    timeEst: '4 min',
    temp: 180,
    unlockStars: 0,
    batterColor: '#c92a42',
    bakedColor: '#a61e34',
    shape: 'cake',
    desc: 'Clássico veludo vermelho com cacau, leitelho e cobertura de cream cheese.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela no armário de utensílios.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha na despensa.' },
      { type: 'measure', item: 'cocoa', target: 2, text: 'Adicione 2 colheres de Cacau em Pó.' },
      { type: 'measure', item: 'sugar', target: 1.5, text: 'Adicione 1.5 xíc de Açúcar.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga da geladeira.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 2, text: 'Pegue os Ovos na geladeira e quebre 2 unidades.' },
      { type: 'measure', item: 'buttermilk', target: 200, text: 'Adicione 200 ml de Leitelho da geladeira.' },
      { type: 'measure', item: 'redcolor', target: 15, text: 'Adicione 15 gotas de Corante Vermelho.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Use o Batedor para deixar a massa aveludada.' },
      { type: 'tool', item: 'cakepan', text: 'Transfira a massa para a Forma de Bolo.' },
      { type: 'oven', temp: 180, text: 'Asse no Forno a 180°C até ficar perfeito!' },
      { type: 'decor', text: 'Decore com Cream Cheese e detalhes especiais!' }
    ]
  },
  {
    id: 'choco_cookies',
    name: 'Biscoitos com Gotas',
    category: 'Biscoitos',
    artKey: 'recipe_cookie',
    difficulty: 'Fácil',
    timeEst: '3 min',
    temp: 190,
    unlockStars: 0,
    batterColor: '#e6be9a',
    bakedColor: '#c98e5b',
    shape: 'cookie',
    desc: 'Biscoitos amanteigados crocantes por fora e macios com gotas de chocolate.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela no armário de utensílios.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga da geladeira.' },
      { type: 'measure', item: 'sugar', target: 1, text: 'Adicione 1 xíc de Açúcar da despensa.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 1, text: 'Pegue os Ovos na geladeira e quebre 1 unidade.' },
      { type: 'measure', item: 'vanilla', target: 1, text: 'Adicione 1 colher de Baunilha.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Adicione 2 xíc de Farinha.' },
      { type: 'measure', item: 'chocochips', target: 1, text: 'Adicione 1 xíc de Gotas de Chocolate.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'minigame', mg: 'mix', tool: 'spatula', text: 'Abra as gavetas, pegue a Espátula e misture.' },
      { type: 'tool', item: 'bakingtray', text: 'Pegue a Assadeira para moldar os biscoitos.' },
      { type: 'oven', temp: 190, text: 'Asse no Forno a 190°C até dourar!' },
      { type: 'decor', text: 'Finalize seus biscoitos com calda ou confeitos!' }
    ]
  },
  {
    id: 'vanilla_cupcake',
    name: 'Cupcake de Baunilha',
    category: 'Cupcakes',
    artKey: 'recipe_cupcake',
    difficulty: 'Médio',
    timeEst: '3 min',
    temp: 170,
    unlockStars: 3,
    batterColor: '#fff0c2',
    bakedColor: '#e8c07d',
    shape: 'cupcake',
    desc: 'Receita Desbloqueável! Cupcake aerado de baunilha com glacê colorido.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 1.5, text: 'Meça 1.5 xíc de Farinha.' },
      { type: 'measure', item: 'sugar', target: 1, text: 'Adicione 1 xíc de Açúcar.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 2, text: 'Quebre 2 Ovos na tigela.' },
      { type: 'measure', item: 'milk', target: 150, text: 'Adicione 150 ml de Leite.' },
      { type: 'measure', item: 'vanilla', target: 2, text: 'Adicione 2 colheres de Baunilha.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Bata a massa com o Batedor.' },
      { type: 'tool', item: 'cakepan', text: 'Coloque a massa na Forma.' },
      { type: 'oven', temp: 170, text: 'Asse no Forno a 170°C!' },
      { type: 'decor', text: 'Decore seu Cupcake de Baunilha!' }
    ]
  },
  {
    id: 'rainbow_secret',
    name: 'Bolo Secreto Arco-Íris',
    category: 'Sobremesas',
    artKey: 'recipe_rainbow',
    difficulty: 'Chef',
    timeEst: '4 min',
    temp: 180,
    unlockStars: 8,
    batterColor: '#ffd1dc',
    bakedColor: '#f7d6e0',
    shape: 'cake',
    desc: 'Receita Secreta! Um bolo mágico pastel digno de uma confeiteira mestre.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 2.5, text: 'Meça 2.5 xíc de Farinha.' },
      { type: 'measure', item: 'sugar', target: 1.5, text: 'Adicione 1.5 xíc de Açúcar.' },
      { type: 'measure', item: 'butter', target: 150, text: 'Adicione 150 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 3, text: 'Quebre 3 Ovos.' },
      { type: 'measure', item: 'milk', target: 200, text: 'Adicione 200 ml de Leite.' },
      { type: 'measure', item: 'vanilla', target: 2, text: 'Adicione 2 colheres de Baunilha.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Bata bem a massa mágica!' },
      { type: 'tool', item: 'cakepan', text: 'Despeje na Forma de Bolo.' },
      { type: 'oven', temp: 180, text: 'Asse a 180°C até o ponto perfeito!' },
      { type: 'decor', text: 'Decore seu Bolo Arco-Íris com criatividade!' }
    ]
  },
  {
    id: 'pao_de_queijo',
    name: 'Pão de Queijo',
    category: 'Salgados',
    artKey: 'recipe_pao_queijo',
    difficulty: 'Fácil',
    timeEst: '3 min',
    temp: 200,
    unlockStars: 0,
    batterColor: '#fff3b0',
    bakedColor: '#f4c97a',
    shape: 'cookie',
    desc: 'Salgado quentinho e crocante por fora com muito queijo derretido por dentro.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela no armário de utensílios.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha/Polvilho na despensa.' },
      { type: 'measure', item: 'milk', target: 150, text: 'Adicione 150 ml de Leite da geladeira.' },
      { type: 'measure', item: 'butter', target: 50, text: 'Adicione 50 g de Manteiga da geladeira.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 2, text: 'Quebre 2 Ovos na tigela.' },
      { type: 'measure', item: 'cheese', target: 200, text: 'Adicione 200 g de Queijo Ralado da geladeira.' },
      { type: 'minigame', mg: 'mix', tool: 'spatula', text: 'Pegue a Espátula nas gavetas e misture a massa.' },
      { type: 'tool', item: 'bakingtray', text: 'Coloque as bolinhas na Assadeira.' },
      { type: 'oven', temp: 200, text: 'Asse no Forno a 200°C até dourar!' },
      { type: 'decor', text: 'Finalize com um toque especial de queijo ou ervas!' }
    ]
  },
  {
    id: 'savory_muffin',
    name: 'Muffin de Queijo & Ervas',
    category: 'Salgados',
    artKey: 'recipe_muffin',
    difficulty: 'Médio',
    timeEst: '3 min',
    temp: 185,
    unlockStars: 5,
    batterColor: '#fff1c9',
    bakedColor: '#e5b869',
    shape: 'cupcake',
    desc: 'Muffin salgado fofinho com queijo derretido e aroma fresco de ervas finas.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha.' },
      { type: 'minigame', mg: 'sift', tool: 'sieve', text: 'Peneire a farinha com a Peneira.' },
      { type: 'measure', item: 'butter', target: 75, text: 'Adicione 75 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 2, text: 'Quebre 2 Ovos.' },
      { type: 'measure', item: 'milk', target: 150, text: 'Adicione 150 ml de Leite.' },
      { type: 'measure', item: 'cheese', target: 120, text: 'Adicione 120 g de Queijo Ralado.' },
      { type: 'measure', item: 'herbs', target: 1, text: 'Adicione 1 colher de Ervas Finas da despensa.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Misture delicadamente com o Batedor.' },
      { type: 'tool', item: 'cakepan', text: 'Transfira para a Forma.' },
      { type: 'oven', temp: 185, text: 'Asse no Forno a 185°C!' },
      { type: 'decor', text: 'Decore seu Muffin salgado com ervas e queijo!' }
    ]
  },
  {
    id: 'cheese_empada',
    name: 'Empadinha de Queijo',
    category: 'Salgados',
    artKey: 'recipe_empada',
    difficulty: 'Médio',
    timeEst: '4 min',
    temp: 190,
    unlockStars: 10,
    batterColor: '#ffe8b6',
    bakedColor: '#e6b87d',
    shape: 'cupcake',
    desc: 'Massa podre que derrete na boca com recheio cremoso de queijo e ervas.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 2.5, text: 'Meça 2.5 xíc de Farinha.' },
      { type: 'measure', item: 'butter', target: 150, text: 'Adicione 150 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 1, text: 'Quebre 1 Ovo na massa.' },
      { type: 'measure', item: 'cheese', target: 150, text: 'Adicione 150 g de Queijo Ralado.' },
      { type: 'measure', item: 'creamcheese', target: 100, text: 'Adicione 100 g de Cream Cheese.' },
      { type: 'measure', item: 'herbs', target: 1, text: 'Adicione 1 colher de Ervas Finas da despensa.' },
      { type: 'minigame', mg: 'mix', tool: 'spatula', text: 'Misture o recheio com a Espátula.' },
      { type: 'tool', item: 'cakepan', text: 'Modele nas forminhas.' },
      { type: 'oven', temp: 190, text: 'Asse a 190°C até dourar!' },
      { type: 'decor', text: 'Finalize suas empadinhas!' }
    ]
  },
  {
    id: 'herb_focaccia',
    name: 'Focaccia de Ervas & Cream Cheese',
    category: 'Salgados',
    artKey: 'recipe_tart',
    difficulty: 'Chef',
    timeEst: '4 min',
    temp: 200,
    unlockStars: 14,
    batterColor: '#f7ead2',
    bakedColor: '#deb374',
    shape: 'cake',
    desc: 'Pão artesanal macio por dentro e dourado por fora com cobertura cremosa de ervas.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 3, text: 'Meça 3 xíc de Farinha.' },
      { type: 'minigame', mg: 'sift', tool: 'sieve', text: 'Peneire a farinha com a Peneira.' },
      { type: 'measure', item: 'milk', target: 200, text: 'Adicione 200 ml de Leite morno.' },
      { type: 'measure', item: 'butter', target: 60, text: 'Adicione 60 g de Manteiga.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'measure', item: 'herbs', target: 2, text: 'Adicione 2 colheres de Ervas Finas.' },
      { type: 'minigame', mg: 'mix', tool: 'spatula', text: 'Sove e misture a massa com a Espátula.' },
      { type: 'tool', item: 'bakingtray', text: 'Acomode a massa na Assadeira.' },
      { type: 'oven', temp: 200, text: 'Asse a 200°C até ficar bem dourada!' },
      { type: 'decor', text: 'Finalize com cream cheese, queijo e ervas frescas!' }
    ]
  },
  {
    id: 'pastel_quiche',
    name: 'Quiche Secreta da Chef',
    category: 'Salgados',
    artKey: 'recipe_quiche',
    difficulty: 'Chef',
    timeEst: '4 min',
    temp: 180,
    unlockStars: 18,
    batterColor: '#fff0b3',
    bakedColor: '#e3b261',
    shape: 'cake',
    desc: 'Receita Secreta Salgada! Quiche francesa cremosa de três queijos e ervas.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 3, text: 'Quebre 3 Ovos.' },
      { type: 'measure', item: 'milk', target: 150, text: 'Adicione 150 ml de Leite.' },
      { type: 'measure', item: 'cheese', target: 200, text: 'Adicione 200 g de Queijo Ralado.' },
      { type: 'measure', item: 'creamcheese', target: 100, text: 'Adicione 100 g de Cream Cheese.' },
      { type: 'measure', item: 'herbs', target: 2, text: 'Adicione 2 colheres de Ervas Finas.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Bata o creme da quiche com o Batedor.' },
      { type: 'tool', item: 'cakepan', text: 'Despeje na Forma.' },
      { type: 'oven', temp: 180, text: 'Asse a 180°C até gratinar!' },
      { type: 'decor', text: 'Finalize a apresentação da sua Quiche!' }
    ]
  }
];

const DECOR_UNLOCKS = [
  { id: 'clock',  domId: 'deco-clock',  name: 'Relógio Pastel',       stars: 2, desc: 'Relógio retrô na parede' },
  { id: 'jars',   domId: 'deco-jars',   name: 'Potes de Mantimentos', stars: 4, desc: 'Trio de potes na bancada' },
  { id: 'kettle', domId: 'deco-kettle', name: 'Chaleira Retrô',       stars: 6, desc: 'Chaleira azul no fogão' },
  { id: 'rug',    domId: 'deco-rug',    name: 'Tapete Aconchegante',  stars: 9, desc: 'Tapete listrado no piso' }
];

const WINDOW_PLANTS = [
  {
    id: 'snake',
    name: 'Espada',
    svg: (c) => `
      <svg viewBox="0 0 44 54" width="48" height="58">
        <path d="M11,28 L33,28 L29,51 L15,51 Z" fill="#e07a5f" stroke="#5c4338" stroke-width="2.5"/>
        <rect x="9" y="24" width="26" height="6" rx="2.5" fill="#f2cc8f" stroke="#5c4338" stroke-width="2.5"/>
        <path d="M22,24 Q10,12 14,3 Q22,11 22,24 Z" fill="${c}" stroke="#5c4338" stroke-width="2.2"/>
        <path d="M22,24 Q34,12 30,3 Q22,11 22,24 Z" fill="${c}" filter="brightness(0.86)" stroke="#5c4338" stroke-width="2.2"/>
        <path d="M22,24 Q16,8 22,2 Q28,8 22,24 Z" fill="${c}" stroke="#5c4338" stroke-width="2"/>
      </svg>`
  },
  {
    id: 'cactus',
    name: 'Cacto',
    svg: (c) => `
      <svg viewBox="0 0 44 54" width="48" height="58">
        <path d="M11,29 L33,29 L29,51 L15,51 Z" fill="#e07a5f" stroke="#5c4338" stroke-width="2.5"/>
        <rect x="9" y="25" width="26" height="6" rx="2.5" fill="#f2cc8f" stroke="#5c4338" stroke-width="2.5"/>
        <path d="M17,25 L17,11 A5,5 0 0,1 27,11 L27,25 Z" fill="${c}" stroke="#5c4338" stroke-width="2.3"/>
        <path d="M17,18 L12,18 A3,3 0 0,1 12,12 L14,12 L14,15 L17,15" fill="${c}" stroke="#5c4338" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M27,16 L32,16 A3,3 0 0,0 32,10 L30,10 L30,13 L27,13" fill="${c}" stroke="#5c4338" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="22" cy="5.5" r="3" fill="#ff8fab" stroke="#5c4338" stroke-width="1.6"/>
      </svg>`
  },
  {
    id: 'succulent',
    name: 'Suculenta',
    svg: (c) => `
      <svg viewBox="0 0 44 54" width="48" height="58">
        <path d="M11,30 L33,30 L29,51 L15,51 Z" fill="#e07a5f" stroke="#5c4338" stroke-width="2.5"/>
        <rect x="9" y="26" width="26" height="6" rx="2.5" fill="#f2cc8f" stroke="#5c4338" stroke-width="2.5"/>
        <ellipse cx="14" cy="22" rx="6" ry="4" transform="rotate(-25 14 22)" fill="${c}" stroke="#5c4338" stroke-width="2"/>
        <ellipse cx="30" cy="22" rx="6" ry="4" transform="rotate(25 30 22)" fill="${c}" stroke="#5c4338" stroke-width="2"/>
        <ellipse cx="18" cy="17" rx="5.5" ry="4.5" transform="rotate(-15 18 17)" fill="${c}" filter="brightness(1.08)" stroke="#5c4338" stroke-width="2"/>
        <ellipse cx="26" cy="17" rx="5.5" ry="4.5" transform="rotate(15 26 17)" fill="${c}" filter="brightness(1.08)" stroke="#5c4338" stroke-width="2"/>
        <ellipse cx="22" cy="15" rx="4.5" ry="5" fill="${c}" filter="brightness(1.16)" stroke="#5c4338" stroke-width="2"/>
      </svg>`
  },
  {
    id: 'flower',
    name: 'Florzinha',
    svg: (c) => `
      <svg viewBox="0 0 44 54" width="48" height="58">
        <path d="M11,29 L33,29 L29,51 L15,51 Z" fill="#e07a5f" stroke="#5c4338" stroke-width="2.5"/>
        <rect x="9" y="25" width="26" height="6" rx="2.5" fill="#f2cc8f" stroke="#5c4338" stroke-width="2.5"/>
        <line x1="22" y1="25" x2="22" y2="12" stroke="#52b788" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="17" cy="20" rx="4.5" ry="2.5" transform="rotate(-20 17 20)" fill="#74c69d" stroke="#5c4338" stroke-width="1.8"/>
        <ellipse cx="27" cy="19" rx="4.5" ry="2.5" transform="rotate(20 27 19)" fill="#74c69d" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="22" cy="7" r="3.2" fill="${c}" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="17.5" cy="10.5" r="3.2" fill="${c}" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="26.5" cy="10.5" r="3.2" fill="${c}" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="19" cy="15" r="3.2" fill="${c}" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="25" cy="15" r="3.2" fill="${c}" stroke="#5c4338" stroke-width="1.8"/>
        <circle cx="22" cy="11.5" r="3" fill="#ffd166" stroke="#5c4338" stroke-width="1.6"/>
      </svg>`
  }
];

/* ============================================================================
   4. SALVAMENTO AUTOMÁTICO (localStorage)
============================================================================ */
const SaveSys = {
  KEY: 'cozy_baking_save_v2',
  data: {
    stars: {},
    history: [],
    custom: {
      fridge: '#a8e6cf',
      cabinet: '#f8b8c8',
      wall: '#fff3e6',
      curtain: '#ffd1dc',
      plantType: 'snake',
      plantColor: '#81b29a',
      magnets: true,
      decos: {
        clock: true,
        jars: true,
        kettle: true,
        rug: true
      }
    },
    weatherIdx: 0,
    musicOn: true,
    sfxOn: true,
    musicVol: 0.35,
    sfxVol: 0.6
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = Object.assign(this.data, parsed);
        if (!this.data.custom.decos) {
          this.data.custom.decos = { clock: true, jars: true, kettle: true, rug: true };
        }
      }
    } catch (e) {}
    this.applyCustom();
    document.getElementById('cfg-music-on').checked = this.data.musicOn;
    document.getElementById('cfg-sfx-on').checked = this.data.sfxOn;
    document.getElementById('cfg-music-vol').value = this.data.musicVol;
    document.getElementById('cfg-sfx-vol').value = this.data.sfxVol;
    AudioSys.musicOn = this.data.musicOn;
    AudioSys.sfxOn = this.data.sfxOn;
    AudioSys.musicVol = this.data.musicVol;
    AudioSys.sfxVol = this.data.sfxVol;
    this.updateStarCounter();
  },

  save() {
    this.data.musicOn = AudioSys.musicOn;
    this.data.sfxOn = AudioSys.sfxOn;
    this.data.musicVol = AudioSys.musicVol;
    this.data.sfxVol = AudioSys.sfxVol;
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {}
    this.updateStarCounter();
  },

  totalStars() {
    return Object.values(this.data.stars).reduce((a, b) => a + b, 0);
  },

  updateStarCounter() {
    document.getElementById('menu-total-stars').textContent = this.totalStars();
  },

applyCustom() {
    const r = document.documentElement.style;
    const c = this.data.custom;
    r.setProperty('--fridge-color', c.fridge);
    r.setProperty('--cabinet-color', c.cabinet);
    r.setProperty('--wall-bg', c.wall);
    r.setProperty('--curtain-color', c.curtain);

    const plantEl = document.getElementById('window-plant');
    if (plantEl) {
      const plantObj = WINDOW_PLANTS.find(p => p.id === (c.plantType || 'snake')) || WINDOW_PLANTS[0];
      plantEl.innerHTML = plantObj.svg(c.plantColor || '#81b29a');
    }

    const fridgeEl = document.getElementById('furn-fridge');
    if (fridgeEl) fridgeEl.classList.toggle('no-magnets', c.magnets === false);

    const total = this.totalStars();
    const decos = c.decos || {};
    DECOR_UNLOCKS.forEach(d => {
      const el = document.getElementById(d.domId);
      if (!el) return;
      const unlocked = total >= d.stars;
      const enabled = decos[d.id] !== false;
      el.classList.toggle('deco-hidden', !(unlocked && enabled));
    });
  },

  resetAll() {
    localStorage.removeItem(this.KEY);
    location.reload();
  }
};

/* ============================================================================
   5. INTERFACE DA COZINHA (MÓVEIS ARTICULADOS, PRATELEIRAS REAIS, CLIMA)
============================================================================ */
const KitchenUI = {
  weathers: [
    { cls: 'weather-sunny', label: 'Sol' },
    { cls: 'weather-rainy', label: 'Chuva' },
    { cls: 'weather-sunset', label: 'Tarde' },
    { cls: 'weather-night', label: 'Noite' }
  ],

  createShelfItemElement(id, item) {
    const el = document.createElement('div');
    el.className = 'shelf-item';
    el.id = 'item-card-' + id;
    el.innerHTML = `
      <div class="shelf-item-art">${getItemArt(id)}</div>
      <div class="shelf-item-tag">${item.name}</div>
    `;
    el.onclick = (e) => {
      e.stopPropagation();
      Game.onItemSelected(id);
    };
    return el;
  },

  init() {
    const fridgeGrid = document.getElementById('grid-fridge');
    const fridgeCrisper = document.getElementById('grid-fridge-crisper');
    fridgeGrid.innerHTML = '';
    fridgeCrisper.innerHTML = '';

    const fridgeShelf1 = document.createElement('div');
    fridgeShelf1.className = 'real-shelf-row';
    const fridgeShelf2 = document.createElement('div');
    fridgeShelf2.className = 'real-shelf-row';

    Object.entries(ITEMS).forEach(([id, item]) => {
      if (item.loc !== 'fridge') return;
      const el = this.createShelfItemElement(id, item);
      if (item.shelf === 1) fridgeShelf1.appendChild(el);
      else if (item.shelf === 2) fridgeShelf2.appendChild(el);
      else fridgeCrisper.appendChild(el);
    });
    fridgeGrid.appendChild(fridgeShelf1);
    fridgeGrid.appendChild(fridgeShelf2);

    const pantryGrid = document.getElementById('grid-pantry');
    pantryGrid.innerHTML = '';
    const pantryS1 = document.createElement('div');
    pantryS1.className = 'real-shelf-row';
    const pantryS2 = document.createElement('div');
    pantryS2.className = 'real-shelf-row';

    Object.entries(ITEMS).forEach(([id, item]) => {
      if (item.loc !== 'pantry') return;
      const el = this.createShelfItemElement(id, item);
      if (item.shelf === 1) pantryS1.appendChild(el);
      else pantryS2.appendChild(el);
    });
    pantryGrid.appendChild(pantryS1);
    pantryGrid.appendChild(pantryS2);

    const utensilsGrid = document.getElementById('grid-utensils');
    utensilsGrid.innerHTML = '';
    const utS1 = document.createElement('div');
    utS1.className = 'real-shelf-row';
    const utS2 = document.createElement('div');
    utS2.className = 'real-shelf-row';

    Object.entries(ITEMS).forEach(([id, item]) => {
      if (item.loc !== 'utensils') return;
      const el = this.createShelfItemElement(id, item);
      if (item.shelf === 1) utS1.appendChild(el);
      else utS2.appendChild(el);
    });
    utensilsGrid.appendChild(utS1);
    utensilsGrid.appendChild(utS2);

    const drawersGrid = document.getElementById('grid-drawers');
    drawersGrid.innerHTML = '';
    Object.entries(ITEMS).forEach(([id, item]) => {
      if (item.loc !== 'drawers') return;
      drawersGrid.appendChild(this.createShelfItemElement(id, item));
    });

    document.getElementById('kitchen-scene').addEventListener('click', (e) => {
      if (e.target.id === 'kitchen-scene' || e.target.classList.contains('backsplash') || e.target.classList.contains('kitchen-floor')) {
        this.closeAllInteriors();
      }
    });

    document.getElementById('kitchen-window').onclick = (e) => {
      e.stopPropagation();
      this.cycleWeather();
    };
    this.applyWeather();
  },

  toggleFurniture(loc, event) {
    if (event) event.stopPropagation();
    AudioSys.init();
    const el = document.getElementById('furn-' + loc);
    if (!el) return;
    const wasOpen = el.classList.contains('is-open');
    this.closeAllInteriors();
    if (!wasOpen) {
      el.classList.add('is-open');
      AudioSys.sfx('open');
    } else {
      AudioSys.sfx('close');
    }
    this.updateGlow();
  },

  closeAllInteriors(event) {
    if (event) event.stopPropagation();
    const hadOpen = document.querySelector('.is-open, .door-open');
    document.querySelectorAll('#furn-fridge, #furn-pantry, #furn-utensils, #furn-drawers').forEach(el => {
      el.classList.remove('is-open');
    });
    const oven = document.getElementById('furn-oven');
    if (oven && oven.classList.contains('door-open')) {
      oven.classList.remove('door-open');
    }
    if (hadOpen) AudioSys.sfx('close');
    this.updateGlow();
  },

  toggleSink() {
    const sink = document.getElementById('kitchen-sink');
    sink.classList.toggle('running');
    AudioSys.sfx('water');
    if (sink.classList.contains('running')) {
      UI.toast('Água da pia ligada!');
      setTimeout(() => sink.classList.remove('running'), 2200);
    }
  },

  cycleWeather() {
    SaveSys.data.weatherIdx = (SaveSys.data.weatherIdx + 1) % this.weathers.length;
    this.applyWeather();
    SaveSys.save();
  },

  applyWeather() {
    const w = this.weathers[SaveSys.data.weatherIdx];
    const win = document.getElementById('kitchen-window');
    win.className = 'kitchen-window ' + w.cls;
    document.getElementById('weather-badge').textContent = w.label;
  },

  updateGlow() {
    document.querySelectorAll('.glow-target').forEach(el => el.classList.remove('glow-target'));
    document.querySelectorAll('.xray-beacon').forEach(el => el.classList.remove('active'));

    if (!Game.active || Game.mode !== 'assisted') return;
    const step = Game.currentStep();
    if (!step) return;

    let targetItem = null;
    if (step.type === 'tool' || step.type === 'measure') targetItem = step.item;
    else if (step.type === 'minigame') targetItem = step.item || step.tool;

    if (step.type === 'oven') {
      const oven = document.getElementById('furn-oven');
      oven.classList.add('glow-target');
      if (!oven.classList.contains('door-open')) {
        const xray = document.getElementById('xray-oven');
        xray.classList.add('active');
        xray.querySelector('.xray-orb').innerHTML = getItemArt('cakepan');
      }
      return;
    }

    if (targetItem && ITEMS[targetItem]) {
      const it = ITEMS[targetItem];
      const furn = document.getElementById('furn-' + it.loc);
      const card = document.getElementById('item-card-' + targetItem);
      const xray = document.getElementById('xray-' + it.loc);

      if (card) card.classList.add('glow-target');

      if (furn && !furn.classList.contains('is-open')) {
        furn.classList.add('glow-target');
        if (xray) {
          xray.classList.add('active');
          xray.querySelector('.xray-orb').innerHTML = getItemArt(targetItem);
        }
      }
    }
  }
};

/* ============================================================================
   6. NÚCLEO DO JOGO (FLUXO DE RECEITA, MEDIÇÃO, PONTUAÇÃO)
============================================================================ */
const Game = {
  active: false,
  paused: false,
  mode: 'assisted',
  recipe: null,
  stepIdx: 0,
  elapsedMs: 0,
  lastTick: 0,
  timerInterval: null,
  pendingMeasureItem: null,
  currentMeasureVal: 1,
  scores: {
    measureHits: 0,
    measureTotal: 0,
    orderErrors: 0,
    minigameScore: 100,
    ovenScore: 100,
    decorScore: 100
  },

  setMode(m) {
    this.mode = m;
    document.getElementById('btn-mode-assisted').classList.toggle('active', m === 'assisted');
    document.getElementById('btn-mode-free').classList.toggle('active', m === 'free');
  },

  startRecipe(recipeId) {
    AudioSys.init();
    this.recipe = RECIPES.find(r => r.id === recipeId);
    if (!this.recipe) return;

    this.active = true;
    this.paused = false;
    this.stepIdx = 0;
    this.elapsedMs = 0;
    this.lastTick = Date.now();
    this.scores = { measureHits: 0, measureTotal: 0, orderErrors: 0, minigameScore: 100, ovenScore: 100, decorScore: 100 };

    KitchenUI.closeAllInteriors();
    document.getElementById('active-bowl').classList.remove('visible');
    document.getElementById('bowl-batter').setAttribute('fill', 'transparent');
    OvenSys.reset();

    document.getElementById('hud-recipe-name').textContent = this.recipe.name;
    const badge = document.getElementById('hud-mode-badge');
    badge.textContent = this.mode === 'assisted' ? 'Assistido' : 'Livre';
    badge.className = 'hud-mode-badge' + (this.mode === 'free' ? ' free' : '');

    UI.closeAllOverlays();
    document.getElementById('hud-bar').classList.add('active');
    document.getElementById('hud-timer').textContent = '00:00';

    clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => this.updateTimer(), 250);
    this.updateStepUI();
  },

  restartRecipe() {
    if (this.recipe) this.startRecipe(this.recipe.id);
  },

  currentStep() {
    return this.recipe ? this.recipe.steps[this.stepIdx] : null;
  },

  updateTimer() {
    if (this.paused || !this.active) return;
    const now = Date.now();
    this.elapsedMs += now - this.lastTick;
    this.lastTick = now;

    const sec = Math.floor(this.elapsedMs / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    document.getElementById('hud-timer').textContent = `${m}:${s}`;
  },

  pauseGame() {
    if (!this.active) return;
    this.updateTimer();
    this.paused = true;
    const pmOn = document.getElementById('pause-music-on');
    const psOn = document.getElementById('pause-sfx-on');
    const pmVol = document.getElementById('pause-music-vol');
    const psVol = document.getElementById('pause-sfx-vol');
    if (pmOn) pmOn.checked = AudioSys.musicOn;
    if (psOn) psOn.checked = AudioSys.sfxOn;
    if (pmVol) pmVol.value = AudioSys.musicVol;
    if (psVol) psVol.value = AudioSys.sfxVol;
    UI.openOverlay('screen-pause');
  },

  resumeGame() {
    this.paused = false;
    this.lastTick = Date.now();
    UI.closeOverlay('screen-pause');
  },

  updateStepUI() {
    const step = this.currentStep();
    if (!step) return;
    document.getElementById('hud-step-num').textContent = `${this.stepIdx + 1}/${this.recipe.steps.length}`;
    document.getElementById('hud-step-text').textContent = step.text;
    const pct = Math.round((this.stepIdx / this.recipe.steps.length) * 100);
    document.getElementById('hud-progress').style.width = pct + '%';
    KitchenUI.updateGlow();

    if (step.type === 'decor') {
      DecorSys.open();
    }
  },

  spawnBowlFx(itemId) {
    const wrap = document.getElementById('active-bowl');
    const fx = document.createElement('div');
    fx.className = 'bowl-floating-fx';
    fx.innerHTML = getItemArt(itemId);
    wrap.appendChild(fx);
    setTimeout(() => fx.remove(), 900);
  },

  onItemSelected(itemId) {
    if (!this.active) {
      UI.toast('Escolha uma receita no menu para começar!');
      return;
    }
    const step = this.currentStep();
    if (!step) return;

    const expected = step.item || step.tool;
    if (itemId !== expected) {
      AudioSys.sfx('error');
      this.scores.orderErrors++;
      UI.toast('Esse item não é o necessário para esta etapa!');
      return;
    }

    KitchenUI.closeAllInteriors();

    if (step.type === 'tool') {
      AudioSys.sfx('pop');
      if (itemId === 'bowl') {
        document.getElementById('active-bowl').classList.add('visible');
        UI.toast('Tigela colocada na bancada!');
      } else {
        this.spawnBowlFx(itemId);
        UI.toast(`Massa transferida para ${ITEMS[itemId].name}!`);
      }
      this.advanceStep();
    } else if (step.type === 'measure') {
      this.openMeasurePanel(itemId, step.target);
    } else if (step.type === 'minigame') {
      Minigames.start(step);
    }
  },

  onBowlClick() {
    if (!this.active) return;
    UI.toast('Tigela de preparo ativa na bancada!');
  },

  openMeasurePanel(itemId, target) {
    const it = ITEMS[itemId];
    this.pendingMeasureItem = { id: itemId, target };
    this.currentMeasureVal = it.min;
    document.getElementById('measure-title').textContent = `Medir ${it.name}`;
    document.getElementById('measure-icon').innerHTML = getItemArt(itemId);
    document.getElementById('measure-hint').textContent =
      this.mode === 'assisted'
        ? `Receita pede: ${target} ${it.unit}`
        : `Ajuste a quantidade conforme o Livro de Receitas (${it.unit}):`;
    this.renderMeasureVal();
    UI.openOverlay('screen-measure');
  },

  adjustMeasure(dir) {
    const it = ITEMS[this.pendingMeasureItem.id];
    this.currentMeasureVal = Math.round((this.currentMeasureVal + dir * it.stepVal) * 10) / 10;
    if (this.currentMeasureVal < it.min) this.currentMeasureVal = it.min;
    if (this.currentMeasureVal > it.max) this.currentMeasureVal = it.max;
    AudioSys.sfx('pop');
    this.renderMeasureVal();
  },

  renderMeasureVal() {
    const it = ITEMS[this.pendingMeasureItem.id];
    document.getElementById('measure-value').textContent = `${this.currentMeasureVal} ${it.unit}`;
  },

  confirmMeasure() {
    const { id, target } = this.pendingMeasureItem;
    const it = ITEMS[id];
    const diff = Math.abs(this.currentMeasureVal - target);
    this.scores.measureTotal++;

    if (diff === 0) {
      this.scores.measureHits += 1;
      UI.toast(`Medida exata de ${it.name}!`);
    } else if (diff <= it.stepVal) {
      this.scores.measureHits += 0.7;
      UI.toast(`Medida aproximada de ${it.name}.`);
    } else {
      this.scores.measureHits += 0.3;
      UI.toast(`Quantidade um pouco fora do ideal!`);
    }

    AudioSys.sfx('pop');
    UI.closeOverlay('screen-measure');
    document.getElementById('bowl-batter').setAttribute('fill', this.recipe.batterColor);
    this.spawnBowlFx(id);
    this.advanceStep();
  },

  advanceStep() {
    this.stepIdx++;
    if (this.stepIdx >= this.recipe.steps.length) {
      this.finishRecipe();
    } else {
      this.updateStepUI();
    }
  },

  finishRecipe(decorDataUrl) {
    this.active = false;
    clearInterval(this.timerInterval);
    document.getElementById('hud-bar').classList.remove('active');
    KitchenUI.updateGlow();

    const measurePct = this.scores.measureTotal > 0 ? Math.round((this.scores.measureHits / this.scores.measureTotal) * 100) : 100;
    const orderPct = Math.max(40, 100 - this.scores.orderErrors * 12);
    const totalPct = (measurePct * 0.3) + (orderPct * 0.2) + (this.scores.minigameScore * 0.15) + (this.scores.ovenScore * 0.25) + (this.scores.decorScore * 0.1);

    let stars = 1;
    if (totalPct >= 90) stars = 5;
    else if (totalPct >= 78) stars = 4;
    else if (totalPct >= 62) stars = 3;
    else if (totalPct >= 45) stars = 2;

    const prevTotal = SaveSys.totalStars();
    const prevBest = SaveSys.data.stars[this.recipe.id] || 0;
    if (stars > prevBest) SaveSys.data.stars[this.recipe.id] = stars;
    SaveSys.data.history.unshift({
      recipeName: this.recipe.name,
      stars,
      date: new Date().toLocaleDateString('pt-BR')
    });
    if (SaveSys.data.history.length > 10) SaveSys.data.history.pop();
    SaveSys.save();

    const newTotal = SaveSys.totalStars();
    let unlockMsg = '';
    RECIPES.forEach(r => {
      if (r.unlockStars > prevTotal && r.unlockStars <= newTotal) {
        unlockMsg = `Nova receita desbloqueada: ${r.name}!`;
      }
    });

    document.getElementById('result-recipe-name').textContent = this.recipe.name;
    document.getElementById('result-dessert-img').src = decorDataUrl;
    document.getElementById('result-stars').textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    document.getElementById('result-breakdown').innerHTML = `
      <div>Medidas: <strong>${measurePct}%</strong></div>
      <div>Ordem: <strong>${orderPct}%</strong></div>
      <div>Preparo: <strong>${this.scores.minigameScore}%</strong></div>
      <div>Forno: <strong>${this.scores.ovenScore}%</strong></div>
      <div>Decoração: <strong>${this.scores.decorScore}%</strong></div>
      <div>Tempo: <strong>${document.getElementById('hud-timer').textContent}</strong></div>
    `;
    document.getElementById('result-unlocks').textContent = unlockMsg;

    AudioSys.sfx('star');
    UI.openOverlay('screen-result');
  }
};

/* ============================================================================
   7. MINIJOGOS INTERATIVOS (QUEBRAR OVOS, PENEIRAR, BATER MASSA)
============================================================================ */
const Minigames = {
  type: null,
  progress: 0,
  target: 100,
  swirlAngle: 0,

  eggSvg(cracked = false) {
    if (!cracked) {
      return `<svg viewBox="0 0 64 64">
        <ellipse cx="32" cy="34" rx="18" ry="23" fill="#fff3e0" stroke="#5c4338" stroke-width="3"/>
        <ellipse cx="26" cy="26" rx="4" ry="7" fill="#ffffff" opacity="0.7"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64">
      <path d="M14,32 C14,18 22,11 32,11 C42,11 50,18 50,32 L43,27 L37,33 L31,26 L25,33 L19,27 Z" fill="#fff3e0" stroke="#5c4338" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M15,40 L20,35 L26,41 L32,34 L38,41 L44,35 L49,40 C47,51 40,56 32,56 C24,56 17,51 15,40 Z" fill="#ffe8cc" stroke="#5c4338" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="32" cy="34" r="6" fill="#ffb703"/>
    </svg>`;
  },

  spawnParticles(x, y, color, count = 6, fallDown = true) {
    const container = document.getElementById('mg-particles');
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'mg-particle';
      const size = 5 + Math.random() * 6;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.background = color;
      p.style.border = '1.5px solid rgba(92,67,56,0.35)';
      p.style.left = (x + (Math.random() - 0.5) * 36) + 'px';
      p.style.top = (y + (Math.random() - 0.5) * 14) + 'px';
      const dx = (Math.random() - 0.5) * 55;
      const dy = fallDown ? (35 + Math.random() * 45) : ((Math.random() - 0.5) * 50);
      p.style.setProperty('--dx', dx + 'px');
      p.style.setProperty('--dy', dy + 'px');
      container.appendChild(p);
      setTimeout(() => p.remove(), 650);
    }
  },

  start(step) {
    this.type = step.mg;
    this.progress = 0;
    this.swirlAngle = 0;

    const area = document.getElementById('mg-area');
    const tool = document.getElementById('mg-tool');
    const bowl = document.getElementById('mg-bowl');
    const contents = document.getElementById('mg-bowl-contents');
    const particles = document.getElementById('mg-particles');
    const title = document.getElementById('mg-title');
    const desc = document.getElementById('mg-desc');

    particles.innerHTML = '';
    contents.innerHTML = '';
    bowl.innerHTML = getItemArt('bowl');
    tool.style.left = 'calc(50% - 39px)';
    tool.style.transform = 'none';

    if (this.type === 'eggs') {
      this.target = step.count || 3;
      title.textContent = 'Quebrar Ovos';
      desc.textContent = `Clique na tigela para quebrar ${this.target} ovo(s)!`;
      tool.innerHTML = this.eggSvg(false);
      tool.style.top = '18px';
    } else if (this.type === 'sift') {
      this.target = 100;
      title.textContent = 'Peneirar Farinha';
      desc.textContent = 'Mova o mouse ou clique para peneirar toda a farinha!';
      tool.innerHTML = getItemArt('sieve');
      tool.style.top = '28px';
      contents.innerHTML = '<div id="mg-flour-mound" class="mg-flour-mound"></div>';
    } else if (this.type === 'mix') {
      this.target = 100;
      title.textContent = 'Misturar Massa';
      desc.textContent = 'Mexa o mouse (ou clique) até deixar a massa homogênea!';
      tool.innerHTML = getItemArt(step.tool || 'whisk');
      tool.style.top = '48px';
      const batterColor = Game.recipe ? Game.recipe.batterColor : '#ffd6e0';
      contents.innerHTML = `<div class="mg-batter-swirl" style="background:${batterColor};"><div id="mg-batter-swirl-inner" class="mg-batter-swirl-inner"></div></div>`;
    }

    this.updateBar();
    area.onclick = (e) => this.interact(true, e);
    area.onmousemove = (e) => {
      if (this.type === 'sift' || this.type === 'mix') this.interact(false, e);
    };
    UI.openOverlay('screen-minigame');
  },

  interact(isClick, e) {
    const area = document.getElementById('mg-area');
    const tool = document.getElementById('mg-tool');
    const bowlWrap = document.getElementById('mg-bowl-wrap');
    const contents = document.getElementById('mg-bowl-contents');
    const centerX = area.clientWidth / 2;

    if (this.type === 'eggs' && isClick) {
      this.progress++;
      AudioSys.sfx('crack');
      tool.innerHTML = this.eggSvg(true);
      tool.style.transform = 'translateY(34px) scale(1.12)';
      bowlWrap.style.transform = 'scale(1.06, 0.94)';
      this.spawnParticles(centerX, 72, '#fff3e0', 7, true);

      const yolk = document.createElement('span');
      yolk.className = 'mg-yolk-drop';
      contents.appendChild(yolk);

      setTimeout(() => {
        bowlWrap.style.transform = 'scale(1, 1)';
        if (this.progress < this.target) {
          tool.innerHTML = this.eggSvg(false);
          tool.style.transform = 'translateY(0) scale(1)';
        }
      }, 240);
    } else if (this.type === 'sift') {
      this.progress += isClick ? 14 : 2.3;
      if (Math.random() < 0.3) AudioSys.sfx('mix');
      const offsetX = (Math.random() - 0.5) * 56;
      tool.style.transform = `translateX(${offsetX}px) rotate(${offsetX * 0.25}deg)`;
      this.spawnParticles(centerX + offsetX * 0.5, 68, '#ffffff', 3, true);

      const mound = document.getElementById('mg-flour-mound');
      if (mound) {
        const scale = 0.2 + Math.min(1, this.progress / this.target) * 0.75;
        mound.style.transform = `scale(${scale})`;
      }
    } else if (this.type === 'mix') {
      this.progress += isClick ? 5 : 0.65;
      this.swirlAngle += isClick ? 22 : 6;
      if (Math.random() < 0.18) AudioSys.sfx('mix');

      let offsetX = Math.sin(this.progress * 0.25) * 26;
      if (e && area) {
        const rect = area.getBoundingClientRect();
        offsetX = Math.max(-44, Math.min(44, (e.clientX - rect.left) - centerX));
      }

      tool.style.transform = `translateX(${offsetX}px) rotate(${Math.sin(this.progress * 0.25) * 20}deg)`;
      bowlWrap.style.transform = `scale(${1 + Math.sin(this.progress * 0.3) * 0.025})`;

      const swirl = document.getElementById('mg-batter-swirl-inner');
      if (swirl) swirl.style.transform = `rotate(${this.swirlAngle}deg) scale(1.15)`;

      if (Math.random() < 0.22) {
        const batterColor = Game.recipe ? Game.recipe.batterColor : '#ffd6e0';
        this.spawnParticles(centerX + offsetX * 0.6, 118, batterColor, 2, false);
      }
    }
    

    if (this.progress >= this.target) {
      this.progress = this.target;
      this.updateBar();
      area.onclick = null;
      area.onmousemove = null;
      this.spawnParticles(centerX, 110, '#ffd166', 12, false);
      setTimeout(() => {
        UI.closeOverlay('screen-minigame');
        document.getElementById('bowl-batter').setAttribute('fill', Game.recipe.batterColor);
        Game.spawnBowlFx(this.type === 'eggs' ? 'eggs' : (this.type === 'sift' ? 'sieve' : 'whisk'));
        UI.toast('Etapa concluída com perfeição!');
        Game.advanceStep();
      }, 320);
    } else {
      this.updateBar();
    }
  },

  updateBar() {
    const pct = Math.min(100, Math.round((this.progress / this.target) * 100));
    document.getElementById('mg-bar').style.width = pct + '%';
    document.getElementById('mg-status').textContent =
      this.type === 'eggs' ? `${this.progress} / ${this.target} ovos` : `${pct}%`;
  }
};
/* ============================================================================
   8. FORNO FUNCIONAL (PORTA BASCULANTE ANIMADA + TEMPERATURA E TEMPO)
============================================================================ */
const OvenSys = {
  isOn: false,
  doorOpen: false,
  temp: 180,
  hasPan: false,
  bakePct: 0,
  interval: null,

  reset() {
    this.isOn = false;
    this.doorOpen = false;
    this.temp = 180;
    this.hasPan = false;
    this.bakePct = 0;
    clearInterval(this.interval);
    this.render();
  },

  onOvenClick(event) {
    if (event) event.stopPropagation();
    if (!Game.active) {
      UI.toast('Inicie uma receita para usar o forno!');
      return;
    }
    const oven = document.getElementById('furn-oven');
    if (!oven.classList.contains('door-open')) {
      KitchenUI.closeAllInteriors();
      oven.classList.add('door-open');
      this.doorOpen = true;
      AudioSys.sfx('open');
      KitchenUI.updateGlow();
    }
    this.openModal();
  },

  onPanInOvenClick(event) {
    if (event) event.stopPropagation();
    this.openModal();
  },

  openModal(event) {
    if (event) event.stopPropagation();
    if (!Game.active) {
      UI.toast('Inicie uma receita para usar o forno!');
      return;
    }
    const step = Game.currentStep();
    document.getElementById('oven-ideal-hint').textContent =
      step && step.type === 'oven'
        ? `Temperatura ideal desta receita: ${step.temp}°C`
        : 'Prepare a massa antes de assar no forno.';
    this.render();
    UI.openOverlay('screen-oven');
  },

  closeModal() {
    UI.closeOverlay('screen-oven');
    const oven = document.getElementById('furn-oven');
    if (oven && oven.classList.contains('door-open')) {
      oven.classList.remove('door-open');
      this.doorOpen = false;
      AudioSys.sfx('close');
      KitchenUI.updateGlow();
    }
  },

  changeTemp(delta) {
    this.temp = Math.max(150, Math.min(220, this.temp + delta));
    AudioSys.sfx('pop');
    this.render();
  },

  togglePower() {
    this.isOn = !this.isOn;
    AudioSys.sfx('pop');
    this.render();
    this.manageLoop();
  },

  putOrTakePan() {
    const step = Game.currentStep();
    if (!this.hasPan) {
      if (!step || step.type !== 'oven') {
        UI.toast('Ainda não é hora de assar!');
        return;
      }
      this.hasPan = true;
      this.bakePct = 0;
      AudioSys.sfx('open');
      this.render();
      this.manageLoop();
    } else {
      clearInterval(this.interval);
      this.hasPan = false;
      this.isOn = false;

      const idealTemp = step ? step.temp : 180;
      const tempPenalty = Math.abs(this.temp - idealTemp) > 10 ? 20 : 0;
      let score = 100;
      if (this.bakePct >= 66 && this.bakePct <= 86) {
        score = 100 - tempPenalty;
        UI.toast('Assado no ponto perfeito!');
      } else if (this.bakePct < 66) {
        score = 60 - tempPenalty;
        UI.toast('Saiu um pouco cru, mas vamos continuar!');
      } else {
        score = 50 - tempPenalty;
        UI.toast('Passou um pouco do ponto!');
      }
      Game.scores.ovenScore = Math.max(30, score);
      AudioSys.sfx('ovenDing');
      this.render();
      this.closeModal();
      Game.advanceStep();
    }
  },

  manageLoop() {
    clearInterval(this.interval);
    if (this.isOn && this.hasPan) {
      this.interval = setInterval(() => {
        const speed = 1.4 + (this.temp - 150) / 80;
        this.bakePct = Math.min(100, this.bakePct + speed);
        if (Math.abs(this.bakePct - 74) < 1.8) AudioSys.sfx('ovenDing');
        this.render();
      }, 150);
    }
  },

  render() {
    document.getElementById('oven-temp-readout').textContent = this.temp + '°C';
    document.getElementById('oven-mini-temp').textContent = this.isOn ? this.temp + '°' : 'OFF';
    document.getElementById('btn-oven-power').textContent = this.isOn ? 'Desligar Forno' : 'Ligar Forno';
    document.getElementById('btn-oven-action').textContent = this.hasPan ? 'Retirar do Forno' : 'Colocar Forma no Forno';

    document.getElementById('oven-mini-window').classList.toggle('on', this.isOn);
    document.getElementById('oven-inner-chamber').classList.toggle('on', this.isOn);
    document.getElementById('oven-big-viewer').classList.toggle('on', this.isOn);

    document.getElementById('oven-mini-pan').classList.toggle('has-batter', this.hasPan);
    document.getElementById('oven-big-pan').style.display = this.hasPan ? 'flex' : 'none';

    document.getElementById('bake-needle').style.left = this.bakePct + '%';

    const riseH = 12 + (this.bakePct / 100) * 26;
    const color = this.bakePct > 88
      ? '#5c3a21'
      : (this.bakePct > 65 ? (Game.recipe ? Game.recipe.bakedColor : '#d99b66') : (Game.recipe ? Game.recipe.batterColor : '#f5d0a9'));
    const bigB = document.getElementById('oven-big-batter');
    const miniB = document.getElementById('oven-mini-batter');
    bigB.style.height = riseH + 'px';
    bigB.style.background = color;
    miniB.style.height = (riseH * 0.55) + 'px';
    miniB.style.background = color;
  }
};

/* ============================================================================
   9. DECORAÇÃO LIVRE (CANVAS INTERATIVO COM ÍCONES ILUSTRADOS E FUNDO)
============================================================================ */
const DecorSys = {
  canvas: null,
  ctx: null,
  previewCanvas: null,
  pCtx: null,
  drawing: false,
  lastPos: null,
  selectedTool: null,
  strokes: 0,
  history: [],
  bgThemes: [
    { id: 'cream', name: 'Creme Pastel', bg: '#fff9f2', plateRim: '#e6ccb2' },
    { id: 'pink',  name: 'Rosa Morango', bg: '#ffe5ec', plateRim: '#ffb3c6' },
    { id: 'mint',  name: 'Verde Menta',  bg: '#e6fcf5', plateRim: '#96f2d7' },
    { id: 'sky',   name: 'Azul Céu',     bg: '#e7f5ff', plateRim: '#a5d8ff' },
    { id: 'lilac', name: 'Lavanda',      bg: '#f3f0ff', plateRim: '#d0bfff' },
    { id: 'cocoa', name: 'Cacau Quente', bg: '#4a352c', plateRim: '#d4a373' }
  ],
  bgIdx: 0,
  brushSizes: [
    { label: 'P', scale: 0.65, dotPx: 10 },
    { label: 'M', scale: 1.0,  dotPx: 16 },
    { label: 'G', scale: 1.45, dotPx: 22 },
    { label: 'XG', scale: 1.9, dotPx: 28 }
  ],
  brushSizeIdx: 1,
  tools: [
    { id: 'chantilly', name: 'Chantilly', swatch: '#ffffff', edge: '#e6d5c3', highlight: '#ffffff', type: 'brush', size: 13 },
    { id: 'cream', name: 'Cream Ch.', swatch: '#fff4d6', edge: '#d4b47d', highlight: '#fffdf5', type: 'brush', size: 13 },
    { id: 'choco', name: 'Chocolate', swatch: '#5c3317', edge: '#3b1f0d', highlight: '#8a522c', type: 'brush', size: 11 },
    { id: 'berrysauce', name: 'Calda Mor.', swatch: '#ff5d8f', edge: '#c92a5b', highlight: '#ff9ebb', type: 'brush', size: 11 },
    { id: 'straw', name: 'Morango', swatch: '#ff4d6d', type: 'stamp', stampKind: 'strawberry' },
    { id: 'blueb', name: 'Mirtilo', swatch: '#4361ee', type: 'stamp', stampKind: 'blueberry' },
    { id: 'cherry', name: 'Cereja', swatch: '#d00000', type: 'stamp', stampKind: 'cherry' },
    { id: 'sprinkles', name: 'Granulado', swatch: '#ffd166', type: 'sprinkle' },
    { id: 'star', name: 'Estrela', swatch: '#ffb703', type: 'stamp', stampKind: 'star' }
  ],

  getToolIconSvg(t) {
    if (t.id === 'chantilly' || t.id === 'cream') {
      const base = t.swatch;
      const shade = t.edge;
      const light = t.highlight;
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <!-- Base fofa de pitanga -->
        <path d="M6,23 C5,18 9,16 11,16 C10,12 13,10 15,10 C15,6 17,4 16,4 C18,6 19,9 18,10 C20,10 23,12 22,16 C24,16 28,18 27,23 C26,27 21,28 16,28 C11,28 7,27 6,23 Z"
              fill="${base}" stroke="#5c4338" stroke-width="2" stroke-linejoin="round"/>
        <!-- Dobras internas do bico de confeitar -->
        <path d="M10,22 Q13,18 16,22 Q19,18 22,22" fill="none" stroke="${shade}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M12,16 Q16,13 20,16" fill="none" stroke="${shade}" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Brilhos cremosos -->
        <ellipse cx="12.5" cy="19.5" rx="1.6" ry="1" fill="${light}" opacity="0.95"/>
        <ellipse cx="15" cy="13" rx="1.3" ry="0.9" fill="${light}" opacity="0.95"/>
      </svg>`;
    }
    if (t.id === 'choco' || t.id === 'berrysauce') {
      const base = t.swatch;
      const light = t.highlight;
      const isBerry = t.id === 'berrysauce';
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <!-- Gota espessa e brilhante de calda -->
        <path d="M16,4 C16,4 25,13 25,20 C25,25.5 21,28.5 16,28.5 C11,28.5 7,25.5 7,20 C7,13 16,4 16,4 Z"
              fill="${base}" stroke="#5c4338" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Reflexo líquido curvado -->
        <path d="M11.5,18 C11.5,14.5 14,11 15.5,9.5" fill="none" stroke="${light}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="12" cy="22.5" r="1.3" fill="${light}"/>
        ${isBerry ? `
          <circle cx="18.5" cy="19" r="0.9" fill="#ffe066"/>
          <circle cx="16.5" cy="23.5" r="0.9" fill="#ffe066"/>
          <circle cx="20.5" cy="22.5" r="0.8" fill="#ffe066"/>
        ` : ''}
      </svg>`;
    }
    if (t.stampKind === 'strawberry') {
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <path d="M7,11 Q16,6 25,11 Q24,24 16,28 Q8,24 7,11 Z"
              fill="#ff4d6d" stroke="#5c4338" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="12" cy="15" r="1" fill="#ffe066"/>
        <circle cx="20" cy="15" r="1" fill="#ffe066"/>
        <circle cx="16" cy="19" r="1" fill="#ffe066"/>
        <circle cx="13" cy="22" r="1" fill="#ffe066"/>
        <circle cx="19" cy="22" r="1" fill="#ffe066"/>
        <path d="M8,10 L14,13 L16,7 L18,13 L24,10 L19,14 L13,14 Z"
              fill="#52b788" stroke="#5c4338" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`;
    }
    if (t.stampKind === 'blueberry') {
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <circle cx="16" cy="17" r="9.5" fill="#4361ee" stroke="#5c4338" stroke-width="2.2"/>
        <circle cx="13" cy="14" r="2.2" fill="#a5d8ff"/>
        <path d="M17,11 L20,14 M20,11 L17,14" stroke="#2b3a8c" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    }
    if (t.stampKind === 'cherry') {
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <path d="M16,13 Q20,5 26,4" fill="none" stroke="#52b788" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M21,6 Q25,5 26,9 Q22,9 21,6 Z" fill="#52b788" stroke="#5c4338" stroke-width="1.4"/>
        <circle cx="15" cy="19" r="8.5" fill="#d00000" stroke="#5c4338" stroke-width="2.2"/>
        <circle cx="12.2" cy="16.2" r="2.3" fill="#ffccd5"/>
      </svg>`;
    }
    if (t.stampKind === 'star') {
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <polygon points="16,4 19.6,11.6 28,12.8 21.8,18.6 23.3,27 16,23 8.7,27 10.2,18.6 4,12.8 12.4,11.6"
                 fill="#ffd166" stroke="#5c4338" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="14" cy="13" r="1.4" fill="#fff9db"/>
      </svg>`;
    }
    if (t.type === 'sprinkle') {
      return `<svg viewBox="0 0 32 32" width="26" height="26">
        <rect x="6" y="9" width="8" height="3.8" rx="1.9" transform="rotate(-25 10 11)" fill="#ff6b93" stroke="#5c4338" stroke-width="1.5"/>
        <rect x="17" y="8" width="8" height="3.8" rx="1.9" transform="rotate(30 21 10)" fill="#74c0fc" stroke="#5c4338" stroke-width="1.5"/>
        <rect x="11" y="16" width="8" height="3.8" rx="1.9" transform="rotate(12 15 18)" fill="#ffd166" stroke="#5c4338" stroke-width="1.5"/>
        <rect x="6" y="22" width="8" height="3.8" rx="1.9" transform="rotate(35 10 24)" fill="#74c69d" stroke="#5c4338" stroke-width="1.5"/>
        <rect x="18" y="21" width="8" height="3.8" rx="1.9" transform="rotate(-20 22 23)" fill="#b197fc" stroke="#5c4338" stroke-width="1.5"/>
      </svg>`;
    }
    return '';
  },

  init() {
    this.canvas = document.getElementById('decor-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.previewCanvas = document.getElementById('decor-preview-canvas');
    this.pCtx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;

    const grid = document.getElementById('decor-tools-grid');
    grid.innerHTML = '';
    this.tools.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.className = 'decor-btn' + (idx === 0 ? ' selected' : '');
      btn.innerHTML = `
        <span style="height:26px; display:flex; align-items:center; justify-content:center;">${this.getToolIconSvg(t)}</span>
        <span>${t.name}</span>
      `;
      btn.onclick = () => {
        document.querySelectorAll('.decor-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedTool = t;
        this.updateBrushPreview();
        AudioSys.sfx('pop');
      };
      grid.appendChild(btn);
    });
    this.selectedTool = this.tools[0];
    this.updateBrushPreview();
    this.renderBgSwatches();

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (this.canvas.width / rect.width),
        y: (clientY - rect.top) * (this.canvas.height / rect.height)
      };
    };

    const start = (e) => {
      e.preventDefault();
      this.saveSnapshot();
      this.drawing = true;
      const pos = getPos(e);
      this.lastPos = pos;
      this.applyAt(pos, true);
      this.clearHoverPreview();
    };

    const move = (e) => {
      const pos = getPos(e);
      if (!this.drawing) {
        this.drawHoverPreview(pos);
        return;
      }
      e.preventDefault();
      this.applyAt(pos, false);
      this.lastPos = pos;
    };

    const end = () => {
      this.drawing = false;
      this.lastPos = null;
    };

    this.canvas.addEventListener('mousedown', start);
    this.canvas.addEventListener('mousemove', move);
    this.canvas.addEventListener('mouseleave', () => this.clearHoverPreview());
    window.addEventListener('mouseup', end);
    this.canvas.addEventListener('touchstart', start, { passive: false });
    this.canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  },

  renderBgSwatches() {
    const wrap = document.getElementById('decor-bg-options');
    if (!wrap) return;
    wrap.innerHTML = '';
    this.bgThemes.forEach((theme, idx) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'swatch' + (this.bgIdx === idx ? ' active' : '');
      sw.style.background = theme.bg;
      sw.style.width = '24px';
      sw.style.height = '24px';
      sw.title = theme.name;
      sw.onclick = () => this.changeBgTheme(idx);
      wrap.appendChild(sw);
    });
  },

  changeBgTheme(idx) {
    this.bgIdx = idx;
    this.renderBgSwatches();
    this.canvas.style.background = this.bgThemes[this.bgIdx].bg;
    AudioSys.sfx('pop');
  },

  clearHoverPreview() {
    if (!this.pCtx || !this.previewCanvas) return;
    this.pCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
  },

  drawPipedDollop(ctx, x, y, r, t, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Sombra suave de contato no bolo
    ctx.fillStyle = 'rgba(92, 67, 56, 0.14)';
    ctx.beginPath();
    ctx.ellipse(1.5, r * 0.25, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo em formato de pitanga (6 pétalas suaves)
    const lobes = 6;
    ctx.beginPath();
    for (let i = 0; i <= lobes * 4; i++) {
      const a = (i / (lobes * 4)) * Math.PI * 2;
      const wave = 1 + 0.17 * Math.cos(a * lobes);
      const px = Math.cos(a) * r * wave;
      const py = Math.sin(a) * r * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r * 1.15);
    grad.addColorStop(0, t.highlight);
    grad.addColorStop(0.65, t.swatch);
    grad.addColorStop(1, t.edge);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = t.edge;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Estrias internas convergindo para o pico do bico
    ctx.strokeStyle = t.edge;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.3;
    for (let k = 0; k < lobes; k++) {
      const a = (k * Math.PI * 2) / lobes;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22);
      ctx.quadraticCurveTo(
        Math.cos(a + 0.35) * r * 0.62,
        Math.sin(a + 0.35) * r * 0.62,
        Math.cos(a) * r * 0.95,
        Math.sin(a) * r * 0.95
      );
      ctx.stroke();
    }

    // Ponto de brilho no topo
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = t.highlight;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.25, r * 0.26, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  drawGlossySauceSegment(ctx, from, to, r, t, isClick) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Sombra projetada da calda espessa
    ctx.strokeStyle = 'rgba(74, 53, 44, 0.20)';
    ctx.lineWidth = r * 2.15;
    ctx.beginPath();
    ctx.moveTo(from.x + 1.5, from.y + 2.2);
    ctx.lineTo(to.x + 1.5, to.y + 2.2);
    ctx.stroke();

    // 2. Contorno externo delicado
    ctx.strokeStyle = t.edge;
    ctx.lineWidth = r * 2 + 2.2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // 3. Corpo principal da calda
    ctx.strokeStyle = t.swatch;
    ctx.lineWidth = r * 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // 4. Gotinha escorrendo ocasional para efeito de cobertura derretida
    if (isClick || Math.random() < 0.16) {
      const dripLen = r * (0.9 + Math.random() * 1.1);
      const dripR = r * 0.42;
      ctx.fillStyle = t.swatch;
      ctx.strokeStyle = t.edge;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(to.x - dripR, to.y + r * 0.4);
      ctx.lineTo(to.x - dripR * 0.75, to.y + r + dripLen);
      ctx.arc(to.x, to.y + r + dripLen, dripR * 0.75, Math.PI, 0, true);
      ctx.lineTo(to.x + dripR, to.y + r * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 5. Reflexo líquido brilhante contínuo
    ctx.strokeStyle = t.highlight;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = Math.max(2, r * 0.36);
    ctx.beginPath();
    ctx.moveTo(from.x - r * 0.28, from.y - r * 0.28);
    ctx.lineTo(to.x - r * 0.28, to.y - r * 0.28);
    ctx.stroke();

    // 6. Sementinhas douradas na calda de morango
    if (t.id === 'berrysauce' && (isClick || Math.random() < 0.45)) {
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffe066';
      const sx = to.x + (Math.random() - 0.5) * r * 0.9;
      const sy = to.y + (Math.random() - 0.5) * r * 0.9;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 1.3, 0.8, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  },

  drawHoverPreview(pos) {
    if (!this.pCtx || !this.previewCanvas || !this.selectedTool) return;
    const pCtx = this.pCtx;
    const t = this.selectedTool;
    const scale = this.brushSizes[this.brushSizeIdx].scale;
    this.clearHoverPreview();

    pCtx.save();
    pCtx.globalAlpha = 0.75;
    if (t.id === 'chantilly' || t.id === 'cream') {
      this.drawPipedDollop(pCtx, pos.x, pos.y, t.size * scale, t, 0);
    } else if (t.type === 'brush') {
      const r = t.size * scale;
      pCtx.fillStyle = t.swatch;
      pCtx.strokeStyle = t.edge;
      pCtx.lineWidth = 1.8;
      pCtx.beginPath();
      pCtx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      pCtx.fill();
      pCtx.stroke();
      pCtx.fillStyle = t.highlight;
      pCtx.beginPath();
      pCtx.arc(pos.x - r * 0.3, pos.y - r * 0.3, r * 0.25, 0, Math.PI * 2);
      pCtx.fill();
    } else if (t.type === 'stamp') {
      this.drawVectorStamp(t.stampKind, pos.x, pos.y, scale, pCtx);
    } else if (t.type === 'sprinkle') {
      pCtx.strokeStyle = '#5c4338';
      pCtx.lineWidth = 1.5;
      pCtx.setLineDash([4, 3]);
      pCtx.beginPath();
      pCtx.arc(pos.x, pos.y, 14 * scale, 0, Math.PI * 2);
      pCtx.stroke();
    }
    pCtx.restore();
  },

  saveSnapshot() {
    if (!this.ctx || !this.canvas) return;
    if (this.history.length >= 30) this.history.shift();
    this.history.push(this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height));
    this.updateUndoBtn();
  },

  updateUndoBtn() {
    const btn = document.getElementById('btn-decor-undo');
    if (!btn) return;
    const count = this.history.length;
    btn.textContent = count > 0 ? `Desfazer (${count})` : 'Desfazer';
    btn.style.opacity = count > 0 ? '1' : '0.55';
  },

  changeBrushSize(dir) {
    this.brushSizeIdx = Math.max(0, Math.min(this.brushSizes.length - 1, this.brushSizeIdx + dir));
    AudioSys.sfx('pop');
    this.updateBrushPreview();
  },

  updateBrushPreview() {
    const preset = this.brushSizes[this.brushSizeIdx];
    const labelEl = document.getElementById('brush-size-label');
    const dotEl = document.getElementById('brush-size-dot');
    if (labelEl) labelEl.textContent = preset.label;
    if (dotEl) {
      dotEl.style.width = preset.dotPx + 'px';
      dotEl.style.height = preset.dotPx + 'px';
      dotEl.style.background = this.selectedTool ? this.selectedTool.swatch : '#ff8fab';
    }
  },

  open() {
    this.strokes = 0;
    this.history = [];
    this.bgIdx = 0;
    this.renderBgSwatches();
    this.updateBrushPreview();
    this.updateUndoBtn();
    this.clearHoverPreview();
    this.drawBaseDessert();
    UI.openOverlay('screen-decor');
  },

  drawBaseDessert() {
    const ctx = this.ctx;
    const theme = this.bgThemes[this.bgIdx];
    this.canvas.style.background = theme.bg;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5c4338';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(160, 238, 128, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = theme.plateRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(160, 238, 112, 28, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#5c4338';
    ctx.lineWidth = 3.5;

    const r = Game.recipe || RECIPES[0];
    ctx.fillStyle = r.bakedColor;

    if (r.shape === 'cookie') {
      [[105, 198], [215, 198], [160, 158]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4a2c18';
        [[-14, -10], [12, -14], [0, 12], [18, 8], [-16, 14]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, 5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = r.bakedColor;
      });
    } else if (r.shape === 'cupcake') {
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.moveTo(105, 170);
      ctx.lineTo(120, 236);
      ctx.lineTo(200, 236);
      ctx.lineTo(215, 170);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#d65a7b';
      ctx.lineWidth = 2;
      [135, 160, 185].forEach(lx => {
        ctx.beginPath();
        ctx.moveTo(lx, 174);
        ctx.lineTo(160 + (lx - 160) * 0.8, 233);
        ctx.stroke();
      });

      ctx.strokeStyle = '#5c4338';
      ctx.lineWidth = 3.5;
      ctx.fillStyle = r.bakedColor;
      ctx.beginPath();
      ctx.arc(160, 166, 58, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(72, 130, 176, 104, 16);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(160, 132, 88, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  },

  drawVectorStamp(kind, x, y, scale = 1, targetCtx = this.ctx) {
    const ctx = targetCtx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#5c4338';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'strawberry') {
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.quadraticCurveTo(0, -10, 10, -5);
      ctx.quadraticCurveTo(9, 9, 0, 13);
      ctx.quadraticCurveTo(-9, 9, -10, -5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe066';
      [[-4, 0], [4, 0], [0, 4], [-3, 7], [3, 7]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#52b788';
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.lineTo(-2, -3);
      ctx.lineTo(0, -9);
      ctx.lineTo(2, -3);
      ctx.lineTo(8, -6);
      ctx.lineTo(3, -1);
      ctx.lineTo(-3, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'blueberry') {
      ctx.fillStyle = '#4361ee';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5d8ff';
      ctx.beginPath();
      ctx.arc(-2.5, -2.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b3a8c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1, -4);
      ctx.lineTo(4, -2);
      ctx.moveTo(3, -5);
      ctx.lineTo(2, -1);
      ctx.stroke();
    } else if (kind === 'cherry') {
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.quadraticCurveTo(4, -16, 11, -18);
      ctx.stroke();

      ctx.strokeStyle = '#5c4338';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#d00000';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffccd5';
      ctx.beginPath();
      ctx.arc(-2.6, -2.6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'star') {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 72 - 90) * Math.PI / 180;
        const a2 = (i * 72 - 54) * Math.PI / 180;
        ctx.lineTo(Math.cos(a1) * 11, Math.sin(a1) * 11);
        ctx.lineTo(Math.cos(a2) * 5, Math.sin(a2) * 5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  },

 applyAt(pos, isClick) {
    const t = this.selectedTool;
    const ctx = this.ctx;
    const scale = this.brushSizes[this.brushSizeIdx].scale;
    this.strokes++;

    if (t.id === 'chantilly' || t.id === 'cream') {
      const radius = t.size * scale;
      const from = this.lastPos || pos;
      const dx = pos.x - from.x;
      const dy = pos.y - from.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = Math.max(5, radius * 0.62);

      if (isClick || dist < 1) {
        this.drawPipedDollop(ctx, pos.x, pos.y, radius, t, 0);
      } else {
        const steps = Math.max(1, Math.floor(dist / stepDist));
        const angle = Math.atan2(dy, dx);
        for (let i = 1; i <= steps; i++) {
          const ratio = i / steps;
          const ix = from.x + dx * ratio;
          const iy = from.y + dy * ratio;
          this.drawPipedDollop(ctx, ix, iy, radius, t, angle + i * 0.25);
        }
      }
      if (isClick) AudioSys.sfx('pop');
    } else if (t.type === 'brush') {
      const radius = t.size * scale;
      const from = this.lastPos || pos;
      this.drawGlossySauceSegment(ctx, from, pos, radius, t, isClick);
      if (isClick) AudioSys.sfx('pop');
    } else if (t.type === 'stamp' && isClick) {
      this.drawVectorStamp(t.stampKind, pos.x, pos.y, scale);
      AudioSys.sfx('pop');
    } else if (t.type === 'sprinkle') {
      const cols = ['#ff6b93', '#ffd166', '#74c69d', '#74c0fc', '#b197fc'];
      const spread = 26 * scale;
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const sx = pos.x + (Math.random() - 0.5) * spread;
        const sy = pos.y + (Math.random() - 0.5) * spread;
        const angle = Math.random() * Math.PI;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(angle);
        ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        ctx.strokeStyle = '#5c4338';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.roundRect(-3.5, -1.6, 7, 3.2, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      if (isClick) AudioSys.sfx('pop');
    }
  },

  undoDecor() {
    if (this.history.length === 0) {
      UI.toast('Nada para desfazer!');
      return;
    }
    const prevState = this.history.pop();
    this.ctx.putImageData(prevState, 0, 0);
    this.strokes = Math.max(0, this.strokes - 1);
    this.updateUndoBtn();
    AudioSys.sfx('close');
  },

  finishDecor() {
    this.clearHoverPreview();
    const theme = this.bgThemes[this.bgIdx];
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'destination-over';
    this.ctx.fillStyle = theme.bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();

    Game.scores.decorScore = this.strokes >= 6 ? 100 : (this.strokes >= 2 ? 85 : 70);
    const dataUrl = this.canvas.toDataURL('image/png');
    PhotoSys.lastDessertImg = new Image();
    PhotoSys.lastDessertImg.src = dataUrl;
    UI.closeOverlay('screen-decor');
    Game.finishRecipe(dataUrl);
   }
};

/* ============================================================================
   10. MODO FOTOGRAFIA
============================================================================ */
const PhotoSys = {
  lastDessertImg: null,
  scale: 1,
  bgIdx: 0,
  bgs: [
    { name: 'Bancada Pastel', c1: '#fff3e6', c2: '#ffd6e0' },
    { name: 'Piquenique', c1: '#d8f3dc', c2: '#b7e4c7' },
    { name: 'Café Kawaii', c1: '#f8edeb', c2: '#fcd5ce' },
    { name: 'Estúdio Céu', c1: '#caf0f8', c2: '#ade8f4' }
  ],

  open() {
    this.scale = 1;
    UI.openOverlay('screen-photo');
    this.render();
  },

  zoom(d) {
    this.scale = Math.max(0.6, Math.min(1.5, this.scale + d));
    this.render();
  },

  nextBg() {
    this.bgIdx = (this.bgIdx + 1) % this.bgs.length;
    AudioSys.sfx('pop');
    this.render();
  },

  render() {
    const c = document.getElementById('photo-canvas');
    const ctx = c.getContext('2d');
    const bg = this.bgs[this.bgIdx];
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, bg.c1);
    grad.addColorStop(1, bg.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    if (this.lastDessertImg) {
      const w = 260 * this.scale;
      const h = 244 * this.scale;
      ctx.drawImage(this.lastDessertImg, (c.width - w) / 2, (c.height - h) / 2, w, h);
    }

    ctx.fillStyle = '#5c4338';
    ctx.font = 'bold 14px Fredoka';
    ctx.textAlign = 'center';
    ctx.fillText(`${Game.recipe ? Game.recipe.name : 'Cozy Baking'} • ${bg.name}`, c.width / 2, c.height - 14);
  },

  download() {
    const c = document.getElementById('photo-canvas');
    const a = document.createElement('a');
    a.download = 'cozy-baking-sobremesa.png';
    a.href = c.toDataURL('image/png');
    a.click();
    UI.toast('Foto salva com sucesso!');
  }
};

/* ============================================================================
   11. UI GERAL (LIVRO DE RECEITAS, PERSONALIZAÇÃO, OVERLAYS)
============================================================================ */
const UI = {
  currentCat: 'Todas',
  inGameBook: false,

  openOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  },
  closeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  },
  closeAllOverlays() {
    document.querySelectorAll('.overlay-screen').forEach(el => el.classList.remove('active'));
  },

  backToMenu() {
    Game.active = false;
    Game.paused = false;
    clearInterval(Game.timerInterval);
    document.getElementById('hud-bar').classList.remove('active');
    KitchenUI.closeAllInteriors();
    KitchenUI.updateGlow();
    this.closeAllOverlays();
    this.openOverlay('screen-main-menu');
  },

  toast(msg) {
    const t = document.getElementById('toast-msg');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  },

  openRecipeBook(inGame = false, showAllCatalog = false) {
    this.inGameBook = inGame;
    const tabsEl = document.getElementById('recipe-categories');
    const grid = document.getElementById('recipes-grid');
    tabsEl.innerHTML = '';
    grid.innerHTML = '';

    // Se estiver jogando e não pediu o catálogo completo, mostra a receita atual detalhada
    if (inGame && Game.active && Game.recipe && !showAllCatalog) {
      const r = Game.recipe;
      const btnAll = document.createElement('button');
      btnAll.className = 'cat-tab';
      btnAll.textContent = 'Ver Todas as Receitas';
      btnAll.onclick = () => this.openRecipeBook(true, true);
      tabsEl.appendChild(btnAll);

      const ingList = r.steps
        .filter(s => s.type === 'measure')
        .map(s => `<li><strong>${ITEMS[s.item].name}:</strong> ${s.target} ${ITEMS[s.item].unit}</li>`)
        .join('');

      const stepsHtml = r.steps.map((s, idx) => {
        const done = idx < Game.stepIdx;
        const current = idx === Game.stepIdx;
        const bg = current ? '#ffe3ec' : (done ? '#e6fcf5' : '#fff');
        const mark = done ? '✓ ' : (current ? '▶ ' : `${idx + 1}. `);
        return `<div style="padding:6px 10px; border-radius:8px; border:2px solid var(--outline); background:${bg}; font-size:13.5px; font-weight:${current ? '700' : '500'};">
          ${mark}${s.text}
        </div>`;
      }).join('');

      grid.style.display = 'block';
      grid.innerHTML = `
        <div style="background:#fff; border:3px solid var(--outline); border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; align-items:center; gap:14px; border-bottom:2px dashed #e2c5a8; padding-bottom:10px;">
            <div style="width:64px; height:64px;">${getItemArt(r.artKey)}</div>
            <div>
              <div style="font-size:20px; font-weight:700;">${r.name}</div>
              <div style="font-size:13px; color:var(--text-soft);">Forno: <strong>${r.temp}°C</strong> • Dificuldade: <strong>${r.difficulty}</strong></div>
            </div>
          </div>
          <div>
            <div style="font-weight:700; font-size:15px; margin-bottom:4px;">Ingredientes e Medidas:</div>
            <ul style="padding-left:20px; font-size:14px; display:grid; grid-template-columns:1fr 1fr; gap:4px;">${ingList}</ul>
          </div>
          <div>
            <div style="font-weight:700; font-size:15px; margin-bottom:6px;">Passo a Passo Completo:</div>
            <div style="display:flex; flex-direction:column; gap:6px;">${stepsHtml}</div>
          </div>
        </div>
      `;
      this.openOverlay('screen-recipes');
      return;
    }

    // Modo catálogo normal
    grid.style.display = 'grid';
    const cats = ['Todas', 'Bolos', 'Biscoitos', 'Cupcakes', 'Sobremesas', 'Salgados'];
    cats.forEach(c => {
      const b = document.createElement('button');
      b.className = 'cat-tab' + (this.currentCat === c ? ' active' : '');
      b.textContent = c;
      b.onclick = () => { this.currentCat = c; this.openRecipeBook(inGame, true); };
      tabsEl.appendChild(b);
    });

    if (inGame && Game.active && Game.recipe) {
      const backCurr = document.createElement('button');
      backCurr.className = 'cat-tab active';
      backCurr.textContent = '← Receita Atual';
      backCurr.onclick = () => this.openRecipeBook(true, false);
      tabsEl.appendChild(backCurr);
    }

    const totalStars = SaveSys.totalStars();
    RECIPES.filter(r => this.currentCat === 'Todas' || r.category === this.currentCat).forEach(r => {
      const unlocked = totalStars >= r.unlockStars;
      const best = SaveSys.data.stars[r.id] || 0;
      const card = document.createElement('div');
      card.className = 'recipe-card' + (unlocked ? '' : ' locked');
      const ingList = r.steps.filter(s => s.type === 'measure').map(s => `${ITEMS[s.item].name} (${s.target} ${ITEMS[s.item].unit})`).join(', ');
      card.innerHTML = `
        <div class="recipe-icon-big">${unlocked ? getItemArt(r.artKey) : '<span style="font-size:14px;font-weight:700;">BLOQUEADA</span>'}</div>
        <div style="font-weight:700; font-size:18px; text-align:center;">${r.name}</div>
        <div class="recipe-meta"><span>${r.difficulty}</span><span>${r.temp}°C</span><span>${best}/5 ★</span></div>
        <div style="font-size:13.5px; color:var(--text-soft); line-height:1.35;">${r.desc}</div>
        <div style="font-size:12.5px; background:#fff8f0; padding:6px 8px; border-radius:6px; border:1px solid #e2c5a8; line-height:1.35;">
          <strong>Ingredientes:</strong> ${ingList}
        </div>
        ${unlocked
          ? `<button class="btn-kawaii primary" style="margin-top:auto;" onclick="Game.startRecipe('${r.id}')">${inGame ? 'Trocar para esta' : 'Preparar'}</button>`
          : `<div style="font-size:13px; font-weight:700; text-align:center; color:#c92a2a; margin-top:auto;">Desbloqueia com ${r.unlockStars} ★</div>`
        }
      `;
      grid.appendChild(card);
    });

    this.openOverlay('screen-recipes');
  },

  closeRecipeBook() {
    this.closeOverlay('screen-recipes');
    if (this.inGameBook && Game.paused) {
      Game.resumeGame();
    } else if (!this.inGameBook && !Game.active) {
      this.openOverlay('screen-main-menu');
    }
  },

openCustomize() {
    const opts = [
      { key: 'fridge', label: 'Cor da Geladeira', vals: ['#a8e6cf', '#ffd1dc', '#b8e1f8', '#fff3b0', '#e0c3fc'] },
      { key: 'cabinet', label: 'Cor dos Armários', vals: ['#f8b8c8', '#a8e6cf', '#b8e1f8', '#f5d0a9', '#e2d4f0'] },
      { key: 'wall', label: 'Papel de Parede', vals: ['#fff3e6', '#fff0f5', '#f0f9ff', '#f3fff4'] },
      { key: 'curtain', label: 'Cortinas', vals: ['#ffd1dc', '#b8e1f8', '#d8f3dc', '#ffe5b4'] },
      { key: 'plantColor', label: 'Cor da Planta', vals: ['#81b29a', '#52b788', '#f28482', '#f6bd60', '#b5838d'] }
    ];
    const list = document.getElementById('customize-list');
    list.innerHTML = '';
    opts.forEach(o => {
      const row = document.createElement('div');
      row.className = 'custom-row';
      row.innerHTML = `<span style="font-weight:700; font-size:13px;">${o.label}</span>`;
      const grp = document.createElement('div');
      grp.className = 'swatch-group';
      o.vals.forEach(v => {
        const sw = document.createElement('div');
        sw.className = 'swatch' + (SaveSys.data.custom[o.key] === v ? ' active' : '');
        sw.style.background = v;
        sw.onclick = () => {
          SaveSys.data.custom[o.key] = v;
          SaveSys.applyCustom();
          SaveSys.save();
          AudioSys.sfx('pop');
          this.openCustomize();
        };
        grp.appendChild(sw);
      });
      row.appendChild(grp);
      list.appendChild(row);
    });
    // Seletor do tipo de planta da janela
    const plantRow = document.createElement('div');
    plantRow.className = 'custom-row';
    plantRow.innerHTML = `<span style="font-weight:700; font-size:13px;">Planta da Janela</span>`;
    const plantGrp = document.createElement('div');
    plantGrp.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
    const curPlant = SaveSys.data.custom.plantType || 'snake';

    WINDOW_PLANTS.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'btn-kawaii ' + (curPlant === p.id ? 'mint' : '');
      btn.style.cssText = 'padding:4px 10px; font-size:12px;';
      btn.textContent = p.name;
      btn.onclick = () => {
        SaveSys.data.custom.plantType = p.id;
        SaveSys.applyCustom();
        SaveSys.save();
        AudioSys.sfx('pop');
        this.openCustomize();
      };
      plantGrp.appendChild(btn);
    });
    plantRow.appendChild(plantGrp);
    list.appendChild(plantRow);

    // Opção para mostrar/ocultar os ímãs da geladeira
    const magRow = document.createElement('div');
    magRow.className = 'custom-row';
    const magOn = SaveSys.data.custom.magnets !== false;
    magRow.innerHTML = `<span style="font-weight:700; font-size:13px;">Ímãs da Geladeira</span>`;
    const magBtn = document.createElement('button');
    magBtn.className = 'btn-kawaii ' + (magOn ? 'mint' : '');
    magBtn.style.padding = '5px 14px';
    magBtn.style.fontSize = '13px';
    magBtn.textContent = magOn ? 'Visíveis' : 'Ocultos';
    magBtn.onclick = () => {
      SaveSys.data.custom.magnets = !(SaveSys.data.custom.magnets !== false);
      SaveSys.applyCustom();
      SaveSys.save();
      AudioSys.sfx('pop');
      this.openCustomize();
    };
    magRow.appendChild(magBtn);
    list.appendChild(magRow);

    // Seção de Decorações Ganháveis por Estrelas
    const totalStars = SaveSys.totalStars();
    const decoHeader = document.createElement('div');
    decoHeader.style.cssText = 'font-weight:700; font-size:14px; margin-top:6px; color:var(--outline); display:flex; justify-content:space-between;';
    decoHeader.innerHTML = `<span>Decorações por Estrelas</span><span>Você tem: ${totalStars} ★</span>`;
    list.appendChild(decoHeader);

    const decoGrid = document.createElement('div');
    decoGrid.className = 'deco-unlock-grid';
    if (!SaveSys.data.custom.decos) SaveSys.data.custom.decos = {};

    DECOR_UNLOCKS.forEach(d => {
      const unlocked = totalStars >= d.stars;
      const active = SaveSys.data.custom.decos[d.id] !== false;
      const card = document.createElement('div');
      card.className = 'deco-unlock-card' + (unlocked ? '' : ' locked');
      card.innerHTML = `
        <div>
          <div style="font-weight:700; font-size:13px;">${d.name}</div>
          <div style="font-size:11px; color:var(--text-soft);">${d.desc}</div>
        </div>
      `;
      if (unlocked) {
        const btn = document.createElement('button');
        btn.className = 'btn-kawaii ' + (active ? 'mint' : '');
        btn.style.cssText = 'padding:4px 10px; font-size:12px;';
        btn.textContent = active ? 'Exibindo' : 'Guardado';
        btn.onclick = () => {
          SaveSys.data.custom.decos[d.id] = !active;
          SaveSys.applyCustom();
          SaveSys.save();
          AudioSys.sfx('pop');
          this.openCustomize();
        };
        card.appendChild(btn);
      } else {
        const badge = document.createElement('span');
        badge.style.cssText = 'font-size:12px; font-weight:700; color:#c92a2a; white-space:nowrap;';
        badge.textContent = `${d.stars} ★`;
        card.appendChild(badge);
      }
      decoGrid.appendChild(card);
    });
    list.appendChild(decoGrid);

    this.openOverlay('screen-customize');
  },
  openSettings() {
    this.openOverlay('screen-settings');
  }
};



/* ============================================================================
   INICIALIZAÇÃO
============================================================================ */
window.onload = () => {
  SaveSys.load();
  KitchenUI.init();
  DecorSys.init();
};