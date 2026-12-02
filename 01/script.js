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
      case 'open': this.playTone(320, 0.12, 'triangle', 0.25, 480); break;
      case 'close': this.playTone(420, 0.1, 'triangle', 0.2, 260); break;
      case 'pop': this.playTone(580, 0.09, 'sine', 0.25, 760); break;
      case 'crack': this.playTone(180, 0.08, 'square', 0.2, 90); setTimeout(()=>this.playTone(400,0.06,'triangle',0.15,220),50); break;
      case 'mix': this.playTone(260 + Math.random()*120, 0.07, 'sine', 0.15); break;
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
    // Melodia calma em pentatônica pastel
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
   2. CATÁLOGO DE ITENS, MÓVEIS E RECEITAS (ESTRUTURA MODULAR)
============================================================================ */
const ITEMS = {
  // Geladeira
  milk:       { name: 'Leite', emoji: '🥛', loc: 'fridge', unit: 'ml', stepVal: 50, min: 50, max: 400 },
  eggs:       { name: 'Ovos', emoji: '🥚', loc: 'fridge', unit: 'un', stepVal: 1, min: 1, max: 6 },
  butter:     { name: 'Manteiga', emoji: '🧈', loc: 'fridge', unit: 'g', stepVal: 25, min: 25, max: 250 },
  creamcheese:{ name: 'Cream Cheese', emoji: '🧀', loc: 'fridge', unit: 'g', stepVal: 50, min: 50, max: 300 },
  strawberry: { name: 'Morangos', emoji: '🍓', loc: 'fridge', unit: 'un', stepVal: 2, min: 2, max: 12 },
  chantilly:  { name: 'Chantilly', emoji: '🍦', loc: 'fridge', unit: 'ml', stepVal: 50, min: 50, max: 300 },
  buttermilk: { name: 'Leitelho', emoji: '🍼', loc: 'fridge', unit: 'ml', stepVal: 50, min: 50, max: 300 },
  // Despensa
  flour:      { name: 'Farinha', emoji: '🌾', loc: 'pantry', unit: 'xíc', stepVal: 0.5, min: 0.5, max: 4 },
  sugar:      { name: 'Açúcar', emoji: '🍚', loc: 'pantry', unit: 'xíc', stepVal: 0.5, min: 0.5, max: 3 },
  cocoa:      { name: 'Cacau em Pó', emoji: '🍫', loc: 'pantry', unit: 'colher', stepVal: 1, min: 1, max: 6 },
  bakingpow:  { name: 'Fermento', emoji: '🧂', loc: 'pantry', unit: 'colher', stepVal: 1, min: 1, max: 4 },
  redcolor:   { name: 'Corante Vermelho', emoji: '❤️', loc: 'pantry', unit: 'gotas', stepVal: 5, min: 5, max: 25 },
  chocochips: { name: 'Gotas Chocolate', emoji: '🍪', loc: 'pantry', unit: 'xíc', stepVal: 0.5, min: 0.5, max: 2 },
  vanilla:    { name: 'Baunilha', emoji: '🌼', loc: 'pantry', unit: 'colher', stepVal: 1, min: 1, max: 4 },
  // Armário de Utensílios
  bowl:       { name: 'Tigela', emoji: '🥣', loc: 'utensils', isTool: true },
  whisk:      { name: 'Batedor', emoji: '🥄', loc: 'utensils', isTool: true },
  sieve:      { name: 'Peneira', emoji: '🥅', loc: 'utensils', isTool: true },
  cakepan:    { name: 'Forma de Bolo', emoji: '🥧', loc: 'utensils', isTool: true },
  bakingtray: { name: 'Assadeira', emoji: '🍳', loc: 'utensils', isTool: true },
  // Gavetas
  spatula:    { name: 'Espátula', emoji: '🔪', loc: 'drawers', isTool: true },
  scoop:      { name: 'Colher Massa', emoji: '🍨', loc: 'drawers', isTool: true },
  pipingbag:  { name: 'Saco Confeitar', emoji: '🧁', loc: 'drawers', isTool: true },
  measurer:   { name: 'Medidores', emoji: '📏', loc: 'drawers', isTool: true }
};

const RECIPES = [
  {
    id: 'strawberry_cake',
    name: 'Bolo de Morango',
    category: 'Bolos',
    icon: '🍰',
    difficulty: 'Fácil',
    timeEst: '3 min',
    temp: 180,
    unlockStars: 0,
    batterColor: '#ffd6e0',
    bakedColor: '#f3c6a5',
    shape: 'cake',
    desc: 'Um bolo fofinho e delicado com morangos frescos e cobertura de chantilly.',
    steps: [
      { type: 'tool', item: 'bowl', text: 'Pegue a Tigela no armário de utensílios.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha (Despensa).' },
      { type: 'minigame', mg: 'sift', tool: 'sieve', text: 'Pegue a Peneira para peneirar a farinha.' },
      { type: 'measure', item: 'sugar', target: 1, text: 'Adicione 1 xíc de Açúcar.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga (Geladeira).' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 3, text: 'Pegue 3 Ovos na geladeira e quebre-os.' },
      { type: 'measure', item: 'milk', target: 200, text: 'Adicione 200 ml de Leite.' },
      { type: 'measure', item: 'strawberry', target: 6, text: 'Adicione 6 Morangos picados.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'minigame', mg: 'mix', tool: 'whisk', text: 'Pegue o Batedor e misture bem a massa.' },
      { type: 'tool', item: 'cakepan', text: 'Pegue a Forma de Bolo para transferir a massa.' },
      { type: 'oven', temp: 180, text: 'Use o Forno a 180°C e asse até o ponto perfeito!' },
      { type: 'decor', text: 'Decore seu Bolo de Morango com chantilly e frutas!' }
    ]
  },
  {
    id: 'red_velvet',
    name: 'Bolo Red Velvet',
    category: 'Bolos',
    icon: '🎂',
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
      { type: 'measure', item: 'flour', target: 2, text: 'Meça 2 xíc de Farinha.' },
      { type: 'measure', item: 'cocoa', target: 2, text: 'Adicione 2 colheres de Cacau em Pó.' },
      { type: 'measure', item: 'sugar', target: 1.5, text: 'Adicione 1.5 xíc de Açúcar.' },
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 2, text: 'Pegue 2 Ovos na geladeira e quebre-os.' },
      { type: 'measure', item: 'buttermilk', target: 200, text: 'Adicione 200 ml de Leitelho.' },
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
    icon: '🍪',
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
      { type: 'measure', item: 'butter', target: 100, text: 'Adicione 100 g de Manteiga.' },
      { type: 'measure', item: 'sugar', target: 1, text: 'Adicione 1 xíc de Açúcar.' },
      { type: 'minigame', mg: 'eggs', item: 'eggs', count: 1, text: 'Quebre 1 Ovo na tigela.' },
      { type: 'measure', item: 'vanilla', target: 1, text: 'Adicione 1 colher de Essência de Baunilha.' },
      { type: 'measure', item: 'flour', target: 2, text: 'Adicione 2 xíc de Farinha.' },
      { type: 'measure', item: 'chocochips', target: 1, text: 'Adicione 1 xíc de Gotas de Chocolate.' },
      { type: 'measure', item: 'bakingpow', target: 1, text: 'Adicione 1 colher de Fermento.' },
      { type: 'minigame', mg: 'mix', tool: 'spatula', text: 'Pegue a Espátula nas gavetas e misture.' },
      { type: 'tool', item: 'bakingtray', text: 'Pegue a Assadeira para moldar os biscoitos.' },
      { type: 'oven', temp: 190, text: 'Asse no Forno a 190°C até dourar!' },
      { type: 'decor', text: 'Finalize seus biscoitos com calda ou confeitos!' }
    ]
  },
  {
    id: 'vanilla_cupcake',
    name: 'Cupcake de Baunilha',
    category: 'Cupcakes',
    icon: '🧁',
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
    icon: '🌈',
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
  }
];

/* ============================================================================
   3. SALVAMENTO AUTOMÁTICO (localStorage)
============================================================================ */
const SaveSys = {
  KEY: 'cozy_baking_save_v1',
  data: {
    stars: {},       // { recipeId: maxStars }
    history: [],     // [{ recipeName, stars, date }]
    custom: {
      fridge: '#a8e6cf',
      cabinet: '#f8b8c8',
      wall: '#fff3e6',
      curtain: '#ffd1dc',
      plant: '🪴'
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
    document.getElementById('window-plant').textContent = c.plant;
  },

  resetAll() {
    localStorage.removeItem(this.KEY);
    location.reload();
  }
};

/* ============================================================================
   4. INTERFACE DA COZINHA (MÓVEIS, PIA, CLIMA, BRILHO ATRAVÉS DOS MÓVEIS)
============================================================================ */
const KitchenUI = {
  weathers: [
    { cls: 'weather-sunny', label: '☀️ Sol' },
    { cls: 'weather-rainy', label: '🌧️ Chuva' },
    { cls: 'weather-sunset', label: '🌇 Tarde' },
    { cls: 'weather-night', label: '🌙 Noite' }
  ],

  init() {
    // Popular prateleiras dos móveis
    const grids = { fridge: [], pantry: [], utensils: [], drawers: [] };
    Object.entries(ITEMS).forEach(([id, item]) => {
      if (grids[item.loc]) grids[item.loc].push({ id, ...item });
    });

    Object.entries(grids).forEach(([loc, list]) => {
      const el = document.getElementById('grid-' + loc);
      el.innerHTML = '';
      list.forEach(it => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.id = 'item-card-' + it.id;
        card.innerHTML = `<div class="item-emoji">${it.emoji}</div><div class="item-name">${it.name}</div>`;
        card.onclick = (e) => {
          e.stopPropagation();
          Game.onItemSelected(it.id);
        };
        el.appendChild(card);
      });
    });

    document.getElementById('kitchen-window').onclick = () => this.cycleWeather();
    this.applyWeather();
  },

  toggleFurniture(loc) {
    AudioSys.init();
    const el = document.getElementById('interior-' + loc);
    const wasOpen = el.classList.contains('open');
    this.closeAllInteriors();
    if (!wasOpen) {
      el.classList.add('open');
      AudioSys.sfx('open');
    } else {
      AudioSys.sfx('close');
    }
  },

  closeAllInteriors() {
    document.querySelectorAll('.furniture-interior').forEach(e => e.classList.remove('open'));
  },

  toggleSink() {
    const sink = document.getElementById('kitchen-sink');
    sink.classList.toggle('running');
    AudioSys.sfx('water');
    if (sink.classList.contains('running')) {
      UI.toast('💧 Água da pia ligada!');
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

  /* Sistema de Brilho Sequencial + Brilho Através dos Móveis (Modo Assistido) */
  updateGlow() {
    // Limpar brilhos anteriores
    document.querySelectorAll('.glow-target').forEach(el => el.classList.remove('glow-target'));
    document.querySelectorAll('.xray-beacon').forEach(el => el.classList.remove('active'));

    if (!Game.active || Game.mode !== 'assisted') return;
    const step = Game.currentStep();
    if (!step) return;

    let targetItem = null;
    if (step.type === 'tool' || step.type === 'measure') targetItem = step.item;
    else if (step.type === 'minigame') targetItem = step.item || step.tool;

    if (step.type === 'oven') {
      document.getElementById('furn-oven').classList.add('glow-target');
      document.getElementById('xray-oven').classList.add('active');
      document.querySelector('#xray-oven .xray-orb').textContent = '🔥';
      return;
    }

    if (targetItem && ITEMS[targetItem]) {
      const it = ITEMS[targetItem];
      // Brilho no item dentro do móvel
      const card = document.getElementById('item-card-' + targetItem);
      if (card) card.classList.add('glow-target');

      // Brilho ATRAVÉS do móvel fechado (silhueta/aura luminosa)
      const furn = document.getElementById('furn-' + it.loc);
      const xray = document.getElementById('xray-' + it.loc);
      if (furn) furn.classList.add('glow-target');
      if (xray) {
        xray.classList.add('active');
        xray.querySelector('.xray-orb').textContent = it.emoji;
      }
    }
  }
};

/* ============================================================================
   5. NÚCLEO DO JOGO (FLUXO DE RECEITA, MEDIÇÃO, PONTUAÇÃO)
============================================================================ */
const Game = {
  active: false,
  mode: 'assisted', // 'assisted' ou 'free'
  recipe: null,
  stepIdx: 0,
  startTime: 0,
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
    this.stepIdx = 0;
    this.startTime = Date.now();
    this.scores = { measureHits: 0, measureTotal: 0, orderErrors: 0, minigameScore: 100, ovenScore: 100, decorScore: 100 };

    // Resetar visuais da cozinha
    KitchenUI.closeAllInteriors();
    document.getElementById('active-bowl').classList.remove('visible');
    document.getElementById('bowl-batter').setAttribute('fill', 'transparent');
    OvenSys.reset();

    // Atualizar HUD
    document.getElementById('hud-recipe-name').textContent = this.recipe.icon + ' ' + this.recipe.name;
    const badge = document.getElementById('hud-mode-badge');
    badge.textContent = this.mode === 'assisted' ? '✨ Assistido' : '🧭 Livre';
    badge.className = 'hud-mode-badge' + (this.mode === 'free' ? ' free' : '');

    UI.closeAllOverlays();
    document.getElementById('hud-bar').classList.add('active');

    clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => this.updateTimer(), 1000);
    this.updateStepUI();
  },

  restartRecipe() {
    if (this.recipe) this.startRecipe(this.recipe.id);
  },

  currentStep() {
    return this.recipe ? this.recipe.steps[this.stepIdx] : null;
  },

  updateTimer() {
    const sec = Math.floor((Date.now() - this.startTime) / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    document.getElementById('hud-timer').textContent = `${m}:${s}`;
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

  spawnBowlFx(emoji) {
    const wrap = document.getElementById('active-bowl');
    const fx = document.createElement('div');
    fx.className = 'bowl-floating-fx';
    fx.textContent = emoji;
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
      UI.toast('❌ Esse item não é o necessário para esta etapa!');
      return;
    }

    KitchenUI.closeAllInteriors();

    if (step.type === 'tool') {
      AudioSys.sfx('pop');
      if (itemId === 'bowl') {
        document.getElementById('active-bowl').classList.add('visible');
        UI.toast('🥣 Tigela colocada na bancada!');
      } else {
        this.spawnBowlFx(ITEMS[itemId].emoji);
        UI.toast(`✨ Massa transferida para ${ITEMS[itemId].name}!`);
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
    UI.toast('🥣 Tigela de preparo ativa!');
  },

  /* Sistema de Medição */
  openMeasurePanel(itemId, target) {
    const it = ITEMS[itemId];
    this.pendingMeasureItem = { id: itemId, target };
    this.currentMeasureVal = it.min;
    document.getElementById('measure-title').textContent = `Medir ${it.name}`;
    document.getElementById('measure-icon').textContent = it.emoji;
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
      UI.toast(`✨ Medida exata de ${it.name}!`);
    } else if (diff <= it.stepVal) {
      this.scores.measureHits += 0.7;
      UI.toast(`👍 Medida aproximada de ${it.name}.`);
    } else {
      this.scores.measureHits += 0.3;
      UI.toast(`⚠️ Quantidade um pouco fora do ideal!`);
    }

    AudioSys.sfx('pop');
    UI.closeOverlay('screen-measure');
    document.getElementById('bowl-batter').setAttribute('fill', this.recipe.batterColor);
    this.spawnBowlFx(it.emoji);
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

    // Calcular avaliação em estrelas (1 a 5)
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
        unlockMsg = `🎁 Nova receita desbloqueada: ${r.icon} ${r.name}!`;
      }
    });

    document.getElementById('result-recipe-name').textContent = this.recipe.icon + ' ' + this.recipe.name;
    document.getElementById('result-dessert-img').src = decorDataUrl;
    document.getElementById('result-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars);
    document.getElementById('result-breakdown').innerHTML = `
      <div>📏 Medidas: <strong>${measurePct}%</strong></div>
      <div>📋 Ordem: <strong>${orderPct}%</strong></div>
      <div>🥄 Preparo: <strong>${this.scores.minigameScore}%</strong></div>
      <div>🔥 Forno: <strong>${this.scores.ovenScore}%</strong></div>
      <div>🎨 Decoração: <strong>${this.scores.decorScore}%</strong></div>
      <div>⏱️ Tempo: <strong>${document.getElementById('hud-timer').textContent}</strong></div>
    `;
    document.getElementById('result-unlocks').textContent = unlockMsg;

    AudioSys.sfx('star');
    UI.openOverlay('screen-result');
  }
};

/* ============================================================================
   6. MINIJOGOS INTERATIVOS (QUEBRAR OVOS, PENEIRAR, BATER MASSA)
============================================================================ */
const Minigames = {
  type: null,
  progress: 0,
  target: 100,

  start(step) {
    this.type = step.mg;
    this.progress = 0;
    const area = document.getElementById('mg-area');
    const tool = document.getElementById('mg-tool');
    const title = document.getElementById('mg-title');
    const desc = document.getElementById('mg-desc');

    if (this.type === 'eggs') {
      this.target = step.count || 3;
      title.textContent = '🥚 Quebrar Ovos';
      desc.textContent = `Clique na área para quebrar ${this.target} ovo(s) na tigela!`;
      tool.textContent = '🥚';
      tool.style.top = '20px';
    } else if (this.type === 'sift') {
      this.target = 100;
      title.textContent = '🥅 Peneirar Farinha';
      desc.textContent = 'Mova o mouse ou clique repetidamente para peneirar a farinha!';
      tool.textContent = '🥅';
      tool.style.top = '28px';
    } else if (this.type === 'mix') {
      this.target = 100;
      title.textContent = '🥄 Misturar Massa';
      desc.textContent = 'Faça movimentos com o mouse (ou clique) para bater a massa até 100%!';
      tool.textContent = '🥄';
      tool.style.top = '45px';
    }

    this.updateBar();
    area.onclick = () => this.interact(true);
    area.onmousemove = (e) => {
      if (this.type === 'sift' || this.type === 'mix') this.interact(false, e);
    };
    UI.openOverlay('screen-minigame');
  },

  interact(isClick, e) {
    const tool = document.getElementById('mg-tool');
    const bowl = document.getElementById('mg-bowl');

    if (this.type === 'eggs' && isClick) {
      this.progress++;
      AudioSys.sfx('crack');
      tool.textContent = '🍳';
      tool.style.transform = 'translateY(34px) scale(1.1)';
      setTimeout(() => {
        tool.textContent = '🥚';
        tool.style.transform = 'translateY(0) scale(1)';
      }, 220);
    } else if (this.type === 'sift') {
      this.progress += isClick ? 14 : 2.2;
      if (Math.random() < 0.25) AudioSys.sfx('mix');
      tool.style.transform = `translateX(${(Math.random() - 0.5) * 40}px)`;
    } else if (this.type === 'mix') {
      this.progress += isClick ? 12 : 2.0;
      if (Math.random() < 0.25) AudioSys.sfx('mix');
      tool.style.transform = `rotate(${this.progress * 12}deg)`;
      bowl.style.transform = `scale(${1 + Math.sin(this.progress) * 0.04})`;
    }

    if (this.progress >= this.target) {
      this.progress = this.target;
      this.updateBar();
      const area = document.getElementById('mg-area');
      area.onclick = null;
      area.onmousemove = null;
      setTimeout(() => {
        UI.closeOverlay('screen-minigame');
        document.getElementById('bowl-batter').setAttribute('fill', Game.recipe.batterColor);
        Game.spawnBowlFx('✨');
        UI.toast('✨ Etapa concluída com perfeição!');
        Game.advanceStep();
      }, 250);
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
   7. FORNO FUNCIONAL (TEMPERATURA, TEMPO E COZIMENTO VISUAL)
============================================================================ */
const OvenSys = {
  isOn: false,
  temp: 180,
  hasPan: false,
  bakePct: 0,
  interval: null,

  reset() {
    this.isOn = false;
    this.temp = 180;
    this.hasPan = false;
    this.bakePct = 0;
    clearInterval(this.interval);
    this.render();
  },

  openModal() {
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
      // Retirar do forno e avaliar
      clearInterval(this.interval);
      this.hasPan = false;
      this.isOn = false;

      const idealTemp = step ? step.temp : 180;
      const tempPenalty = Math.abs(this.temp - idealTemp) > 10 ? 20 : 0;
      let score = 100;
      if (this.bakePct >= 66 && this.bakePct <= 86) {
        score = 100 - tempPenalty;
        UI.toast('✨ Assado no ponto perfeito!');
      } else if (this.bakePct < 66) {
        score = 60 - tempPenalty;
        UI.toast('⚠️ Saiu um pouco cru, mas vamos continuar!');
      } else {
        score = 50 - tempPenalty;
        UI.toast('🔥 Passou um pouco do ponto!');
      }
      Game.scores.ovenScore = Math.max(30, score);
      AudioSys.sfx('ovenDing');
      this.render();
      UI.closeOverlay('screen-oven');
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
    document.getElementById('btn-oven-power').textContent = this.isOn ? '🔌 Desligar Forno' : '🔌 Ligar Forno';
    document.getElementById('btn-oven-action').textContent = this.hasPan ? '🧤 Retirar do Forno' : '🍰 Colocar Forma no Forno';

    document.getElementById('oven-mini-window').classList.toggle('on', this.isOn);
    document.getElementById('oven-big-viewer').classList.toggle('on', this.isOn);

    document.getElementById('oven-mini-pan').classList.toggle('has-batter', this.hasPan);
    document.getElementById('oven-big-pan').style.display = this.hasPan ? 'flex' : 'none';

    document.getElementById('bake-needle').style.left = this.bakePct + '%';

    // Animação de crescimento e douramento da massa
    const riseH = 12 + (this.bakePct / 100) * 26;
    const color = this.bakePct > 88 ? '#5c3a21' : (this.bakePct > 65 ? (Game.recipe ? Game.recipe.bakedColor : '#d99b66') : (Game.recipe ? Game.recipe.batterColor : '#f5d0a9'));
    const bigB = document.getElementById('oven-big-batter');
    const miniB = document.getElementById('oven-mini-batter');
    bigB.style.height = riseH + 'px';
    bigB.style.background = color;
    miniB.style.height = (riseH * 0.55) + 'px';
    miniB.style.background = color;
  }
};

/* ============================================================================
   8. DECORAÇÃO LIVRE (CANVAS INTERATIVO SEM LIMITE DE TEMPO)
============================================================================ */
const DecorSys = {
  canvas: null,
  ctx: null,
  drawing: false,
  selectedTool: null,
  strokes: 0,
  tools: [
    { id: 'chantilly', name: 'Chantilly', icon: '🍦', type: 'brush', color: '#ffffff', size: 16 },
    { id: 'cream', name: 'Cream Ch.', icon: '🧁', type: 'brush', color: '#fff4d6', size: 16 },
    { id: 'choco', name: 'Chocolate', icon: '🍫', type: 'brush', color: '#5c3317', size: 12 },
    { id: 'berrysauce', name: 'Calda Mor.', icon: '🍓', type: 'brush', color: '#ff5d8f', size: 12 },
    { id: 'straw', name: 'Morango', icon: '🍓', type: 'stamp', emoji: '🍓' },
    { id: 'blueb', name: 'Mirtilo', icon: '🫐', type: 'stamp', emoji: '🫐' },
    { id: 'cherry', name: 'Cereja', icon: '🍒', type: 'stamp', emoji: '🍒' },
    { id: 'sprinkles', name: 'Granulado', icon: '✨', type: 'sprinkle' },
    { id: 'star', name: 'Estrela', icon: '⭐', type: 'stamp', emoji: '⭐' }
  ],

  init() {
    this.canvas = document.getElementById('decor-canvas');
    this.ctx = this.canvas.getContext('2d');
    const grid = document.getElementById('decor-tools-grid');
    grid.innerHTML = '';
    this.tools.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.className = 'decor-btn' + (idx === 0 ? ' selected' : '');
      btn.innerHTML = `<span style="font-size:20px;">${t.icon}</span><span>${t.name}</span>`;
      btn.onclick = () => {
        document.querySelectorAll('.decor-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedTool = t;
        AudioSys.sfx('pop');
      };
      grid.appendChild(btn);
    });
    this.selectedTool = this.tools[0];

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      return { x: cx * (this.canvas.width / rect.width), y: cy * (this.canvas.height / rect.height) };
    };

    const start = (e) => { e.preventDefault(); this.drawing = true; this.applyAt(getPos(e), true); };
    const move = (e) => { if (!this.drawing) return; e.preventDefault(); this.applyAt(getPos(e), false); };
    const end = () => { this.drawing = false; };

    this.canvas.addEventListener('mousedown', start);
    this.canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    this.canvas.addEventListener('touchstart', start, { passive: false });
    this.canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  },

  open() {
    this.strokes = 0;
    this.drawBaseDessert();
    UI.openOverlay('screen-decor');
  },

  drawBaseDessert() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // Prato retrô
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#5c4338';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(160, 235, 125, 36, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    const r = Game.recipe || RECIPES[0];
    ctx.fillStyle = r.bakedColor;

    if (r.shape === 'cookie') {
      [[105, 195], [215, 195], [160, 155]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 44, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4a2c18';
        [[-14,-10],[12,-14],[0,12],[18,8],[-16,14]].forEach(([dx,dy]) => {
          ctx.beginPath(); ctx.arc(x+dx, y+dy, 5, 0, Math.PI*2); ctx.fill();
        });
        ctx.fillStyle = r.bakedColor;
      });
    } else if (r.shape === 'cupcake') {
      // Forminha
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.moveTo(105, 170); ctx.lineTo(120, 235); ctx.lineTo(200, 235); ctx.lineTo(215, 170);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Topo
      ctx.fillStyle = r.bakedColor;
      ctx.beginPath();
      ctx.arc(160, 165, 58, Math.PI, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Bolo clássico 2 camadas
      ctx.beginPath();
      ctx.roundRect(72, 130, 176, 102, 16);
      ctx.fill(); ctx.stroke();
      // Topo elíptico
      ctx.beginPath();
      ctx.ellipse(160, 132, 88, 22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  },

  applyAt(pos, isClick) {
    const t = this.selectedTool;
    const ctx = this.ctx;
    this.strokes++;

    if (t.type === 'brush') {
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, t.size, 0, Math.PI * 2);
      ctx.fill();
      if (isClick) AudioSys.sfx('pop');
    } else if (t.type === 'stamp' && isClick) {
      ctx.font = '26px Fredoka';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.emoji, pos.x, pos.y);
      AudioSys.sfx('pop');
    } else if (t.type === 'sprinkle') {
      const cols = ['#ff6b93', '#ffd166', '#74c69d', '#74c0fc', '#b197fc'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        ctx.fillRect(pos.x + (Math.random()-0.5)*28, pos.y + (Math.random()-0.5)*28, 6, 3);
      }
    }
  },

  clearDecor() {
    this.strokes = 0;
    this.drawBaseDessert();
  },

  finishDecor() {
    Game.scores.decorScore = this.strokes >= 6 ? 100 : (this.strokes >= 2 ? 85 : 70);
    const dataUrl = this.canvas.toDataURL('image/png');
    PhotoSys.lastDessertImg = new Image();
    PhotoSys.lastDessertImg.src = dataUrl;
    UI.closeOverlay('screen-decor');
    Game.finishRecipe(dataUrl);
  }
};

/* ============================================================================
   9. MODO FOTOGRAFIA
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
    ctx.fillText(`✨ ${Game.recipe ? Game.recipe.name : 'Cozy Baking'} • ${bg.name} ✨`, c.width / 2, c.height - 14);
  },

  download() {
    const c = document.getElementById('photo-canvas');
    const a = document.createElement('a');
    a.download = 'cozy-baking-sobremesa.png';
    a.href = c.toDataURL('image/png');
    a.click();
    UI.toast('📸 Foto salva com sucesso!');
  }
};

/* ============================================================================
   10. UI GERAL (LIVRO DE RECEITAS, PERSONALIZAÇÃO, OVERLAYS)
============================================================================ */
const UI = {
  currentCat: 'Todas',
  inGameBook: false,

  openOverlay(id) { document.getElementById(id).classList.add('active'); },
  closeOverlay(id) { document.getElementById(id).classList.remove('active'); },
  closeAllOverlays() { document.querySelectorAll('.overlay-screen').forEach(el => el.classList.remove('active')); },

  backToMenu() {
    Game.active = false;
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

  openRecipeBook(inGame = false) {
    this.inGameBook = inGame;
    const cats = ['Todas', 'Bolos', 'Biscoitos', 'Cupcakes', 'Sobremesas'];
    const tabsEl = document.getElementById('recipe-categories');
    tabsEl.innerHTML = '';
    cats.forEach(c => {
      const b = document.createElement('button');
      b.className = 'cat-tab' + (this.currentCat === c ? ' active' : '');
      b.textContent = c;
      b.onclick = () => { this.currentCat = c; this.openRecipeBook(inGame); };
      tabsEl.appendChild(b);
    });

    const grid = document.getElementById('recipes-grid');
    grid.innerHTML = '';
    const totalStars = SaveSys.totalStars();

    RECIPES.filter(r => this.currentCat === 'Todas' || r.category === this.currentCat).forEach(r => {
      const unlocked = totalStars >= r.unlockStars;
      const best = SaveSys.data.stars[r.id] || 0;
      const card = document.createElement('div');
      card.className = 'recipe-card' + (unlocked ? '' : ' locked');
      const ingList = r.steps.filter(s => s.type === 'measure').map(s => `${ITEMS[s.item].name} (${s.target} ${ITEMS[s.item].unit})`).join(', ');
      card.innerHTML = `
        <div class="recipe-icon-big">${unlocked ? r.icon : '🔒'}</div>
        <div style="font-weight:700; font-size:15px; text-align:center;">${r.name}</div>
        <div class="recipe-meta"><span>${r.difficulty}</span><span>🔥 ${r.temp}°C</span><span>⭐ ${best}/5</span></div>
        <div style="font-size:11px; color:var(--text-soft);">${r.desc}</div>
        <div style="font-size:10px; background:#fff8f0; padding:4px 6px; border-radius:6px; border:1px solid #e2c5a8;">
          <strong>Ingredientes:</strong> ${ingList}
        </div>
        ${unlocked
          ? `<button class="btn-kawaii primary" style="margin-top:auto;" onclick="Game.startRecipe('${r.id}')">${inGame ? 'Trocar para esta' : '👩‍🍳 Preparar'}</button>`
          : `<div style="font-size:11px; font-weight:700; text-align:center; color:#c92a2a; margin-top:auto;">Desbloqueia com ${r.unlockStars} ⭐</div>`
        }
      `;
      grid.appendChild(card);
    });

    this.openOverlay('screen-recipes');
  },

  closeRecipeBook() {
    this.closeOverlay('screen-recipes');
    if (!this.inGameBook && !Game.active) this.openOverlay('screen-main-menu');
  },

  openCustomize() {
    const opts = [
      { key: 'fridge', label: '❄️ Cor da Geladeira', vals: ['#a8e6cf', '#ffd1dc', '#b8e1f8', '#fff3b0', '#e0c3fc'] },
      { key: 'cabinet', label: '🚪 Cor dos Armários', vals: ['#f8b8c8', '#a8e6cf', '#b8e1f8', '#f5d0a9', '#e2d4f0'] },
      { key: 'wall', label: '🧱 Papel de Parede', vals: ['#fff3e6', '#fff0f5', '#f0f9ff', '#f3fff4'] },
      { key: 'curtain', label: '🪟 Cortinas', vals: ['#ffd1dc', '#b8e1f8', '#d8f3dc', '#ffe5b4'] },
      { key: 'plant', label: '🪴 Planta da Janela', vals: ['🪴', '🌷', '🌻', '🌵', '🌸'], isEmoji: true }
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
        if (o.isEmoji) { sw.textContent = v; sw.style.background = '#fff'; }
        else sw.style.background = v;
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