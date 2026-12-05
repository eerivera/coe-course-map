// Course map logic. You normally only need to edit data.js.
// Requires data.js to be loaded first (CATEGORIES, STATUSES, SOURCES, columnLabel, COURSES).
{
const C = COURSES, CATS = CATEGORIES, STAT = STATUSES;
const SKEYS = Object.keys(STAT), CORDER = Object.keys(CATS);

// ── Colours from data.js become CSS variables ──
{
  const rules = [
    ...Object.entries(CATS).map(([k, v]) => `--c-${k}:light-dark(${v.light},${v.dark})`),
    ...Object.entries(STAT).map(([k, v]) => `--s-${k}:light-dark(${v.light},${v.dark})`),
  ];
  const st = document.createElement('style');
  st.textContent = `:root{${rules.join(';')}}`;
  document.head.appendChild(st);
}

// ── Check data.js for mistakes and show them in a red bar ──
const M = {}, problems = [];
// Every direct prerequisite of a course: required, recommended and one-of
const pre1 = c => [...c.req, ...c.rec, ...(c.oneOf || []).flat()];
const kind = (c, p) => c.req.includes(p) ? 'required' : c.rec.includes(p) ? 'recommended' : 'one of';
C.forEach(c => { if (M[c.id]) problems.push(`Two courses share the id <code>${c.id}</code>`); M[c.id] = c; });
C.forEach(c => {
  ['req', 'rec', 'pending', 'res', 'review', 'formerly', 'tags'].forEach(f => { if (!Array.isArray(c[f])) c[f] = []; });
  if (!CATS[c.cat]) problems.push(`<code>${c.id}</code> has unknown category <code>${c.cat}</code>`);
  if (!STAT[c.status]) problems.push(`<code>${c.id}</code> has unknown status <code>${c.status}</code>`);
  c.tags.forEach(t => { if (!TAGS[t]) problems.push(`<code>${c.id}</code> has unknown tag <code>${t}</code>`); });
  if (c.by && !SOURCES[c.by]) problems.push(`<code>${c.id}</code> has unknown source <code>${c.by}</code>`);
  c.oneOf = (Array.isArray(c.oneOf) ? c.oneOf : []).map(g => (Array.isArray(g) ? g : []).filter(p => { if (M[p]) return true; problems.push(`<code>${c.id}</code> lists <code>${p}</code> in oneOf, which isn't a course id`); return false; })).filter(g => g.length);
  ['req', 'rec'].forEach(f => {
    c[f] = c[f].filter(p => { if (M[p]) return true; problems.push(`<code>${c.id}</code> lists prerequisite <code>${p}</code>, which isn't a course id`); return false; });
  });
  c.pending.forEach(p => { if (!pre1(c).includes(p)) problems.push(`<code>${c.id}</code> has <code>${p}</code> in pending but not in req, rec or oneOf`); });
});

// ── Column = length of the longest prerequisite chain (required or recommended) ──
const lvlMemo = {}, visiting = new Set();
const lvl = id => {
  if (id in lvlMemo) return lvlMemo[id];
  if (visiting.has(id)) { problems.push(`Prerequisites loop back on themselves at <code>${id}</code>`); return 0; }
  visiting.add(id);
  const ps = pre1(M[id]).filter(p => !M[p].onramp);
  const v = M[id].onramp ? -1 : ps.length ? Math.max(...ps.map(lvl)) + 1 : 0;
  visiting.delete(id);
  return (lvlMemo[id] = v);
};
C.forEach(c => (c.level = lvl(c.id)));

if (problems.length) {
  const bar = document.createElement('div');
  bar.className = 'err';
  bar.innerHTML = '<strong>Check data.js:</strong> ' + [...new Set(problems)].join(' · ');
  document.body.prepend(bar);
}

const allPre = id => { const s = new Set(); const w = x => pre1(M[x]).forEach(p => { if (!s.has(p)) { s.add(p); w(p); } }); w(id); return s; };
const unlocks = id => C.filter(c => pre1(c).includes(id));
const toReview = c => c.review.length + c.pending.length;
// Card shows the short title if there is one; a working title gets an asterisk
const star = c => c.tentative ? '*' : '';
const cardName = c => (c.short || c.name) + star(c);
const fullName = c => c.name + star(c);
// "(originally X)" or "(merges X and Y)"; skipped when the subtitle already says it
const formerly = c => {
  const f = c.formerly.filter(x => x !== c.subtitle);
  if (!f.length) return '';
  if (f.length === 1) return `(originally ${f[0]})`;
  return `(merges ${f.slice(0, -1).join(', ')}${f.length > 2 ? ',' : ''} and ${f[f.length - 1]})`;
};

let sel = null, colorBy = 'cat', cat = 'all', q = '', review = REVIEW_MODE;
if (!REVIEW_MODE) document.getElementById('reviewBtn').closest('.ctl').remove();
const NW = 236, NH = 80, COLW = 284, GAP = 10, PX = 24, PY = 52;
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const tx = (s, a, p) => { const e = mk('text', a, p); e.textContent = s; return e; };
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const col = c => colorBy === 'cat' ? `var(--c-${c.cat})` : `var(--s-${c.status})`;
const wrap = (s, n) => {
  const L = [''];
  s.split(' ').forEach(x => { const l = L[L.length - 1]; if ((l + ' ' + x).trim().length > n && l) L.push(x); else L[L.length - 1] = (l + ' ' + x).trim(); });
  if (L.length > 2) { L[1] = L.slice(1).join(' '); L.length = 2; if (L[1].length > n) L[1] = L[1].slice(0, n - 1) + '…'; }
  return L;
};

const svg = document.getElementById('svg'), map = document.getElementById('map'), panel = document.getElementById('panel'), pin = document.getElementById('pin'), tip = document.getElementById('tip');

// ── Summary strip: how much exists today ──
function stats() {
  const pool = C.filter(c => cat === 'all' || c.cat === cat);
  const n = pool.length, have = pool.filter(c => STAT[c.status].exists).length, thin = pool.filter(c => STAT[c.status].undeveloped).length;
  const cnt = k => pool.filter(c => c.status === k).length;
  const where = cat === 'all' ? '' : ` in ${esc(CATS[cat].label)}`;
  document.getElementById('stats').innerHTML =
    `<div class="hl"><strong>${have} of ${n}</strong> courses${where} are offered today.<span> ${thin} are still ideas or only have a resource picked.</span></div>
     <div class="bar" role="img" aria-label="${SKEYS.map(k => `${STAT[k].label}: ${cnt(k)}`).join(', ')}">${SKEYS.filter(cnt).map(k => `<span style="width:${cnt(k) / n * 100}%;background:var(--s-${k})${STAT[k].dashed ? ';opacity:.55' : ''}"></span>`).join('')}</div>
     <div class="keys">${SKEYS.map(k => `<span class="li"><span class="sq" style="background:var(--s-${k})"></span>${esc(STAT[k].label)} <b>${cnt(k)}</b></span>`).join('')}</div>`;
}

// ── Draw the map ──
function render() {
  svg.innerHTML = '';
  const pre = sel ? allPre(sel) : new Set(), unl = sel ? new Set(unlocks(sel).map(c => c.id)) : new Set();
  const vis = C.filter(c => (cat === 'all' || c.cat === cat) && (!q || c.name.toLowerCase().includes(q)));
  const by = {};
  vis.forEach(c => (by[c.level] = by[c.level] || []).push(c));
  Object.values(by).forEach(g => g.sort((a, b) => CORDER.indexOf(a.cat) - CORDER.indexOf(b.cat) || a.name.localeCompare(b.name)));
  const minL = Math.min(0, ...vis.map(c => c.level)), X = l => PX + (l - minL) * COLW;
  const maxL = Math.max(0, ...vis.map(c => c.level));
  // Regular courses fill the top; courses marked `occasional` go below a divider, in the same columns
  const top = SHOW_COLUMN_LABELS ? PY : 20, ROW = NH + GAP;
  const count = f => Math.max(0, ...Object.values(by).map(g => g.filter(f).length));
  const regRows = count(c => !c.occasional), occRows = count(c => c.occasional);
  const divY = top + regRows * ROW + 12, occTop = divY + 40;
  Object.entries(by).forEach(([l, g]) => { let r = 0, o = 0; g.forEach(c => { c.x = X(+l); c.y = c.occasional ? occTop + (o++) * ROW : top + (r++) * ROW; }); });
  const W = PX * 2 + NW + (maxL - minL) * COLW;
  svg.setAttribute('width', W);
  svg.setAttribute('height', (occRows ? occTop + occRows * ROW : top + Math.max(1, regRows) * ROW) + 20);
  const vs = new Set(vis.map(c => c.id));

  const defs = mk('defs', {}, svg);
  [['m-def', 'var(--edge)'], ['m-pre', 'var(--ink)'], ['m-unl', 'var(--gold)'], ['m-rev', 'var(--rev)']].forEach(([id, f]) => {
    const m = mk('marker', { id, markerWidth: 9, markerHeight: 9, refX: 7, refY: 3, orient: 'auto', markerUnits: 'userSpaceOnUse' }, defs);
    mk('path', { d: 'M0,0 L0,6 L8,3 z', style: `fill:${f}` }, m);
  });
  if (SHOW_COLUMN_LABELS) for (let l = minL; l <= maxL; l++) if (by[l]) tx(columnLabel(l), { x: X(l), y: 30, style: 'fill:var(--mut);font-size:13px;font-weight:800' }, svg);
  if (occRows) {
    mk('line', { x1: PX, x2: W - PX, y1: divY, y2: divY, style: 'stroke:var(--line);stroke-width:2' }, svg);
    tx(OCCASIONAL_LABEL, { x: PX, y: divY + 26, style: 'fill:var(--mut);font-size:13px;font-weight:800' }, svg);
  }

  // Arrows
  const eg = mk('g', {}, svg);
  const DASH = { required: 'none', recommended: '5,4', 'one of': '1.5,4' };
  const edge = (f, t, k) => {
    if (!vs.has(f) || !vs.has(t)) return;
    const a = M[f], b = M[t], pend = review && b.pending.includes(f);
    const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x - 2, y2 = b.y + NH / 2, cp = Math.max((x2 - x1) * .45, 30);
    let st = pend ? 'var(--rev)' : 'var(--edge)', w = pend ? 1.6 : 1.3, op = pend ? .85 : 1, mid = pend ? 'm-rev' : 'm-def';
    if (sel) {
      const inChain = (pre.has(f) || f === sel) && (pre.has(t) || t === sel);
      if (inChain) { st = pend ? 'var(--rev)' : 'var(--ink)'; w = 2.2; op = 1; mid = pend ? 'm-rev' : 'm-pre'; }
      else if (f === sel && unl.has(t)) { st = pend ? 'var(--rev)' : 'var(--gold)'; w = 2; op = 1; mid = pend ? 'm-rev' : 'm-unl'; }
      else op = .12;
    }
    mk('path', { d: `M${x1},${y1} C${x1 + cp},${y1} ${x2 - cp},${y2} ${x2},${y2}`, fill: 'none', style: `stroke:${st};stroke-width:${w};opacity:${op}`, 'stroke-dasharray': DASH[k], 'stroke-linecap': k === 'one of' ? 'round' : 'butt', 'marker-end': `url(#${mid})` }, eg);
  };
  C.forEach(c => pre1(c).forEach(p => edge(p, c.id, kind(c, p))));

  // Course cards
  const ng = mk('g', {}, svg);
  vis.forEach(c => {
    const iS = sel === c.id, iP = pre.has(c.id), iU = unl.has(c.id), dim = sel && !iS && !iP && !iU;
    const g = mk('g', { transform: `translate(${c.x},${c.y})`, 'data-id': c.id, tabindex: 0, role: 'button', 'aria-label': c.name, style: `cursor:pointer;opacity:${dim ? .16 : 1}` }, ng);
    const bd = iS || iP ? 'var(--ink)' : iU ? 'var(--gold)' : col(c);
    const bw = iS ? 3 : (iP || iU) ? 2.2 : 1.3;
    const dashed = STAT[c.status]?.dashed;
    mk('rect', { x: 0, y: 0, width: NW, height: NH, rx: 8, style: `fill:var(--card);stroke:${bd};stroke-width:${bw}`, 'stroke-dasharray': dashed ? '6,4' : 'none' }, g);
    mk('rect', { x: 0, y: 0, width: NW, height: NH, rx: 8, style: `fill:${col(c)};opacity:${dashed ? .03 : .08}` }, g);
    mk('rect', { x: 5, y: 8, width: 4, height: NH - 16, rx: 2, style: `fill:${col(c)};opacity:${dashed ? .5 : 1}` }, g);
    tx(CATS[c.cat]?.short || c.cat, { x: 16, y: 18, style: `fill:var(--c-${c.cat});font-size:12px;font-weight:800` }, g);
    tx(STAT[c.status]?.label || c.status, { x: NW - 10, y: 18, 'text-anchor': 'end', style: `fill:var(--s-${c.status});font-size:12px;font-weight:700` }, g);
    wrap(cardName(c), 30).forEach((l, i) => tx(l, { x: 16, y: 37 + i * 16, style: 'fill:var(--ink);font-size:13.5px;font-weight:700' }, g));
    {
      // Tags are drawn as solid pills so they stand out; notes and review count follow as text
      let x = 16;
      c.tags.forEach(k => {
        const tg = TAGS[k] || { label: k }, w = tg.label.length * 6.6 + 16;
        mk('rect', { x, y: NH - 24, width: w, height: 18, rx: 9, style: `fill:${tg.fill || 'var(--ink)'};stroke:${tg.edge || 'none'};stroke-width:1` }, g);
        tx(tg.label, { x: x + w / 2, y: NH - 11, 'text-anchor': 'middle', style: `fill:${tg.ink || 'var(--bg)'};font-size:11.5px;font-weight:800` }, g);
        x += w + 6;
      });
      const bits = c.note ? [c.note] : [];
      const n = review ? toReview(c) : 0;
      if (bits.length || n) {
        const t = mk('text', { x, y: NH - 9, style: 'font-size:11.5px;font-weight:600' }, g);
        const a = mk('tspan', { style: 'fill:var(--mut)' }, t); a.textContent = bits.join(' · ');
        if (n) { const b = mk('tspan', { style: 'fill:var(--rev);font-weight:800' }, t); b.textContent = `${bits.length ? ' · ' : ''}${n} to review`; }
      }
    }
    g.addEventListener('click', e => { e.stopPropagation(); pick(c.id); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c.id); } });
    g.addEventListener('mouseenter', e => { tip.textContent = `${fullName(c)}${c.subtitle ? ': ' + c.subtitle : ''} (${STAT[c.status]?.label})`; tip.style.display = 'block'; mv(e); });
    g.addEventListener('mouseleave', () => (tip.style.display = 'none'));
  });
  stats();
  legend();
}
const mv = e => { tip.style.left = e.clientX + 12 + 'px'; tip.style.top = e.clientY + 10 + 'px'; };
document.addEventListener('mousemove', e => { if (tip.style.display === 'block') mv(e); });

// ── Side panel ──
const link = (id, extra, pend) => {
  const c = M[id];
  return `<button class="lnk" data-go="${esc(c.id)}"><span class="dot" style="background:${col(c)}"></span><span class="lt"><span>${esc(fullName(c))}</span><span class="tag">${pend ? '<b class="revt">suggested</b> · ' : ''}${extra ? esc(extra) + ' · ' : ''}${esc(STAT[c.status]?.label)}</span></span></button>`;
};
const badge = (v, txt) => `<span class="badge" style="background:color-mix(in srgb,var(${v}) 15%,transparent);color:var(${v})">${esc(txt)}</span>`;
function showCourse(id) {
  const c = M[id], un = unlocks(id);
  const ps = [...c.req.map(p => [p, 'required']), ...c.rec.map(p => [p, 'recommended'])];
  let h = `<button class="x" aria-label="Close" data-close>×</button>
  ${badge(`--c-${c.cat}`, CATS[c.cat]?.label || c.cat)}
  <div class="pname">${esc(fullName(c))}</div>${c.subtitle ? `<div class="psub">${esc(c.subtitle)}</div>` : ''}${formerly(c) ? `<div class="pform">${esc(formerly(c))}</div>` : ''}
  ${badge(`--s-${c.status}`, STAT[c.status]?.label || c.status)}`;
  c.tags.forEach(t => { const tg = TAGS[t] || { label: t }; h += `<span class="badge" style="background:${tg.fill || 'var(--ink)'};color:${tg.ink || 'var(--bg)'};border:1px solid ${tg.edge || 'transparent'}">${esc(tg.label)}</span>`; });
  if (c.occasional) h += `<span class="badge" style="background:var(--bg);color:var(--mut)">Not regularly offered</span>`;
  if (review && c.by) h += `<span class="badge" style="background:var(--bg);color:var(--mut)">${esc(SOURCES[c.by])}</span>`;
  h += c.desc ? `<p>${esc(c.desc)}</p>` : `<p class="from"><em>${esc(DESC_PLACEHOLDER)}</em></p>`;
  if (c.note) h += `<p><strong>${esc(c.note)}</strong></p>`;
  if (c.tentative) h += `<p class="from">* Working title, not final yet.</p>`;
  if (review && c.from) h += `<p class="from">In the original proposal: ${esc(c.from)}</p>`;
  if (review && toReview(c)) {
    h += `<div class="rev"><div class="ph">To review</div><ul>${c.review.map(r => `<li>${esc(r)}</li>`).join('')}${c.pending.map(p => `<li>Suggested link: ${esc(M[p].name)} as ${kind(c, p) === 'one of' ? 'a one-of' : 'a ' + kind(c, p)} prerequisite.</li>`).join('')}</ul></div>`;
  }
  if (c.res.length) h += `<div class="ph">Resources</div><ul>${c.res.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;
  h += `<div class="ph">Before this course</div>`;
  h += ps.length ? ps.map(([p, k]) => link(p, k, review && c.pending.includes(p))).join('') : '';
  c.oneOf.forEach(g => { h += `<p class="from" style="margin:6px 8px 2px">Required: any one of</p>` + g.map(p => link(p, 'one of', review && c.pending.includes(p))).join(''); });
  if (!ps.length && !c.oneOf.length) h += `<p>No prerequisites. Anyone can start here.</p>`;
  if (un.length) h += `<div class="ph">Leads to</div>${un.map(u => link(u.id, kind(u, id), review && u.pending.includes(id))).join('')}`;
  openP(h);
}
function showAbout() {
  let h = `<button class="x" aria-label="Close" data-close>×</button>` + document.getElementById('about').innerHTML.replace(REVIEW_MODE ? /$^/ : /<!--review-->[\s\S]*?<!--\/review-->/g, '');
  if (review) {
    const catRev = Object.values(CATS).filter(v => v.review);
    const links = C.reduce((s, c) => s + c.pending.length, 0), notes = C.reduce((s, c) => s + c.review.length, 0);
    h += `<div class="rev"><div class="ph">Open suggestions</div><ul>
      ${catRev.map(v => `<li>${esc(v.review)}</li>`).join('')}
      <li>${links} prerequisite links are suggestions, drawn in the review colour.</li>
      <li>${notes} course-level notes are waiting for a decision. Click a course marked "to review".</li>
      <li>Descriptions appear only where the proposal or Elijah supplied one. Claude's drafts are archived in docs/ARCHIVED_DESCRIPTIONS.md.</li>
      <li>Statuses were read from the proposal scans and what you've said.</li></ul></div>`;
  }
  openP(h);
}
function openP(h) { pin.innerHTML = h; panel.classList.add('open'); pin.scrollTop = 0; }
function closeP() { panel.classList.remove('open'); sel = null; render(); }
pin.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { pick(g.dataset.go, true); return; }
  if (e.target.closest('[data-close]')) closeP();
});
function pick(id, force) { if (sel === id && !force) { closeP(); return; } sel = id; showCourse(id); render(); }

// ── Legend ──
function legend() {
  document.getElementById('legend').innerHTML = `
  <span class="li"><span class="sw"></span>Required</span>
  <span class="li"><span class="sw" style="border-top-style:dashed"></span>Recommended</span>
  <span class="li"><span class="sw" style="border-top:3px dotted var(--mut)"></span>Required: any one of</span>
  <span class="li"><span class="sq" style="border:2px solid var(--ink)"></span>Selected and what comes before</span>
  <span class="li"><span class="sq" style="border:2px solid var(--gold)"></span>Leads to</span>
  ${Object.values(TAGS).filter(tg => C.some(c => c.tags.some(k => TAGS[k] === tg))).map(tg => `<span class="li"><span class="badge" style="margin:0;background:${tg.fill};color:${tg.ink};border:1px solid ${tg.edge || 'transparent'}">${esc(tg.label)}</span></span>`).join('')}
  <span class="li">* Working title</span>
  <span class="li"><span class="sq" style="border:1.5px dashed var(--mut)"></span>${esc(SKEYS.filter(k => STAT[k].dashed).map(k => STAT[k].label).join(', '))}</span>
  ${review && C.some(c => c.pending.length) ? `<span class="li" style="color:var(--rev);font-weight:700"><span class="sw" style="border-color:var(--rev)"></span>Suggested link, not yet approved</span>` : ''}`;
}

// ── Controls ──
const pills = document.getElementById('cats');
pills.innerHTML = `<button class="pill on" data-c="all" style="--pc:var(--ink)">All categories</button>` +
  Object.entries(CATS).map(([k, v]) => `<button class="pill" data-c="${esc(k)}" style="--pc:var(--c-${k})">${esc(v.label)} <span class="n">${C.filter(c => c.cat === k).length}</span></button>`).join('');
pills.addEventListener('click', e => {
  const b = e.target.closest('.pill'); if (!b) return;
  pills.querySelectorAll('.pill').forEach(x => x.classList.toggle('on', x === b));
  cat = b.dataset.c; sel = null; panel.classList.remove('open'); render();
});
const cb = document.getElementById('colorBy');
cb.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  cb.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  colorBy = b.dataset.v; render(); if (sel) showCourse(sel);
});
const rb = document.getElementById('reviewBtn');
if (rb) rb.addEventListener('click', () => {
  review = !review; rb.setAttribute('aria-pressed', review); rb.classList.toggle('on', review);
  render();
  if (sel) showCourse(sel); else if (panel.classList.contains('open')) showAbout();
});
document.getElementById('q').addEventListener('input', e => { q = e.target.value.toLowerCase().trim(); render(); });
document.getElementById('aboutBtn').addEventListener('click', () => { sel = null; showAbout(); render(); });

// ── Drag to pan ──
let drag = null, moved = false;
map.addEventListener('mousedown', e => { if (e.target.closest('[data-id]')) return; drag = { x: e.clientX, y: e.clientY, l: map.scrollLeft, t: map.scrollTop }; moved = false; map.classList.add('drag'); });
document.addEventListener('mousemove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; map.scrollLeft = drag.l - dx; map.scrollTop = drag.t - dy; });
document.addEventListener('mouseup', () => { drag = null; map.classList.remove('drag'); });
map.addEventListener('click', e => { if (moved || e.target.closest('[data-id]')) return; if (sel) closeP(); });

render();
}
