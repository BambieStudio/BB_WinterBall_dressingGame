/* ============ BEAUXBÂTONS CRUSH ============
   IMAGES PNG TRANSPARENTES À AJOUTER (toutes optionnelles : un visuel de secours s'affiche sinon)
   assets/pieces/crystal.png, potion.png, plant.png, cauldron.png   -> 128×128
   assets/bonus/bomb.png                                            -> 128×128 (posé PAR-DESSUS la pièce)
   Pour chaque style  f (féminin)  et  m (masculin) :
   assets/character/f/body_light.png, body_tan.png, body_dark.png   -> 600×900 (les 3 peaux)
   assets/character/f/hair_1..3.png, dress_1..3.png,
                      shoes_1..3.png, acc_1..3.png                  -> 600×900 (même cadre que le corps, calques alignés)
   assets/icons/f/hair_1..3.png, dress_1..3.png ... (idem)          -> 200×200 (miniatures boutique)
      (astuce : assets/icons/hair_1.png sans dossier f/m sert d'icône commune si l'icône par style manque)
   assets/bg/home.png, game.png, wardrobe.png, ball.png             -> 750×1334
   assets/video/ball_intro.mp4                                      -> vidéo de 5 s, verticale 9:16 (ex. 720×1280), MP4 H.264 léger (< 3 Mo)
   Textes : tout est dans le dictionnaire T et dans ITEMS / CATN (français puis anglais)
   ========================================= */

const N = 7, SAVE = 'beauxbatons-crush-v2';
const TYPES = [{n:'crystal',e:'💎'},{n:'potion',e:'🧪'},{n:'plant',e:'🌿'},{n:'cauldron',e:'🫕'}];
const BOMB = {n:'bomb', e:'💥'};   // le seul bonus du jeu
const CATS = [
  {k:'hair', e:{f:'💇‍♀️', m:'💇‍♂️'}}, {k:'dress', e:{f:'👗', m:'🤵'}},
  {k:'shoes', e:{f:'👠', m:'👞'}},    {k:'acc', e:{f:'👑', m:'🎩'}}
];
const CATN = {hair:['Cheveux','Hair'], shoes:['Chaussures','Shoes'], acc:['Accessoire','Accessory']};
// Les tenues sont différentes pour chaque style : ITEMS[style][catégorie] = [noms FR, noms EN]
const ITEMS = {
  f:{
    hair:[['Chignon argenté','Tresse royale','Boucles ondulées'],['Silver bun','Royal braid','Wavy curls']],
    dress:[['Bleu nuit','Rose poudré','Lavande étoilée'],['Midnight blue','Powder pink','Starry lavender']],
    shoes:[['Escarpins cristal','Ballerines satin','Bottines argentées'],['Crystal heels','Satin flats','Silver boots']],
    acc:[['Diadème','Collier de lune','Éventail'],['Tiara','Moon necklace','Fan']]
  },
  m:{
    hair:[['Mèches en arrière','Boucles folles','Catogan argenté'],['Slicked-back locks','Wild curls','Silver low ponytail']],
    dress:[['Costume bleu nuit','Costume blanc nacré','Redingote étoilée'],['Midnight blue suit','Pearl white suit','Starry frock coat']],
    shoes:[['Bottines cristal','Mocassins satin','Bottes argentées'],['Crystal ankle boots','Satin loafers','Silver boots']],
    acc:[['Canne argentée','Chapeau étoilé','Haut-de-forme bleu'],['Silver cane','Starry hat','Blue top hat']]
  }
};
const SKINS = ['light', 'tan', 'dark'], SKIN_COL = ['#f6dcc8', '#c99a6b', '#6a4328'];
const PRICES = [30, 60, 90];   // le 1er gain d'un niveau (100 minimum) couvre toujours l'habit le plus cher
// goals : t = type à collecter (0 cristal, 1 potion, 2 plante, 3 chaudron), n = quantité
const LEVELS = [   // plus de coups et des objectifs plus bas : le jeu est nettement plus accessible
  {moves:14, goals:[{t:0,n:20}]},
  {moves:14, goals:[{t:1,n:22}]},
  {moves:14, goals:[{t:2,n:24}]},
  {moves:15, goals:[{t:0,n:14},{t:3,n:14}]}
];

/* ---------- Sauvegarde ---------- */
const fresh = () => ({coins:0, done:[false,false,false,false], own:{}, eq:{}, gender:'f', skin:0, ready:false,
  lang:(navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en'});
let S; try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { S = fresh(); }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };

/* ---------- Langues FR / EN ---------- */
const T = {
  sub:['Prépare ta tenue pour le grand bal','Get ready for the grand ball'],
  reset:['Recommencer à zéro','Start over'], moves:['Coups','Moves'],
  wardrobe:['Garde-robe','Wardrobe'], elegant:['Quelle élégance !','How elegant!'],
  change:['Changer de tenue','Change outfit'], menu:['Menu','Menu'],
  setup:['Choisis ton personnage','Choose your character'], style:['Style','Style'], skin:['Peau','Skin'], start:['Commencer','Start'], replay:['Rejouer','Play again'],
  final:['Ce choix est définitif pour cette partie','This choice is final for this game'],
  confirmReplay:['Rejouer ? Ta tenue sera effacée.','Play again? Your outfit will be cleared.'],
  fem:['Féminin','Feminine'], masc:['Masculin','Masculine'], ball:['Le bal','The ball'],
  play:[n => `Jouer le niveau ${n}`, n => `Play level ${n}`],
  pick:[c => `Choisir : ${c}`, c => `Choose: ${c}`],
  goBall:['Aller au bal','Go to the ball'],
  locked:[n => `Réussis le niveau ${n} pour débloquer cette catégorie.`, n => `Win level ${n} to unlock this category.`],
  worn:['Portée ✓','Worn ✓'], wear:['Mettre','Wear'], bought:['Acheté !','Bought!'],
  poor:['Pas assez de pièces : rejoue un niveau !','Not enough coins: replay a level!'],
  needAll:['Termine ta tenue pour accéder au bal !','Finish your outfit to enter the ball!'],
  lvl:[(n, c) => `Niveau ${n} : réussis pour débloquer ${c}`, (n, c) => `Level ${n}: win to unlock ${c}`],
  shuffle:['Mélange magique ✨','Magic shuffle ✨'], win:['Bravo !','Well done!'],
  unlocked:[c => `${c} débloqué : va l'essayer !`, c => `${c} unlocked: go try it on!`],
  noMoves:['Plus de coups','Out of moves'], again:['Retente ta chance !','Try again!'], retry:['Réessayer','Retry'],
  erase:['Effacer toute la progression ?','Erase all progress?'],
  cine:['Le bal commence…','The ball begins…'], skip:['Passer','Skip']
};
const LG = () => S.lang === 'en' ? 1 : 0;
const t = (k, ...a) => { const v = T[k][LG()]; return typeof v === 'function' ? v(...a) : v; };
const catName = k => (k === 'dress' ? (S.gender === 'm' ? ['Costume','Suit'] : ['Robe','Dress']) : CATN[k])[LG()];
const catE = c => c.e[S.gender];
const itemName = (k, j) => ITEMS[S.gender][k][LG()][j];

/* ---------- Utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = () => Math.floor(Math.random() * 4);
// Charge un PNG ; s'il existe, il remplace le visuel de secours (classe "ok")
function img(el, src, alt) {
  const i = new Image(); i.draggable = false;
  i.onload = () => { el.classList.add('ok'); el.prepend(i); };
  if (alt) i.onerror = () => { i.onerror = null; i.src = alt; };
  i.src = src;
}
function toast(t) {
  let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; document.body.appendChild(e); }
  e.textContent = t; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => e.className = '', 1500);
}
function modal(html, btns) {
  const m = $('#modal'), c = m.firstElementChild; c.innerHTML = html;
  btns.forEach(([t, f]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.onclick = () => { m.classList.add('hide'); f(); }; c.appendChild(b); });
  m.classList.remove('hide');
}

/* ---------- Navigation ---------- */
let tab = 0, curScreen = 'home';
function show(id) {
  if (id === 'ball' && !allDone()) return toast(t('needAll'));
  curScreen = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id));
  if (id === 'home') renderHome();
  if (id === 'wardrobe') renderWardrobe();
  if (id === 'ball') renderChar($('#bPreview'));
  if (id === 'setup') renderSetup();
}
/* ---------- Cinématique avant le bal (une seule fois par partie) ---------- */
function goBall() {
  if (!allDone()) return toast(t('needAll'));
  if (S.cine) return show('ball');
  S.cine = true; save(); playCinema();
}
function playCinema() {
  const v = $('#cineVideo'), box = $('#cinema'); let over = false, timer;
  box.classList.remove('nov'); show('cinema');
  const finish = () => {
    if (over) return; over = true; clearTimeout(timer);
    v.onended = v.onerror = null; v.pause(); v.removeAttribute('src'); v.load();
    show('ball'); const c = $('#bPreview'); c.classList.remove('reveal'); void c.offsetWidth; c.classList.add('reveal');
  };
  // Si la vidéo est absente ou illisible : petite animation de secours de 3,5 s
  const fallback = () => { if (over) return; box.classList.add('nov'); clearTimeout(timer); timer = setTimeout(finish, 3500); };
  v.onended = finish; v.onerror = fallback; $('#skip').onclick = finish;
  v.src = 'assets/video/ball_intro.mp4';
  const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(fallback); });
  timer = setTimeout(finish, 12000);   // sécurité
}
// Nouvelle partie : tout est remis à zéro (sauf la langue) et on revient au choix du personnage
function newGame() { S = Object.assign(fresh(), {lang:S.lang}); save(); show('setup'); }
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(b.dataset.go); });
const coinsUI = () => document.querySelectorAll('.coinCount').forEach(e => e.textContent = S.coins);

const dressed = i => S.eq[CATS[i].k] != null;
const allDone = () => CATS.every((c, i) => S.done[i] && dressed(i));
// Progression linéaire : crush -> habillage -> crush -> habillage ... -> bal
function next() {
  for (let i = 0; i < 4; i++) {
    if (!S.done[i]) return {k:'c', i, l:t('play', i + 1), f:() => startLevel(i)};
    if (!dressed(i)) return {k:'d', i, l:t('pick', catName(CATS[i].k).toLowerCase()), f:() => { tab = i; show('wardrobe'); }};
  }
  return {k:'b', l:t('goBall'), f:() => goBall()};
}
function renderHome() {
  coinsUI();
  const n = next(), L = $('#levels'); L.innerHTML = '';
  const node = (ic, txt, st, now, fn, cls = '') => {
    const b = document.createElement('button'); b.className = 'lvl ' + cls + (now ? ' now' : '') + (st === 'done' ? ' fin' : '');
    b.disabled = st === 'lock'; b.innerHTML = `<span>${st === 'done' ? '✦' : ic}</span><em>${txt}</em>`;
    b.onclick = fn; L.appendChild(b);
  };
  CATS.forEach((c, i) => {
    node('◈', `Crush ${i + 1}`, S.done[i] ? 'done' : (i === 0 || dressed(i - 1)) ? 'open' : 'lock', n.k === 'c' && n.i === i, () => startLevel(i));
    node(catE(c), catName(c.k), dressed(i) ? 'done' : S.done[i] ? 'open' : 'lock', n.k === 'd' && n.i === i, () => { tab = i; show('wardrobe'); });
  });
  node('🎀', t('ball'), allDone() ? 'open' : 'lock', n.k === 'b', () => goBall(), 'ballnode');
  const b = $('#continue'); b.textContent = n.l; b.onclick = n.f;
}
function updWBtn() {
  const n = next(), b = $('#wBtn');
  b.textContent = n.l; b.disabled = n.k === 'd'; b.onclick = n.f;
}
$('#reset').onclick = () => { if (confirm(t('erase'))) newGame(); };
$('#replay').onclick = () => { if (confirm(t('confirmReplay'))) newGame(); };

/* ---------- Personnage (calques superposés) ---------- */
function renderChar(el) {
  const names = CATS.filter(c => S.eq[c.k] != null).map(c => itemName(c.k, S.eq[c.k]));
  const my = el._r = (el._r || 0) + 1, body = `body_${SKINS[S.skin]}`;
  el.classList.remove('hasBody');
  el.innerHTML = `<div class="ph">${S.gender === 'f' ? '👧' : '👦'}<small>${S.gender}/${body}.png · 600×900</small><small>${names.join(' · ')}</small></div>`;
  ['body', 'shoes', 'dress', 'hair', 'acc'].forEach((k, z) => {
    const f = k === 'body' ? body : S.eq[k] != null ? `${k}_${S.eq[k] + 1}` : null;
    if (!f) return;
    const i = new Image(); i.className = 'layer'; i.style.zIndex = z + 1;
    i.onload = () => { if (el._r !== my) return; el.appendChild(i); if (k === 'body') el.classList.add('hasBody'); };
    i.src = `assets/character/${S.gender}/${f}.png`;
  });
}
function renderSetup() {
  const G_ = $('#gOpts'), K = $('#kOpts'); G_.innerHTML = K.innerHTML = '';
  [['f', '👧 ' + t('fem')], ['m', '👦 ' + t('masc')]].forEach(([k, l]) => {
    const b = document.createElement('button'); b.className = 'chip' + (S.gender === k ? ' on' : ''); b.textContent = l;
    b.onclick = () => { S.gender = k; save(); renderSetup(); }; G_.appendChild(b);
  });
  SKIN_COL.forEach((col, i) => {
    const b = document.createElement('button'); b.className = 'dot' + (S.skin === i ? ' on' : ''); b.style.background = col;
    b.setAttribute('aria-label', SKINS[i]); b.onclick = () => { S.skin = i; save(); renderSetup(); }; K.appendChild(b);
  });
  renderChar($('#sPreview'));
}

/* ---------- Garde-robe ---------- */
function renderWardrobe() {
  coinsUI(); renderChar($('#wPreview')); updWBtn();
  const TB = $('#tabs'); TB.innerHTML = '';
  CATS.forEach((c, i) => {
    const b = document.createElement('button'); b.textContent = catE(c) + ' ' + catName(c.k);
    b.className = i === tab ? 'on' : ''; b.disabled = !S.done[i];
    b.onclick = () => { tab = i; renderWardrobe(); }; TB.appendChild(b);
  });
  const c = CATS[tab], W = $('#items'); W.innerHTML = '';
  if (!S.done[tab]) { W.textContent = t('locked', tab + 1); return; }
  [0, 1, 2].forEach(j => {
    const key = c.k + '_' + (j + 1), own = S.own[key], on = S.eq[c.k] === j;
    const d = document.createElement('button'); d.className = 'item' + (on ? ' on' : '');
    d.innerHTML = `<div class="ic"><i>${catE(c)}</i></div><span>${itemName(c.k, j)}</span><b>${on ? t('worn') : own ? t('wear') : '🪙 ' + PRICES[j]}</b>`;
    img($('.ic', d), `assets/icons/${S.gender}/${key}.png`, `assets/icons/${key}.png`);
    d.onclick = () => {
      if (on) return;
      else if (own) S.eq[c.k] = j;
      else if (S.coins >= PRICES[j]) { S.coins -= PRICES[j]; S.own[key] = true; S.eq[c.k] = j; toast(t('bought')); }
      else return toast(t('poor'));
      save(); renderWardrobe();
    };
    W.appendChild(d);
  });
}

/* ---------- Jeu ---------- */
let G = null, cur = 0;
const pos = (r, c) => `translate(${c * 100}%,${r * 100}%)`;
const place = p => p.el.style.transform = pos(p.r, p.c);
const grid = () => { const g = Array.from({length: N}, () => Array(N).fill(null)); G.pieces.forEach(p => g[p.r][p.c] = p); return g; };
const at = (r, c) => G.pieces.find(p => p.r === r && p.c === c);

// p.s vaut true quand la pièce porte une bombe
function setS(p, s) {
  p.s = s ? 'bomb' : null; p.el.querySelectorAll('.sp').forEach(e => e.remove());
  if (!s) return;
  const e = document.createElement('u'); e.className = 'sp bomb'; e.innerHTML = `<i>${BOMB.e}</i>`;
  img(e, `assets/bonus/${BOMB.n}.png`); p.el.appendChild(e);
}
function paint(p) {
  const e = p.el; e.className = 'piece t' + p.t; e.innerHTML = `<i>${TYPES[p.t].e}</i>`;
  img(e, `assets/pieces/${TYPES[p.t].n}.png`); setS(p, p.s);
}
function mk(r, c, t, from = r) {
  const p = {id: 0, t, s: null, r, c, el: document.createElement('div')};
  paint(p); p.el.style.transform = pos(from, c); $('#board').appendChild(p.el);
  p.el.offsetWidth; place(p); G.pieces.push(p); return p;
}

function startLevel(i) {
  cur = i; const L = LEVELS[i];
  G = {moves: L.moves, prog: L.goals.map(() => 0), pieces: [], busy: false, over: false, sel: null};
  show('game'); $('#board').innerHTML = '';
  $('#lvlName').textContent = t('lvl', i + 1, catName(CATS[i].k).toLowerCase());
  const M = [];
  for (let r = 0; r < N; r++) { M[r] = []; for (let c = 0; c < N; c++) {
    let k; do { k = rnd(); } while ((c > 1 && M[r][c-1] === k && M[r][c-2] === k) || (r > 1 && M[r-1][c] === k && M[r-2][c] === k));
    M[r][c] = k; mk(r, c, k);
  } }
  if (!hasMove()) shuffle(true);
  buildGoals(); updHud();
}
// Objectifs : même visuel que la pièce du plateau (même couleur, même PNG)
function buildGoals() {
  const box = $('#goals'); box.innerHTML = '';
  LEVELS[cur].goals.forEach(g => {
    const d = document.createElement('span'); d.className = 'goal';
    d.innerHTML = `<span class="gico t${g.t}"><i>${TYPES[g.t].e}</i></span><b>${g.n}</b>`;
    img($('.gico', d), `assets/pieces/${TYPES[g.t].n}.png`);
    box.appendChild(d);
  });
}
function updHud() {
  $('#moves').textContent = G.moves;
  document.querySelectorAll('#goals .goal').forEach((d, i) => {
    const left = Math.max(0, LEVELS[cur].goals[i].n - G.prog[i]);
    $('b', d).textContent = left || '✓'; d.classList.toggle('done', !left);
  });
}
$('#gBack').onclick = () => { if (!G || !G.busy || G.over) { if (G) G.over = true; show('home'); } };

/* Détection des alignements + création de la bombe
   (4 alignés, 5 alignés ou forme en L / T : tous donnent la même bombe) */
function findRuns(g = grid()) {
  const runs = [];
  for (let a = 0; a < N; a++) for (const d of ['h', 'v']) {
    const get = k => d === 'h' ? g[a][k] : g[k][a]; let b = 0;
    while (b < N) {
      let e = b; while (e + 1 < N && get(e + 1).t === get(b).t) e++;
      if (e - b >= 2) { const cells = []; for (let k = b; k <= e; k++) cells.push(get(k)); runs.push({cells, d}); }
      b = e + 1;
    }
  }
  const cells = new Set(), bon = new Set(), cnt = new Map();
  runs.forEach(r => {
    r.cells.forEach(p => { cells.add(p); cnt.set(p, (cnt.get(p) || 0) + 1); });
    if (r.cells.length === 4) bon.add(r.cells[1]);
    if (r.cells.length >= 5) bon.add(r.cells[2]);
  });
  cnt.forEach((n, p) => { if (n > 1) bon.add(p); });
  return {cells, bon};
}
function hasMove() {
  const g = grid();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue;
    const a = g[r][c], b = g[r2][c2]; if (a.s || b.s) return true;
    g[r][c] = b; g[r2][c2] = a; const ok = findRuns(g).cells.size > 0; g[r][c] = a; g[r2][c2] = b;
    if (ok) return true;
  }
  return false;
}
async function shuffle(silent) {
  if (!silent) toast(t('shuffle'));
  do { G.pieces.forEach(p => p.t = rnd()); } while (findRuns().cells.size || !hasMove());
  G.pieces.forEach(paint); if (!silent) await sleep(400);
}

/* Effet de la bombe : explose la zone 3×3 autour d'elle (réactions en chaîne entre bombes) */
function expand(set) {
  const q = [...set], g = grid();
  while (q.length) {
    const p = q.pop(); if (!p.s) continue;
    for (let r = p.r - 1; r <= p.r + 1; r++) for (let c = p.c - 1; c <= p.c + 1; c++) {
      const x = g[r] && g[r][c]; if (x && !set.has(x)) { set.add(x); q.push(x); }
    }
  }
}
// Petite déflagration : flash, onde dorée, étincelles et léger tremblement du plateau
function blast(p) {
  const B = $('#board'), b = document.createElement('div'); b.className = 'blast';
  b.style.left = ((p.c - 1) / N * 100) + '%'; b.style.top = ((p.r - 1) / N * 100) + '%';
  b.innerHTML = '<s class="fl"></s><s class="rg"></s>' + Array.from({length: 10}, (_, k) => `<s class="spk" style="--a:${k * 36 + 12}deg"></s>`).join('');
  B.appendChild(b); setTimeout(() => b.remove(), 750);
  B.classList.remove('shake'); void B.offsetWidth; B.classList.add('shake');
}
function gravity() {
  for (let c = 0; c < N; c++) {
    const col = G.pieces.filter(p => p.c === c).sort((a, b) => b.r - a.r); let r = N - 1;
    col.forEach(p => { p.r = r--; place(p); });
    for (let rr = r; rr >= 0; rr--) mk(rr, c, rnd(), rr - (r + 1));
  }
}
async function cycle(forced) {
  while (true) {
    const m = findRuns(), clear = new Set(m.cells);
    if (forced) { forced.forEach(p => clear.add(p)); forced = null; }
    if (!clear.size) break;
    expand(clear);
    m.bon.forEach(p => { if (!p.s) { clear.delete(p); setS(p, true); } });   // la pièce devient une bombe au lieu de disparaître
    const booms = [...clear].filter(p => p.s);
    booms.forEach(blast);
    clear.forEach(p => LEVELS[cur].goals.forEach((g, i) => { if (g.t === p.t) G.prog[i]++; }));
    G.pieces = G.pieces.filter(p => !clear.has(p));
    clear.forEach(p => { p.el.classList.add('pop'); setTimeout(() => p.el.remove(), 280); });
    updHud(); await sleep(booms.length ? 460 : 280); gravity(); await sleep(340);
  }
}
function doSwap(a, b) { [a.r, b.r] = [b.r, a.r]; [a.c, b.c] = [b.c, a.c]; place(a); place(b); }

async function swap(a, b) {
  if (G.busy || G.over) return; G.busy = true;
  doSwap(a, b); await sleep(240);
  let forced = null;
  if (a.s || b.s) forced = new Set([a, b].filter(p => p.s));   // une bombe échangée explose toute seule
  else if (!findRuns().cells.size) { doSwap(a, b); await sleep(240); G.busy = false; return; }
  G.moves--; updHud(); await cycle(forced);
  if (G.over) return;
  if (G.prog.every((n, i) => n >= LEVELS[cur].goals[i].n)) return win();
  if (G.moves <= 0) return lose();
  if (!hasMove()) await shuffle();
  G.busy = false;
}

/* Contrôles tactiles : glisser, ou toucher deux pièces voisines */
const clearSel = () => { if (G && G.sel) G.sel.el.classList.remove('sel'); if (G) G.sel = null; };
function tap(p) {
  if (!G.sel) { G.sel = p; p.el.classList.add('sel'); return; }
  const s = G.sel; clearSel();
  if (s === p) return;
  if (Math.abs(s.r - p.r) + Math.abs(s.c - p.c) === 1) swap(s, p); else { G.sel = p; p.el.classList.add('sel'); }
}
(function bindBoard() {
  const B = $('#board'); let st = null;
  B.onpointerdown = e => {
    const el = e.target.closest('.piece'); if (!el || !G || G.busy || G.over) return;
    st = {p: G.pieces.find(p => p.el === el), x: e.clientX, y: e.clientY, moved: false};
  };
  B.onpointermove = e => {
    if (!st || st.moved) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.hypot(dx, dy) < 18) return;
    st.moved = true; clearSel();
    const q = Math.abs(dx) > Math.abs(dy) ? at(st.p.r, st.p.c + Math.sign(dx)) : at(st.p.r + Math.sign(dy), st.p.c);
    if (q) swap(st.p, q);
  };
  B.onpointerup = () => { if (st && !st.moved && st.p) tap(st.p); st = null; };
  B.onpointercancel = () => { st = null; };
})();

/* Fin de niveau */
function win() {
  G.over = true;
  const first = !S.done[cur], need = Math.max(...PRICES);
  let gain = (first ? 100 : 40) + G.moves * 5;
  if (first && S.coins + gain < need) gain = need - S.coins;   // garantie : on peut toujours acheter un habit après le niveau
  S.coins += gain; S.done[cur] = true; save();
  modal(`<h2>${t('win')}</h2><p>+${gain} 🪙</p>${first ? `<p>${t('unlocked', catName(CATS[cur].k))}</p>` : ''}`, [
    [t('wardrobe'), () => { tab = cur; show('wardrobe'); }],
    [t('menu'), () => show('home')]
  ]);
}
function lose() {
  G.over = true;
  modal(`<h2>${t('noMoves')}</h2><p>${t('again')}</p>`, [[t('retry'), () => startLevel(cur)], [t('menu'), () => show('home')]]);
}

function applyLang() {
  const en = S.lang === 'en'; document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('.lang').forEach(b => b.innerHTML = `<span class="${en ? '' : 'on'}">FR</span> / <span class="${en ? 'on' : ''}">EN</span>`);
}
document.querySelectorAll('.lang').forEach(b => b.onclick = () => { S.lang = S.lang === 'fr' ? 'en' : 'fr'; save(); applyLang(); show(curScreen); });
$('#sDone').onclick = () => { S.ready = true; save(); startLevel(0); };   // le personnage est figé, on lance le niveau 1
applyLang(); show(S.ready ? 'home' : 'setup');
