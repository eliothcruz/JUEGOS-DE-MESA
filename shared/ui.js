// Utilidades compartidas por todos los juegos.
const $ = (s, r = document) => r.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat()) {
    if (k == null || k === false) continue;
    e.append(k.nodeType ? k : document.createTextNode(k));
  }
  return e;
}

const PLAYERS = [
  { name: 'Rojo', color: '#e53935', ink: '#fff' },
  { name: 'Azul', color: '#1e88e5', ink: '#fff' },
  { name: 'Amarillo', color: '#fdd835', ink: '#222' },
  { name: 'Verde', color: '#43a047', ink: '#fff' },
  { name: 'Morado', color: '#8e24aa', ink: '#fff' },
  { name: 'Naranja', color: '#fb8c00', ink: '#222' },
];

// Partidas guardadas en el dispositivo.
const store = {
  load(k) { try { return JSON.parse(localStorage.getItem('jm:' + k)); } catch (e) { return null; } },
  save(k, v) { try { localStorage.setItem('jm:' + k, JSON.stringify(v)); } catch (e) {} },
  clear(k) { try { localStorage.removeItem('jm:' + k); } catch (e) {} },
};

function makeDie() {
  const el = h('button', { class: 'die', type: 'button', 'aria-label': 'Tirar dado' });
  for (let i = 0; i < 9; i++) el.append(h('span', { class: 'pip' }));
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function set(n) {
    [...el.children].forEach((p, i) => p.classList.toggle('on', !!n && PIPS[n].includes(i)));
  }
  async function roll() {
    el.classList.add('rolling');
    let v = 1;
    for (let i = 0; i < 7; i++) { v = 1 + Math.floor(Math.random() * 6); set(v); await sleep(60); }
    el.classList.remove('rolling');
    return v;
  }
  function enable(on) { el.disabled = !on; el.classList.toggle('ready', on); }
  set(0);
  return { el, set, roll, enable };
}

// Selector de opciones tipo botones. options: [{v, t}]
function choice(label, options, def) {
  const wrap = h('div', { class: 'field' }, h('div', { class: 'label' }, label));
  const seg = h('div', { class: 'seg' });
  wrap.value = def;
  options.forEach(o => {
    const b = h('button', { type: 'button', class: 'segbtn' + (o.v === def ? ' on' : '') }, o.t);
    b.addEventListener('click', () => {
      wrap.value = o.v;
      [...seg.children].forEach(c => c.classList.remove('on'));
      b.classList.add('on');
    });
    seg.append(b);
  });
  wrap.append(seg);
  return wrap;
}

function modal(title, body, buttons) {
  const ov = h('div', { class: 'overlay' });
  const row = h('div', { class: 'modal-btns' });
  buttons.forEach(b => row.append(h('button', {
    type: 'button', class: 'btn' + (b.primary ? ' primary' : ''),
    onclick: () => { ov.remove(); if (b.fn) b.fn(); },
  }, b.t)));
  ov.append(h('div', { class: 'modal' }, h('h2', {}, title), body ? h('div', { class: 'modal-body' }, body) : null, row));
  document.body.append(ov);
  return ov;
}

// Botón "Nueva" de la barra: pide confirmación antes de borrar la partida.
function wireNewButton(key, goSetup) {
  $('#newBtn').addEventListener('click', () => {
    if (!store.load(key)) return goSetup();
    modal('¿Empezar de nuevo?', 'Se borra la partida actual.', [
      { t: 'Sí, nueva partida', primary: true, fn: () => { store.clear(key); goSetup(); } },
      { t: 'Seguir jugando' },
    ]);
  });
}

function chipsHTML(container, items, active) {
  container.innerHTML = '';
  items.forEach((it, i) => container.append(
    h('div', { class: 'chip' + (i === active ? ' on' : '') }, h('i', { style: 'background:' + it.color }), it.text)));
}
