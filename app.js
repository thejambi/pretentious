/* Pretentious: the page.
 *
 * The textarea holds the grand text. `marks` remembers which stretches of it were swapped and what was typed there,
 * so the engine always reads the writer's own words, never its own output.
 * A mark is {s, e, lead, orig, alts, key, born}; kept:true means "the writer insisted: leave alone".
 */
{
const $ = id => document.getElementById(id);
const ta = $('text'), under = $('under'), pop = $('pop'), KEY = 'pretentious-v1';
const SAMPLE = 'I went to the store to buy some food for my dog. It was a cold night and I was very tired, but he looked at me and I gave up.';
let marks = [], last = '', level = 1, busy = false, timer = 0, cleared = null, sample = false, openMark = null, writing = -1;                            // writing: where the caret was when last typing
const WORD = /[A-Za-zÀ-ÿ'’-]/;

/* ---- the writer's own words ---- */
function plainOf(lo, hi) {
  let src = '', at = lo; const frozen = [], segs = [];
  const seg = to => { segs.push({ src: src.length, disp: at }); src += last.slice(at, to); };
  for (const m of marks) if (m.s >= lo && m.e <= hi) { seg(m.s); frozen.push([src.length, src.length + m.orig.length]); src += m.orig; at = m.e; }
  seg(hi);
  const toDisp = p => { let g = segs[0]; for (const x of segs) if (x.src <= p) g = x; return g.disp + p - g.src; };
  const toSrc = p => { let g = segs[0]; for (const x of segs) if (x.disp <= p) g = x; return Math.min(src.length, g.src + p - g.disp); };
  return { src, frozen, toDisp, toSrc };
}

/* ---- keep marks in place while the text changes under them ---- */
function follow(type) {
  const now = ta.value, was = last; if (now === was) return null;
  const caret = ta.selectionEnd;
  let tail = 0; const maxTail = Math.min(was.length, now.length - Math.min(caret, now.length));
  while (tail < maxTail && was[was.length - 1 - tail] === now[now.length - 1 - tail]) tail++;
  let head = 0; const maxHead = Math.min(was.length, now.length) - tail;
  while (head < maxHead && was[head] === now[head]) head++;
  const oldEnd = was.length - tail, newEnd = now.length - tail, d = now.length - was.length;
  const added = now.slice(head, newEnd), out = []; let broke = false;
  for (const m of marks) {
    const joinsEnd = m.e === head && WORD.test(added[0] || (now[newEnd] || ' ')) && WORD.test(now[head] || ' '), joinsStart = m.s === oldEnd && WORD.test(now[newEnd - 1 + (added ? 0 : 0)] || ' ') && head < newEnd;
    if (m.e <= head && !joinsEnd) out.push(m);
    else if (m.s >= oldEnd && !joinsStart) { m.s += d; m.e += d; out.push(m); }
    else broke = true;
  }
  marks = out; last = now;
  if (type === 'historyUndo' && broke && added) {              // undoing a swap means the writer wants the word back
    let s = head, e = newEnd;
    while (s > 0 && WORD.test(now[s - 1])) s--; while (e < now.length && WORD.test(now[e])) e++;
    while (/\s/.test(now[s])) s++; while (e > s && /\s/.test(now[e - 1])) e--;
    marks = marks.filter(m => m.e <= s || m.s >= e).concat({ s, e, orig: now.slice(s, e), kept: true }).sort((a, b) => a.s - b.s);
    say(`Very well. “${short(now.slice(s, e))}” it is.`);
  }
  return [head, newEnd];
}
const short = t => t.length > 40 ? t.slice(0, 38).trimEnd() + '…' : t;

/* ---- change the text, through the browser's own editing where possible so that undo works ---- */
function put(s, e, text, caret) {
  busy = true;
  const focused = document.activeElement === ta;
  if (focused) {
    const top = scrollY;
    ta.setSelectionRange(s, e);
    if (!document.execCommand('insertText', false, text) || ta.value.slice(s, s + text.length) !== text) ta.setRangeText(text, ta.selectionStart === s && ta.selectionEnd === e ? s : s, e);
    ta.setSelectionRange(caret, caret);
    if (scrollY !== top) scrollTo(scrollX, top);
  } else ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
  last = ta.value; busy = false;
}

function improve(range, flush, rng) {
  if (ta.selectionStart !== ta.selectionEnd && document.activeElement === ta) return;
  const focused = document.activeElement === ta, caret = focused ? ta.selectionStart : -1;
  let [lo, hi] = range || [0, last.length];
  lo = last.lastIndexOf('\n', lo - 1) + 1; hi = last.indexOf('\n', hi); if (hi < 0) hi = last.length;
  const p = plainOf(lo, hi);
  const inside = caret >= lo && caret <= hi;
  const edits = Pretentious.transform(p.src, { frozen: p.frozen, caret: inside ? p.toSrc(caret) : -1, flush: flush || !inside, level, rng });
  if (!edits.length) return;
  const before = last; let v = last, delta = 0, c = caret, first = null, end = 0;
  for (const x of edits) {
    const s = p.toDisp(x.s) + delta, e = s + (x.e - x.s), d = x.text.length - (x.e - x.s);
    if (v.slice(s, e) !== x.orig) continue;                     // never overwrite what we did not read
    v = v.slice(0, s) + x.text + v.slice(e);
    for (const m of marks) if (m.s >= e) { m.s += d; m.e += d; }
    marks.push({ s, e: s + x.text.length, lead: x.lead, orig: x.orig, alts: x.alts, key: x.key, born: performance.now() });
    if (c >= e) c += d;
    if (first === null) first = s; end = e - delta; delta += d;
  }
  if (first === null) return;
  marks.sort((a, b) => a.s - b.s);
  put(first, end, v.slice(first, end + (v.length - before.length)), c);
}

/* ---- drawing ---- */
function draw() {
  const now = performance.now(), nodes = []; let at = 0;
  marks.forEach((m, i) => {
    if (m.kept) return;
    const s = m.s + (m.lead || 0);
    nodes.push(last.slice(at, s));
    const el = document.createElement('mark'); el.textContent = last.slice(s, m.e); el.dataset.i = i;
    if (now - m.born < 1400) { el.className = 'fresh'; el.style.animationDelay = `${m.born - now}ms`; }
    if (m === openMark) el.classList.add('open');
    nodes.push(el); at = m.e;
  });
  nodes.push(last.slice(at) + '\u200b');
  under.replaceChildren(...nodes);

  const plain = plainOf(0, last.length).src, real = marks.filter(m => !m.kept);
  const count = t => (t.match(/[A-Za-zÀ-ÿ'’-]+/g) || []), letters = t => (t.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  const avg = t => { const w = count(t); return w.length ? letters(t) / w.length : 0; };
  const words = count(plain);
  $('name').textContent = words.length ? 'Untitled (' + words.slice(0, 5).join(' ') + (words.length > 5 ? '…' : '') + ')' : 'Untitled';
  $('medium').textContent = 'Mixed vocabulary on screen, ' + new Date().getFullYear() + (sample ? '. Sample text; clear it or carry on' : '');
  $('n-letters').textContent = Math.max(0, letters(last) - letters(plain)).toLocaleString();
  $('n-words').textContent = real.length.toLocaleString();
  $('n-avg').textContent = avg(last).toFixed(1);
  $('n-avg').title = 'You typed ' + avg(plain).toFixed(1);
  const newest = real.filter(m => !/['’]/.test(m.orig)).sort((a, b) => b.born - a.born || b.s - a.s).slice(0, 5);
  $('recent-h').hidden = !newest.length;
  $('recent').replaceChildren(...newest.map(m => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('s'), g = document.createElement('b');
    s.textContent = bare(m, m.orig); g.textContent = last.slice(m.s + m.lead, m.e); b.type = 'button'; b.append(s, ' ', g); b.onclick = () => openPop(m, true); li.append(b); return li;
  }));
  $('clear').textContent = cleared ? 'Undo clear' : 'Clear';
  if (!$('plain').hidden) $('plain').textContent = plain || 'Nothing yet.';
}
const bare = (m, t) => m.lead ? t.replace(/^\S+\s+/, '') : t;
const state = () => ({ text: last, level, sample, marks: marks.map(({ s, e, lead, orig, alts, key, kept }) => ({ s, e, lead, orig, alts, key, kept })) });
function save() { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch {} }
function say(t) { $('say').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => ($('say').textContent = ''), 5000); }
function refresh() { draw(); save(); }

/* ---- typing ---- */
function typed(type) {
  closePop();
  const changed = follow(type);
  if (changed) { sample = false; cleared = null; }
  clearTimeout(timer);
  if (type !== 'historyUndo' && type !== 'historyRedo') {
    if (changed) improve(changed, false);
    timer = setTimeout(() => { if (!composing && document.activeElement === ta) { improve([ta.selectionStart, ta.selectionStart], true); writing = ta.selectionStart; refresh(); } }, 1300);
  }
  writing = ta.selectionStart;
  refresh();
}
let composing = false;
ta.addEventListener('compositionstart', () => { composing = true; });
ta.addEventListener('compositionend', () => { composing = false; typed('insertText'); });
ta.addEventListener('input', e => { if (busy) return; if (composing || e.isComposing) { follow(); refresh(); return; } typed(e.inputType); });
ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement === ta || !pop.hidden || sample) return; clearTimeout(timer); improve(null, true); refresh(); }, 150));

/* ---- changing one word ---- */
ta.addEventListener('click', e => {
  if (ta.selectionStart !== ta.selectionEnd) return;
  for (const el of under.querySelectorAll('mark')) for (const r of el.getClientRects())
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3) return openPop(marks[el.dataset.i]);
  closePop();
});
function openPop(m, focus) {
  if (!$('plain').hidden) meant();
  openMark = m; draw();
  const el = [...under.querySelectorAll('mark')].find(x => marks[x.dataset.i] === m); if (!el) return;
  const now = last.slice(m.s, m.e), mine = bare(m, m.orig), kids = [];
  const line = document.createElement('p'); line.textContent = `You typed “${mine}”.`; kids.push(line);
  const add = (label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.onclick = fn; kids.push(b); };
  for (const a of m.alts || []) if (a !== now) add(bare(m, a), () => swap(m, a));
  add(`Settle for “${mine}”`, () => { swap(m, m.orig, true); say(`Very well. “${mine}” it is.`); }, 'keep');
  pop.replaceChildren(...kids); pop.hidden = false;
  const box = $('canvas').getBoundingClientRect(), rects = el.getClientRects(), r = rects[rects.length - 1];
  pop.style.left = Math.max(8, Math.min(r.left - box.left, box.width - pop.offsetWidth - 8)) + 'px';
  pop.style.top = r.bottom - box.top + 6 + 'px';
  if (focus) { pop.querySelector('button').focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
}
function closePop() { if (pop.hidden) return; pop.hidden = true; openMark = null; draw(); }
function swap(m, text, keep) {
  const d = text.length - (m.e - m.s), s = m.s, e = m.e;
  pop.hidden = true; openMark = null;
  ta.focus({ preventScroll: true });
  if (writing > last.length) writing = -1;
  writing = writing < 0 ? s + text.length : writing >= e ? writing + d : Math.min(writing, s + text.length);
  put(s, e, text, writing);
  for (const x of marks) if (x.s >= e) { x.s += d; x.e += d; }
  m.e = s + text.length;
  if (keep) m.kept = true; else { m.lead = m.lead ? text.search(/\s/) + 1 : 0; m.born = performance.now(); }
  refresh();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { closePop(); ta.focus({ preventScroll: true }); } });
addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== ta && !e.target.closest('#recent')) closePop(); });

/* ---- buttons ---- */
$('levels').addEventListener('change', e => { level = +e.target.value; say(['Merely well read, then. This applies to what you type next.', 'Insufferable, from your next word on.', 'Tenured. Nobody can stop you now.'][level]); save(); });
$('copy').addEventListener('click', async () => {
  const text = $('plain').hidden ? last : plainOf(0, last.length).src;
  try { await navigator.clipboard.writeText(text); say('Copied. Inflict it on someone.'); }
  catch { ta.focus(); ta.select(); say(document.execCommand('copy') ? 'Copied. Inflict it on someone.' : 'Could not copy. The text is selected, so press ⌘C or Ctrl+C.'); }
});
function meant() {
  const on = $('plain').hidden; closePop();
  $('plain').hidden = !on; ta.hidden = on; under.hidden = on;
  $('meant').textContent = on ? 'Restore the grandeur' : 'Show what I meant'; $('meant').setAttribute('aria-pressed', on); draw();
}
$('meant').addEventListener('click', meant);
$('clear').addEventListener('click', () => {
  if (!$('plain').hidden) meant();
  closePop(); clearTimeout(timer);
  if (cleared) { load(cleared); cleared = null; } else if (last) { const s = state(); load({ text: '', marks: [], level }); cleared = s; }
  refresh(); ta.focus();
});

/* ---- starting up ---- */
function load(s) {
  last = ta.value = s.text || ''; marks = (s.marks || []).map(m => ({ lead: 0, ...m, born: -1e4 })); writing = last.length; sample = !!s.sample;
  level = s.level ?? 1; $('level-' + level).checked = true;
}
function start(data) {
  let s = data && typeof data.text === 'string' ? data : null;
  if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (s && typeof s.text === 'string') load(s);
  else { load({ text: SAMPLE, sample: true }); let n = 11; improve(null, true, () => (n = (n * 16807) % 2147483647) / 2147483647); for (const m of marks) m.born = -1e4; }
  draw();
}
const hot = window.claude?.hot;
hot?.snapshot?.(state);
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
