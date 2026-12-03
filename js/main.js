(async () => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/* ======================================================================
   EDITED TEXT
   Anything changed in Edit mode is saved to content.json and overrides the
   defaults below. An empty content.json ({}) means "use the defaults".
   ====================================================================== */
let C = {};
try { const r = await fetch('content.json', { cache: 'no-store' }); if (r.ok) C = await r.json(); } catch (e) { /* opened as a file: use defaults */ }
C.nodes = C.nodes || {}; C.links = C.links || {}; C.widgets = C.widgets || {};

/* ======================================================================
   DEFAULT CONTENT
   ====================================================================== */
let TH_TITLE = 'Once Upon a Troubled Time';
let TH_RQ = 'To what extent did the political instability, cultural shifts, and economic conditions of 1800s Germany influence the themes in the Brothers Grimm\'s fairy tales?';
let THESIS = 'The Grimms\' fairy tales reflect the <span class="cl auth">political uncertainty</span>, <span class="cl obey">conservative gender expectations</span>, and <span class="cl labor">economic insecurity</span> of nineteenth-century Germany through their portrayals of <span class="cl auth">authority</span>, <span class="cl obey">obedience</span>, and <span class="cl labor">the treatment of people whose labor is no longer valued</span>.';
if (C.thesis) { TH_TITLE = C.thesis.title || TH_TITLE; TH_RQ = C.thesis.rq || TH_RQ; THESIS = C.thesis.html || THESIS; }

const sec = (label, html) => `<div class="sec"><span class="label">${label}</span><p>${html}</p></div>`;
const facts = rows => `<div class="facts">${rows.map(([y, t]) => `<div><b>${y}</b><span>${t}</span></div>`).join('')}</div>`;
const conn = (title, html) => `<div class="conn"><span class="label">New connection</span><b>${title}</b><span>${html}</span></div>`;
const cite = s => `<p class="cite">Sources · ${s}</p>`;

const W = 2400, H = 1800;
const state = {};
const NODES = {
  thesis: { x: 1200, y: 860, c: 'ink', cls: 'thesis' },

  auth: {
    x: 640, y: 560, c: 'auth', cls: 'arg', parent: 'thesis',
    short: 'Argument I', kicker: 'Argument I · Political uncertainty', title: 'Authority',
    more: () => sec('The idea', 'When the Grimms collected their tales, there was no Germany. Napoleon tore up the map, and crowns changed hands overnight. The tales show authority as greedy, unstable, and unfair to the people who serve it.')
      + facts([['1806', 'The Holy Roman Empire ends.'], ['1807', 'Kassel, the Grimms\' home, becomes capital of Napoleon\'s Kingdom of Westphalia. Jacob works as librarian to Napoleon\'s brother.'], ['1815', 'The Congress of Vienna leaves 39 separate German states.']])
      + '<p>For the Grimms, collecting German stories was a way to imagine one nation while its lands were divided.</p>'
      + cite('Norberg 2022')
  },

  fisherman: {
    x: 260, y: 250, c: 'auth', parent: 'auth',
    short: '1812', kicker: 'Authority · Story · 1812', title: 'The Fisherman and His Wife',
    more: () => sec('The story', 'A poor fisherman catches a talking flounder and lets it go. His wife sends him back again and again. Each wish is bigger, and each time the sea is darker.')
      + '<div class="sec"><span class="label">Wish by wish, next to Napoleon</span><div class="wishes" id="wishes"></div><div class="wish-out" id="wishOut" aria-live="polite"></div><div><button class="btn light" type="button" id="wishBtn"></button></div></div>'
      + sec('The argument', 'The wife\'s climb from a pot to the power of God mirrors Napoleon\'s rise, and her fall mirrors his. Greed for power ends with losing everything. The flounder works like his army: power he could call on, until one wish too many.')
      + sec('The context', 'The painter Philipp Otto Runge wrote the tale down around 1806. The Grimms printed it in 1812, the year Napoleon marched into Russia.')
      + cite('Norberg 2022 · Tratnik 2024'),
    init: () => initWishes()
  },

  soldiers: {
    x: 1200, y: 230, c: 'auth', cls: 'dual', parent: 'auth',
    short: '1819', kicker: 'Authority · Story · added 1819', title: 'Six Soldiers of Fortune',
    more: () => sec('The story', 'A soldier serves his king faithfully through a war, then is dismissed with three Heller. With five companions with strange gifts, he survives the king\'s tricks (a deadly race, an iron room heated from below, cavalry sent after them) and carries off the kingdom\'s gold.')
      + sec('The argument', 'Authority here is petty and dangerous. The king underpays the man who fought for him, then tries to kill the people who beat him fairly. The six win, but the king keeps his crown. The power shifts; the system stays.')
      + sec('The context', 'Added in 1819, four years after the Congress of Vienna put the old princes back on their thrones, and the same year the Carlsbad Decrees brought censorship.')
      + '<div data-dyn="soldiers-tail"></div>'
      + cite('Norberg 2022 · Kapitiarachchige 2026')
  },

  obey: {
    x: 1200, y: 1330, c: 'obey', cls: 'arg', parent: 'thesis',
    short: 'Argument II', kicker: 'Argument II · Conservative gender expectations', title: 'Obedience',
    more: () => sec('The idea', 'After 1815, middle-class German culture turned inward, toward home and family. As the Grimms aimed their book at those families, their heroines became more obedient and more domestic.')
      + facts([['1812', 'First edition.'], ['1819', 'Second edition, heavily revised by Wilhelm.'], ['1825', 'The Small Edition: 50 tales for children and families.']])
      + cite('Banks 2020 · Panttaja 1988')
  },

  snowwhite: {
    x: 720, y: 1530, c: 'obey', parent: 'obey',
    short: '1812 → 1819', kicker: 'Obedience · Story · 1812 → 1819', title: 'Snow White',
    more: () => sec('The story', 'Fleeing a queen who wants her dead, Snow White finds the dwarves\' cottage. She can stay if she will keep house, cook, make the beds, wash, sew, knit, and keep everything neat and clean. She agrees at once.')
      + '<div class="sec"><span class="label">Who wants her dead?</span><div class="seg" id="swSeg" role="group" aria-label="Edition"><button type="button" data-ed="1812" aria-pressed="true">1812</button><button type="button" data-ed="1819" aria-pressed="false">1819</button></div><p id="swText" aria-live="polite"></p></div>'
      + sec('The argument', 'Her obedience, beauty, and willingness to do housework are what keep her safe. The tale reinforces traditional gender roles as German society moved back toward conservative values.')
      + conn('↔ The Fisherman and His Wife', 'Women and power. The wife who reaches for power loses everything; the girl who obeys is rewarded.')
      + cite('Banks 2020 · Panttaja 1988'),
    init: () => initSnowWhite()
  },

  rapunzel: {
    x: 1680, y: 1530, c: 'obey', parent: 'obey',
    short: '1812 → 1857', kicker: 'Obedience · Story · 1812 → 1857', title: 'Rapunzel',
    more: () => sec('The story', 'A sorceress locks Rapunzel in a tower and climbs up by her hair. A prince visits her in secret, until Rapunzel gives herself away. How she gives herself away depends on the edition.')
      + '<div class="sec"><span class="label">Choose an edition</span><div class="seg" id="rapSeg" role="group" aria-label="Edition"><button type="button" data-i="0" aria-pressed="true">1812</button><button type="button" data-i="1" aria-pressed="false">1819</button><button type="button" data-i="2" aria-pressed="false">1857</button></div><p class="said" id="rapLine" aria-live="polite"></p><p id="rapNote"></p></div>'
      + sec('The argument', 'The edits show the Grimms updating a story to fit stricter values. Like Snow White, Rapunzel is controlled by a more powerful figure and rewarded in the end with marriage.')
      + conn('↔ Snow White', 'Rewritten in 1819. Both tales were changed between the first two editions, and both changes protect conservative family values.')
      + cite('Panttaja 1988 · Banks 2020'),
    init: () => initRapunzel()
  },

  labor: {
    x: 1760, y: 560, c: 'labor', cls: 'arg', parent: 'thesis',
    short: 'Argument III', kicker: 'Argument III · Economic insecurity', title: 'Labor',
    more: () => sec('The idea', 'After the wars came hunger. People were valued for the work they could do, and thrown away when they could no longer do it.')
      + facts([['1815', 'Veterans come home to little work and little pay.'], ['1816–17', 'The "year without a summer." Harvests fail.'], ['1830s–40s', 'Pauperism: working poor who cannot earn a living.'], ['1846–47', 'The hunger years before the revolution of 1848.']])
      + conn('↔ Six Soldiers of Fortune', 'This story belongs here too. The soldier is not only cheated by a king; he is a worker thrown away after his service. It links Authority and Labor.')
      + cite('Kapitiarachchige 2026')
  },

  bremen: {
    x: 2140, y: 250, c: 'labor', parent: 'labor',
    short: '1819', kicker: 'Labor · Story · added 1819', title: 'The Bremen Town Musicians',
    more: () => sec('The story', 'A donkey, a dog, a cat, and a rooster have worked all their lives. Now they are old, and their owners plan to starve, kill, drown, and cook them. "You can find something better than death anywhere," says the donkey, and they set off together.')
      + '<div class="sec"><span class="label">The ledger</span><table class="ledger"><thead><tr><th></th><th>Gave</th><th>Got</th></tr></thead><tbody><tr><td>Soldier</td><td>A war\'s service</td><td>Three Heller</td></tr><tr><td>Donkey</td><td>Years at the mill</td><td>No more feed</td></tr><tr><td>Dog</td><td>Years of hunting</td><td>To be killed</td></tr><tr><td>Cat</td><td>Years of mousing</td><td>To be drowned</td></tr><tr><td>Rooster</td><td>Every morning\'s call</td><td>Sunday soup</td></tr></tbody></table></div>'
      + sec('The argument', 'The animals are thrown away once they can no longer work, like a society that values people only while they are useful. They escape into a robbers\' house, but nothing about the farms they left has changed.')
      + conn('↔ Six Soldiers of Fortune', 'Thrown away after service. Both tales were added in 1819, right after the wars and the famine, and both begin with years of work and a worthless reward.')
      + conn('↔ Snow White', 'Work for a place to live. Snow White may stay only if she keeps house; the animals are thrown out once they can\'t work.')
      + cite('Kapitiarachchige 2026')
  }
};
// apply saved edits to the bubbles and panels
Object.entries(C.nodes).forEach(([id, o]) => {
  const n = NODES[id]; if (!n || id === 'thesis') return;
  ['short', 'title', 'kicker', 'body'].forEach(k => { if (typeof o[k] === 'string') n[k] = o[k]; });
});

const ORDER = ['thesis', 'auth', 'fisherman', 'soldiers', 'obey', 'snowwhite', 'rapunzel', 'labor', 'bremen'];

const EDGES = [
  { a: 'thesis', b: 'auth', c: 'auth', k: .06 },
  { a: 'auth', b: 'fisherman', c: 'auth', k: -.08 },
  { a: 'auth', b: 'soldiers', c: 'auth', k: .08 },
  { a: 'thesis', b: 'obey', c: 'obey', k: 0 },
  { a: 'obey', b: 'snowwhite', c: 'obey', k: .1 },
  { a: 'obey', b: 'rapunzel', c: 'obey', k: -.1 },
  { a: 'thesis', b: 'labor', c: 'labor', k: -.06 },
  { a: 'labor', b: 'bremen', c: 'labor', k: .08 },
  { a: 'labor', b: 'soldiers', c: 'labor', k: -.08 },
  { a: 'fisherman', b: 'snowwhite', cross: true, k: .22, label: 'Women and power', text: 'The fisherman\'s wife reaches for power and loses everything. Snow White obeys and keeps house, and is rewarded. Together they show which women the tales punish and which they reward.' },
  { a: 'snowwhite', b: 'rapunzel', cross: true, k: .2, label: 'Rewritten in 1819', text: 'Both tales were edited between the 1812 and 1819 editions: Snow White\'s mother became a stepmother, and Rapunzel\'s pregnancy was written out.' },
  { a: 'soldiers', b: 'bremen', cross: true, k: -.25, label: 'Thrown away after service', text: 'Both tales joined the collection in 1819. Both begin with years of service and a worthless reward: three Heller, or no more feed.' },
  { a: 'snowwhite', b: 'bremen', cross: true, k: .28, label: 'Work for a place to live', text: 'Snow White may stay only if she keeps house. The animals are thrown out once they can\'t work. In both, a place to live depends on being useful.' }
];
EDGES.forEach(e => {
  e.key = `${e.a}-${e.b}`;
  const o = C.links[e.key];
  if (e.cross && o) { if (typeof o.label === 'string') e.label = o.label; if (typeof o.text === 'string') e.text = o.text; }
});

const REGIONS = [
  { part: 'auth', text: 'Authority', x: 470, y: 790 },
  { part: 'labor', text: 'Labor', x: 1960, y: 790 },
  { part: 'obey', text: 'Obedience', x: 1200, y: 1680 }
];

// The finale's thesis is filled in from the thesis circle, so it never drifts.
const FINALE_DEFAULT = `<span class="kicker">The whole map</span>
  <h2>Everything is connected</h2>
  <p class="thesis" data-thesis=""></p>
  <p>The three arguments are not separate. <i>Six Soldiers of Fortune</i> belongs to two of them, and the dashed lines link stories across all three: women and power, the 1819 rewrites, work thrown away after service, and work in exchange for a place to live.</p>
  <details class="extent"><summary>To what extent?</summary>
    <p>The clearest deliberate changes are about gender: Rapunzel's pregnancy and Snow White's mother were rewritten between 1812 and 1819. The political and economic themes were mostly inherited. The Grimms did not invent the greedy wife or the abandoned donkey. What they did control was which tales to print and when, and adding a cheated soldier and four discarded animals in 1819, right after the wars and the famine, was itself a choice.</p>
  </details>
  <p class="hint">Tap any circle or dashed link to revisit it.</p>`;
const finaleHTML = () => typeof C.finale === 'string' ? C.finale : FINALE_DEFAULT;

let WISHES = [
  ['Pot', 'They live in a filthy hovel the tale calls a chamber pot.', '1796', 'A young general wins victories in Italy.'],
  ['Cottage', '"Ask for a little cottage." The sea turns green and yellow.', '1799', 'He seizes power as First Consul.'],
  ['Castle', '"Ask for a stone castle." The sea is purple and grey.', '1802', 'Consul for life.'],
  ['King', '"I want to be king." The sea is dark and smells foul.', '1804', 'He crowns himself Emperor of the French.'],
  ['Emperor', '"I want to be emperor." The sea is black and foaming.', '1806', 'He ends the Holy Roman Empire.'],
  ['Pope', '"I want to be pope." Ships fire distress guns.', '1809', 'He annexes the Papal States and arrests the pope.'],
  ['God', '"I want to be like God." Waves as high as church towers.', '1812', 'He marches half a million soldiers into Russia.'],
  ['Pot', '"She is sitting in her pot again." And there they sit.', '1815', 'Waterloo, then exile on St Helena.']
];
let SW = {
  1812: 'In 1812 it is Snow White\'s own mother, who orders her killed and plans to eat her lungs and liver.',
  1819: 'From 1819 on it is a stepmother. The plot is the same; only the image of the loving mother is protected.'
};
let RAP = [
  ['"Tell me, Mother Gothel, my clothes are getting so tight. They don\'t fit me anymore."', '1812: she is pregnant, and later gives birth to twins.'],
  ['"Tell me, Mother Gothel, how is it that you are so much heavier to pull up than the young prince?"', '1819: the pregnancy is gone from this moment. She gives herself away with a naive remark instead.'],
  ['"…heavier to pull up than the young prince? He is up here with me in a moment."', '1857: the 1819 version holds through the final edition, now a book for families and children.']
];
if (Array.isArray(C.widgets.wish) && C.widgets.wish.length === WISHES.length) WISHES = C.widgets.wish;
if (C.widgets.sw && typeof C.widgets.sw === 'object') SW = Object.assign(SW, C.widgets.sw);
if (Array.isArray(C.widgets.rap) && C.widgets.rap.length === RAP.length) RAP = C.widgets.rap;

/* ======================================================================
   BUILD THE MAP
   ====================================================================== */
const world = $('#world'), svg = $('#edges'), nodesEl = $('#nodes'), labelsEl = $('#labels');
const panel = $('#panel'), panelBody = $('#panelBody');
let focusId = null, finished = false, editing = false;
let moved = false;

function nextLabel(id) {
  const i = ORDER.indexOf(id);
  if (id === 'thesis') return 'Start with Authority →';
  if (i === ORDER.length - 1) return 'See how it all connects →';
  const n = NODES[ORDER[i + 1]];
  return n.cls === 'arg' ? `Next argument: ${n.title} →` : `Next: ${n.title} →`;
}

Object.entries(NODES).forEach(([id, n]) => {
  const el = document.createElement('div');
  el.className = `node ${n.cls || ''} ${n.c}`;
  el.id = 'n-' + id;
  el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
  if (id === 'thesis') {
    el.innerHTML = `<div class="dot" data-open="thesis">
      <div class="mini"><span class="k">The thesis</span><span class="t" id="thMini">${esc(TH_TITLE)}</span></div>
      <div class="full">
        <span class="kicker">German 280 · Final project</span>
        <h1 id="thTitle">${esc(TH_TITLE)}</h1>
        <p class="rq" id="thRq">${esc(TH_RQ)}</p>
        <p class="thesis" id="thText">${THESIS}</p>
        <button class="btn" type="button" data-next="thesis">${nextLabel('thesis')}</button>
      </div>
    </div>`;
  } else {
    el.innerHTML = `<span class="q" aria-hidden="true">?</span>
      <button class="dot" type="button" data-open="${id}" aria-label="${esc(n.title)}"><span class="k">${esc(n.short)}</span><span class="t">${esc(n.title)}</span></button>`;
  }
  nodesEl.appendChild(el);
  n.el = el;
  state[id] = 'locked';
  el.dataset.state = 'locked';
});

function curve(a, b, k) {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const cx = (a.x + b.x) / 2 - dy / len * k * len, cy = (a.y + b.y) / 2 + dx / len * k * len;
  return { d: `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`, mx: .25 * a.x + .5 * cx + .25 * b.x, my: .25 * a.y + .5 * cy + .25 * b.y };
}
const NS = 'http://www.w3.org/2000/svg';
EDGES.forEach(e => {
  const g = curve(NODES[e.a], NODES[e.b], e.k);
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', g.d);
  p.setAttribute('class', `edge ${e.cross ? 'cross' : e.c}`);
  if (!e.cross) p.setAttribute('pathLength', '1');
  svg.appendChild(p);
  e.path = p;
  if (e.cross) {
    const l = document.createElement('div');
    l.className = 'link-label';
    l.style.left = g.mx + 'px'; l.style.top = g.my + 'px';
    l.innerHTML = `<button type="button" aria-expanded="false">${esc(e.label)}</button>
      <div class="pop"><input class="edit-in" type="text" aria-label="Link name" value="${esc(e.label)}"><p>${e.text}</p></div>`;
    labelsEl.appendChild(l);
    e.labelEl = l;
    $('button', l).addEventListener('click', ev => {
      ev.stopPropagation();
      if (moved) return;
      const open = !l.classList.contains('open');
      closeLabels();
      l.classList.toggle('open', open);
      $('button', l).setAttribute('aria-expanded', String(open));
    });
    // editing a link
    $('.edit-in', l).addEventListener('input', ev => {
      e.label = ev.target.value; $('button', l).textContent = e.label;
      C.links[e.key] = { label: e.label, text: e.text }; queueSave();
    });
    $('p', l).addEventListener('input', ev => {
      e.text = ev.target.innerHTML;
      C.links[e.key] = { label: e.label, text: e.text }; queueSave();
    });
  }
});
const teaserPath = document.createElementNS(NS, 'path');
teaserPath.setAttribute('class', 'edge teaser');
svg.appendChild(teaserPath);

REGIONS.forEach(r => {
  $('#regions').insertAdjacentHTML('beforeend', `<span class="${r.part}" data-part="${r.part}" style="left:${r.x}px;top:${r.y}px">${r.text}</span>`);
});

/* ======================================================================
   CAMERA (bounded to the map)
   ====================================================================== */
const cam = { x: 0, y: 0, s: 1 };
let anim = null;
const NO = { b: 0, r: 0 };
const hud = () => $('.hud').offsetHeight + (editing ? $('#editBar').offsetHeight : 0);

function view(inset = NO) {
  const top = hud();
  return { x0: 0, y0: top, w: innerWidth - inset.r, h: innerHeight - top - inset.b };
}
const minScale = (inset = NO) => { const v = view(inset); return Math.min(1, (v.w - 16) / W, (v.h - 16) / H); };

function clamp(c, inset = NO) {
  const v = view(inset);
  c.s = Math.max(minScale(inset), Math.min(1.6, c.s));
  const mw = W * c.s, mh = H * c.s;
  c.x = mw <= v.w ? v.x0 + (v.w - mw) / 2 : Math.min(v.x0, Math.max(v.x0 + v.w - mw, c.x));
  c.y = mh <= v.h ? v.y0 + (v.h - mh) / 2 : Math.min(v.y0, Math.max(v.y0 + v.h - mh, c.y));
  return c;
}
function apply() {
  world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`;
  world.style.setProperty('--ns', Math.min(2, Math.max(1, .75 / cam.s)).toFixed(3));
}
function camAt(px, py, s, inset = NO) {
  const v = view(inset);
  return { x: v.x0 + v.w / 2 - px * s, y: v.y0 + v.h / 2 - py * s, s };
}
function centerOf(c, inset = NO) {
  const v = view(inset);
  return { x: (v.x0 + v.w / 2 - c.x) / c.s, y: (v.y0 + v.h / 2 - c.y) / c.s };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function fly(px, py, s, inset = NO) {
  return new Promise(resolve => {
    cancelAnimationFrame(anim);
    const target = clamp(camAt(px, py, s, inset), inset);
    const to = centerOf(target, inset), s1 = target.s;
    const from = centerOf(cam, inset), s0 = cam.s;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (reduced || (dist < 2 && Math.abs(s1 - s0) < .01)) { Object.assign(cam, target); apply(); return resolve(); }
    const dip = Math.min(.4, dist / 2800);
    const D = Math.max(650, Math.min(1500, 500 + dist * .9));
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / D), e = ease(t);
      const s = (s0 + (s1 - s0) * e) * (1 - dip * Math.sin(Math.PI * t));
      Object.assign(cam, clamp(camAt(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e, s, inset), inset));
      apply();
      if (t < 1) anim = requestAnimationFrame(step); else { Object.assign(cam, target); apply(); resolve(); }
    };
    anim = requestAnimationFrame(step);
  });
}

function fitTo(ids, inset = NO, pad = 230) {
  const pts = ids.map(id => NODES[id]);
  const minX = Math.min(...pts.map(p => p.x)) - pad, maxX = Math.max(...pts.map(p => p.x)) + pad;
  const minY = Math.min(...pts.map(p => p.y)) - pad, maxY = Math.max(...pts.map(p => p.y)) + pad;
  const v = view(inset);
  const s = Math.min(1, (v.w - 24) / (maxX - minX), (v.h - 24) / (maxY - minY));
  return fly((minX + maxX) / 2, (minY + maxY) / 2, s, inset);
}

/* ======================================================================
   PANEL
   ====================================================================== */
const wide = () => innerWidth >= 900;
function panelInset() {
  if (panel.hidden) return NO;
  return wide() ? { b: 0, r: panel.offsetWidth + 32 } : { b: panel.offsetHeight + 20, r: 0 };
}
function openPanel(html, color, viewName) {
  panel.className = `panel ${color}`;
  panel.dataset.view = viewName;
  panelBody.innerHTML = html;
  panel.hidden = false;
  panelBody.scrollTop = 0;
}
function closePanel() { panel.hidden = true; panel.dataset.view = ''; }

$('#panelClose').addEventListener('click', () => {
  closePanel(); setFocus(null);
  Object.assign(cam, clamp({ ...cam })); apply();
});

function fillDynamic() {
  const tail = $('[data-dyn="soldiers-tail"]', panelBody);
  if (tail) tail.innerHTML = state.labor === 'open'
    ? conn('↔ Labor', 'This story belongs to two arguments: a king who abuses power, and a worker thrown away after his service.')
    : '<p class="hint">This story isn\'t finished with you yet. Keep exploring.</p>';
  const th = $('[data-thesis]', panelBody);
  if (th) th.innerHTML = THESIS;
}

function renderNodePanel(id) {
  const n = NODES[id];
  const fields = editing
    ? `<div class="edit-fields"><label>Small text on the bubble<input type="text" data-f="short" value="${esc(n.short)}"></label><p class="hint">Click any text below to change it. The bubble's big text is the title.</p></div>`
    : '';
  openPanel(`${fields}<span class="kicker" data-f="kicker">${n.kicker}</span><h2 data-f="title">${esc(n.title)}</h2>
    <div class="body">${typeof n.body === 'string' ? n.body : n.more()}</div>
    <div class="next"><button class="btn" type="button" data-next="${id}">${nextLabel(id)}</button></div>`, n.c, id);
  fillDynamic();
  if (n.init) n.init();
  if (editing) makeEditable(panelBody);
}

function renderFinale() {
  openPanel(finaleHTML(), 'ink', 'finale');
  fillDynamic();
  if (editing) makeEditable(panelBody);
}

/* ======================================================================
   STATE
   ====================================================================== */
const visible = () => ORDER.filter(id => state[id] !== 'locked');

function setState(id, s) { state[id] = s; NODES[id].el.dataset.state = s; }

function refresh(flashNew) {
  EDGES.forEach(e => {
    const on = state[e.a] === 'open' && state[e.b] === 'open';
    const was = e.path.classList.contains('on');
    e.path.classList.toggle('on', on);
    if (e.labelEl) e.labelEl.classList.toggle('on', on);
    if (on && !was && flashNew && e.cross) { e.path.classList.remove('flash'); void e.path.getBBox(); e.path.classList.add('flash'); }
  });
  NODES.soldiers.el.classList.toggle('both', state.labor === 'open');
  $$('#regions span').forEach(r => r.classList.toggle('on', state[r.dataset.part] === 'open'));
  const t = ORDER.find(id => state[id] === 'teaser');
  if (t) { teaserPath.setAttribute('d', curve(NODES[NODES[t].parent], NODES[t], 0).d); teaserPath.style.display = ''; }
  else teaserPath.style.display = 'none';
  const n = ORDER.filter(id => state[id] === 'open').length;
  $('#progress').innerHTML = editing ? '<b>Editing</b>'
    : finished
      ? `<b>${ORDER.length}/${ORDER.length}</b><span class="long"> discovered · connected</span>`
      : `<b>${n}/${ORDER.length}</b><span class="long"> discovered</span>`;
}

function setFocus(id) {
  $$('.node.focus').forEach(n => n.classList.remove('focus'));
  focusId = id;
  $('#overviewBtn').setAttribute('aria-pressed', 'false');
  if (id) NODES[id].el.classList.add('focus');
}

async function goTo(id) {
  closeLabels();
  if (state[id] !== 'open') {
    setState(id, 'open');
    const nxt = ORDER[ORDER.indexOf(id) + 1];
    if (nxt && state[nxt] === 'locked') setState(nxt, 'teaser');
    refresh(true);
  }
  const n = NODES[id];
  setFocus(id);
  if (id === 'thesis') {
    closePanel();
    await fly(n.x, n.y, 1);
    return;
  }
  renderNodePanel(id);
  await fly(n.x, n.y, 1, panelInset());
  if (!editing) { const h = $('h2', panelBody); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
}

function next(fromId) {
  const i = ORDER.indexOf(fromId);
  if (i === ORDER.length - 1) return connectAll();
  goTo(ORDER[i + 1]);
}

async function connectAll() {
  finished = true;
  ORDER.forEach(id => setState(id, 'open'));
  refresh(true);
  closeLabels(); setFocus(null);
  document.body.classList.add('connected');
  renderFinale();
  await fitTo(ORDER, panelInset());
}

function closeLabels() {
  $$('.link-label.open').forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', 'false'); });
}

/* ======================================================================
   EVENTS
   ====================================================================== */
document.addEventListener('click', e => {
  if (moved) return;
  const nb = e.target.closest('[data-next]');
  if (nb) { e.stopPropagation(); next(nb.dataset.next); return; }
  const op = e.target.closest('[data-open]');
  if (op && state[op.dataset.open] === 'open' && focusId !== op.dataset.open) goTo(op.dataset.open);
});

$('#overviewBtn').addEventListener('click', () => {
  closeLabels(); setFocus(null);
  if (finished && !editing) { renderFinale(); fitTo(ORDER, panelInset()); }
  else { closePanel(); fitTo(visible()); }
  $('#overviewBtn').setAttribute('aria-pressed', 'true');
});
$('#resetBtn').addEventListener('click', () => location.reload());
$('#sourcesBtn').addEventListener('click', () => { $('#sources').hidden = false; $('#sourcesClose').focus(); });
$('#sourcesClose').addEventListener('click', () => { $('#sources').hidden = true; $('#sourcesBtn').focus(); });
$('#sources').addEventListener('click', e => { if (e.target.id === 'sources') $('#sources').hidden = true; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#sources').hidden) $('#sources').hidden = true; else closeLabels(); }
});

/* ---------- Drag, wheel, pinch (all clamped to the map) ---------- */
const vp = $('#viewport');
const pointers = new Map();
let start = null, pinch = null;
const noDrag = t => t.closest('.link-label.open .pop, .node.thesis.focus .full, [contenteditable="true"], input');

vp.addEventListener('pointerdown', e => {
  if (noDrag(e.target)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  moved = false;
  if (pointers.size === 1) start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y };
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, cx: cam.x, cy: cam.y, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }
});
window.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2 && pinch) {
    cancelAnimationFrame(anim);
    const [a, b] = [...pointers.values()];
    const s = pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d;
    const wx = (pinch.mx - pinch.cx) / pinch.s, wy = (pinch.my - pinch.cy) / pinch.s;
    Object.assign(cam, clamp({ s, x: pinch.mx - wx * s, y: pinch.my - wy * s }, panelInset()));
    moved = true; apply(); return;
  }
  if (!start) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y;
  if (!moved && Math.hypot(dx, dy) < 6) return;
  cancelAnimationFrame(anim);
  moved = true;
  vp.classList.add('dragging');
  Object.assign(cam, clamp({ s: cam.s, x: start.cx + dx, y: start.cy + dy }, panelInset()));
  apply();
  $('#dragHint').classList.add('gone');
});
const endPointer = e => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  if (pointers.size === 0) { start = null; vp.classList.remove('dragging'); setTimeout(() => { moved = false; }, 0); }
};
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
vp.addEventListener('wheel', e => {
  if (e.target.closest('.link-label.open .pop')) return;
  e.preventDefault();
  cancelAnimationFrame(anim);
  const s = cam.s * Math.exp(-e.deltaY * .0015);
  const wx = (e.clientX - cam.x) / cam.s, wy = (e.clientY - cam.y) / cam.s;
  Object.assign(cam, clamp({ s, x: e.clientX - wx * s, y: e.clientY - wy * s }, panelInset()));
  apply();
  $('#dragHint').classList.add('gone');
}, { passive: false });
vp.addEventListener('scroll', () => { vp.scrollTop = 0; vp.scrollLeft = 0; });
setTimeout(() => $('#dragHint').classList.add('gone'), 9000);

let rz;
window.addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (focusId) { const n = NODES[focusId]; Object.assign(cam, clamp(camAt(n.x, n.y, 1, panelInset()), panelInset())); }
    else Object.assign(cam, clamp({ ...cam }, panelInset()));
    apply();
  }, 120);
});

/* ======================================================================
   SMALL INTERACTIONS INSIDE THE PANEL
   Their sentences are editable too (data-bind says where each one is saved).
   ====================================================================== */
function editableBinds(root) { if (editing) $$('[data-bind]', root).forEach(el => { el.contentEditable = 'true'; }); }

function initWishes() {
  let wi = 0;
  const render = () => {
    $('#wishes').innerHTML = WISHES.map((w, i) => `<span class="${i === wi ? 'now' : i < wi ? 'done' : ''}">${esc(w[0])}</span>`).join('');
    const w = WISHES[wi];
    $('#wishOut').innerHTML = `<span><b>The tale:</b> <span data-bind="wish.${wi}.1">${esc(w[1])}</span></span><span><span class="yr">${esc(w[2])}</span> · <b>Napoleon:</b> <span data-bind="wish.${wi}.3">${esc(w[3])}</span></span>`;
    $('#wishBtn').textContent = wi === 0 ? 'Make a wish' : wi < 6 ? 'She wants more' : wi === 6 ? 'One wish too many' : 'Start the wishes over';
    editableBinds($('#wishOut'));
  };
  $('#wishBtn').addEventListener('click', () => { wi = (wi + 1) % WISHES.length; render(); });
  render();
}

function initSnowWhite() {
  const set = ed => {
    $$('#swSeg button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ed === ed)));
    const p = $('#swText'); p.textContent = SW[ed]; p.dataset.bind = `sw.${ed}`;
    editableBinds(p.parentElement);
  };
  $$('#swSeg button').forEach(b => b.addEventListener('click', () => set(b.dataset.ed)));
  set('1812');
}

function initRapunzel() {
  const set = i => {
    $$('#rapSeg button').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.i) === i)));
    $('#rapLine').textContent = RAP[i][0]; $('#rapLine').dataset.bind = `rap.${i}.0`;
    $('#rapNote').textContent = RAP[i][1]; $('#rapNote').dataset.bind = `rap.${i}.1`;
    editableBinds($('#rapLine').parentElement);
  };
  $$('#rapSeg button').forEach(b => b.addEventListener('click', () => set(Number(b.dataset.i))));
  set(0);
}

/* ======================================================================
   EDIT MODE
   Only offered when the site runs through serve.py on this computer,
   which is what lets the page write content.json.
   ====================================================================== */
const editBar = $('#editBar');
let saveTimer = null;

function makeEditable(root) {
  const sel = '[data-f="kicker"], [data-f="title"], .body .sec > .label, .body .sec > p, .body > p, .facts b, .facts span, .conn b, .conn > span:not(.label), .ledger th, .ledger td, .cite, .hint, h2, .kicker, p, summary';
  $$(sel, root).forEach(el => {
    if (el.closest('[data-dyn], [data-thesis], .edit-fields, .next, .seg, .wishes, #wishOut')) return;
    if (el.matches('#swText, #rapLine, #rapNote')) return; // saved through data-bind
    el.contentEditable = 'true';
  });
  editableBinds(root);
}

function cleanClone(root) {
  const c = root.cloneNode(true);
  $$('[contenteditable]', c).forEach(el => el.removeAttribute('contenteditable'));
  $$('#wishes, #wishOut, #swText, #rapLine, #rapNote, [data-dyn], [data-thesis]', c).forEach(el => { el.innerHTML = ''; });
  $$('[data-bind]', c).forEach(el => el.removeAttribute('data-bind'));
  return c;
}

function saveFromPanel(target) {
  const view = panel.dataset.view;
  const bindEl = target.closest('[data-bind]');
  if (bindEl) {
    const [kind, a, b] = bindEl.dataset.bind.split('.');
    const text = bindEl.textContent;
    if (kind === 'wish') { WISHES[a][b] = text; C.widgets.wish = WISHES; }
    if (kind === 'sw') { SW[a] = text; C.widgets.sw = SW; }
    if (kind === 'rap') { RAP[a][b] = text; C.widgets.rap = RAP; }
    return queueSave();
  }
  if (view === 'finale') {
    C.finale = cleanClone(panelBody).innerHTML.trim();
    return queueSave();
  }
  const n = NODES[view]; if (!n) return;
  const short = $('[data-f="short"]', panelBody);
  if (short) n.short = short.value;
  n.kicker = $('[data-f="kicker"]', panelBody).innerHTML;
  n.title = $('[data-f="title"]', panelBody).textContent;
  n.body = cleanClone($('.body', panelBody)).innerHTML.trim();
  $('.dot .k', n.el).textContent = n.short;
  $('.dot .t', n.el).textContent = n.title;
  $('.dot', n.el).setAttribute('aria-label', n.title);
  C.nodes[view] = { short: n.short, title: n.title, kicker: n.kicker, body: n.body };
  queueSave();
}
panelBody.addEventListener('input', e => { if (editing) saveFromPanel(e.target); });

// the thesis circle
nodesEl.addEventListener('input', e => {
  if (!editing || !e.target.closest('.node.thesis')) return;
  TH_TITLE = $('#thTitle').textContent; TH_RQ = $('#thRq').textContent; THESIS = $('#thText').innerHTML;
  $('#thMini').textContent = TH_TITLE;
  C.thesis = { title: TH_TITLE, rq: TH_RQ, html: THESIS };
  queueSave();
});

// paste as plain text, and keep Enter from splitting fields apart
document.addEventListener('paste', e => {
  if (!e.target.closest('[contenteditable="true"]')) return;
  e.preventDefault();
  document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.closest('[contenteditable="true"]')) return;
  e.preventDefault();
  if (e.shiftKey) document.execCommand('insertLineBreak');
  else e.target.closest('[contenteditable="true"]').blur();
});

function setStatus(text, bad) { const s = $('#editStatus'); s.textContent = text; s.classList.toggle('bad', !!bad); }
function queueSave() {
  setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      const r = await fetch('content.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(C, null, 2) + '\n' });
      if (!r.ok) throw new Error(r.status);
      setStatus('Saved to content.json');
    } catch (err) {
      setStatus('Not saved. Is serve.py still running?', true);
    }
  }, 500);
}

function enterEdit() {
  editing = true;
  document.body.classList.add('editing');
  editBar.hidden = false;
  setStatus('Click any text to change it');
  // show every bubble and link so everything can be reached
  ORDER.forEach(id => setState(id, 'open'));
  refresh(false);
  ['thTitle', 'thRq', 'thText'].forEach(id => { $('#' + id).contentEditable = 'true'; });
  $$('.link-label p').forEach(p => { p.contentEditable = 'true'; });
  closeLabels(); closePanel(); setFocus(null);
  $('#editBtn').hidden = true;
  fitTo(ORDER);
}
$('#editBtn').addEventListener('click', enterEdit);
$('#editDone').addEventListener('click', () => location.reload());
$('#editEnding').addEventListener('click', async () => {
  closeLabels(); setFocus(null);
  renderFinale();
  await fitTo(ORDER, panelInset());
});

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  fetch('__edit', { cache: 'no-store' }).then(r => { if (r.ok) $('#editBtn').hidden = false; }).catch(() => {});
}

/* ======================================================================
   START: just the thesis circle
   ====================================================================== */
setState('thesis', 'open');
refresh(false);
setFocus('thesis');
Object.assign(cam, clamp(camAt(NODES.thesis.x, NODES.thesis.y, 1)));
apply();
})();
