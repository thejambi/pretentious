/* Pretentious: the engine. No dependencies; runs in a browser or in Node.
 *
 *   text -> tokens -> part of speech for each (Viterbi over a small hand-set grammar)
 *        -> meaning, from what follows and what is nearby -> synonym, inflected to fit
 */
(function (root) {
const L = root.PRETENTIOUS_LEXICON || require('./lexicon.js');
const set = s => new Set(s.trim().split(/\s+/));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* ---------- English inflection ---------- */
const VOWEL = /[aeiou]/;
const doubling = set(L.doubling);
const irregular = {};
for (const row of L.irregularOut.split(';')) { const [b, d, n] = row.trim().split(' '); irregular[b] = [d, n]; if (d === b + b.slice(-1) + 'ed') doubling.add(b); }
const double = w => doubling.has(w) ? w + w.slice(-1) : w;
const addS = w => /(s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /^(go|do|undergo|forgo|undertgo)$/.test(w) ? w + 'es' : w + 's';
const addED = w => /e$/.test(w) ? w + 'd' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ied' : double(w) + 'ed';
const addING = w => /ie$/.test(w) ? w.slice(0, -2) + 'ying' : /[^eoy]e$/.test(w) && w !== 'be' ? w.slice(0, -1) + 'ing' : double(w) + 'ing';
const NOUNS_ODD = { man: 'men', woman: 'women', gentleman: 'gentlemen', gentlewoman: 'gentlewomen', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', knife: 'knives', wife: 'wives', life: 'lives', leaf: 'leaves', shelf: 'shelves', wolf: 'wolves', fish: 'fish', sheep: 'sheep', deer: 'deer', matriarch: 'matriarchs', patriarch: 'patriarchs', stomach: 'stomachs', loaf: 'loaves', extremity: 'extremities', ovum: 'ova', phenomenon: 'phenomena', apparatus: 'apparatuses', potato: 'potatoes', tomato: 'tomatoes', hero: 'heroes', aircraft: 'aircraft', shambles: 'shambles', paraphernalia: 'paraphernalia', progeny: 'progeny' };
const plural = w => has(NOUNS_ODD, w) ? NOUNS_ODD[w] : addS(w);
const HEAD_END = / (of|for|in|to|at|from|by|on|upon|with|en) /;
function pluralPhrase(p) {
  const m = HEAD_END.exec(p), cut = m ? m.index : p.length;
  const head = p.slice(0, cut), i = head.lastIndexOf(' ') + 1;
  return head.slice(0, i) + plural(head.slice(i)) + p.slice(cut);
}
const PEOPLE = {
  i: ['I', 'myself', 'my', 'am', 'was'], you: ['you', 'yourself', 'your', 'are', 'were'],
  he: ['he', 'himself', 'his', 'is', 'was'], she: ['she', 'herself', 'her', 'is', 'was'],
  it: ['it', 'itself', 'its', 'is', 'was'], we: ['we', 'ourselves', 'our', 'are', 'were'],
  they: ['they', 'themselves', 'their', 'are', 'were']
};
function verbPhrase(p, tag, who) {
  const i = p.indexOf(' '), rest = i < 0 ? '' : p.slice(i);
  let v = i < 0 ? p : p.slice(0, i), adv = '';
  if (/ly$/.test(v) && rest && !/^rely$/.test(v)) {            // "positively loathe"
    const j = p.indexOf(' ', i + 1); adv = v + ' '; v = j < 0 ? p.slice(i + 1) : p.slice(i + 1, j);
    return adv + verbPhrase(p.slice(i + 1), tag, who);
  }
  if (v === 'be') {
    if (tag === 'V') return who === undefined ? null : who && who.finite ? who[3] + rest : p;
    if (tag === 'VG') return 'being' + rest;
    if (tag === 'VN') return 'been' + rest;
    if (!who) return null;
    return (tag === 'VD' ? who[4] : who[3]) + rest;
  }
  if (tag === 'VZ') v = addS(v);
  else if (tag === 'VG') v = addING(v);
  else if (tag === 'VD') v = has(irregular, v) ? irregular[v][0] : addED(v);
  else if (tag === 'VN') v = has(irregular, v) ? irregular[v][1] : addED(v);
  return v + rest;
}
const YOO = /^(eu|ew|ubi|uni(?!n|m)|us[aeu]|ut[ei]|ur[ei]|one\b|once\b)/i;
const article = w => (/^(hour|honest|honor|heir)/i.test(w) || (/^[aeiou]/i.test(w) && !YOO.test(w))) ? 'an' : 'a';

/* ---------- Reading the lexicon ---------- */
const forms = Object.create(null);           // surface form -> [{entry, tag, deg}]
const addForm = (f, entry, tag, deg) => { const a = forms[f] || (forms[f] = []); if (!a.some(x => x.entry === entry && x.tag === tag)) a.push({ entry, tag, deg }); };
function parseMeanings(s) {
  return s.split(';').map(part => {
    part = part.trim();
    if (!part) return null;
    const m = /^([^:{|]*)(?:\{([^}]*)\})?:\s*(.*)$/.exec(part);
    const when = m ? m[1].trim() : '', near = m && m[2] && m[2].trim();
    return { when, near: near ? set(near) : null, pattern: when[0] === '+' ? when.slice(1).trim().split(' ') : null,
      syns: (m ? m[3] : part).split('|').map(x => x.trim()).filter(Boolean) };
  }).filter(Boolean);
}
const lines = s => s.trim().split('\n').map(l => { const i = l.indexOf(' > '); return [l.slice(0, i).trim(), l.slice(i + 3)]; }).filter(x => x[0]);
const entries = [];
const entry = (pos, lemma, body) => { const e = { pos, lemma, meanings: parseMeanings(body) }; entries.push(e); return e; };

function verbForms(e, base, past, part) {
  const cvc = past && past === base + base.slice(-1) + 'ed';
  if (cvc) doubling.add(base);
  past = past || addED(base); part = part || past;
  addForm(base, e, 'V'); addForm(addS(base), e, 'VZ'); addForm(addING(base), e, 'VG');
  addForm(past, e, 'VD'); addForm(part, e, 'VN');
  if (base === 'get') addForm('got', e, 'VN');
}
for (const [h, b] of lines(L.verbs)) { const [x, y, z] = h.split(/\s+/); verbForms(entry('V', x, b), x, y, z); }
const separable = new Set(L.separable.split(',').map(x => x.trim()));
const compounds = [];
for (const [h, b] of lines(L.nouns)) {
  const pl = h[0] === '~', w = pl ? h.slice(1) : h, e = entry('N', w, b);
  if (pl) { addForm(w, e, 'NS'); e.fixed = true; continue; }
  if (w.includes(' ')) { const i = w.lastIndexOf(' ') + 1; compounds.push([w, e, 'N'], [w.slice(0, i) + plural(w.slice(i)), e, 'NS']); continue; }
  addForm(w, e, 'N'); addForm(plural(w), e, 'NS');
}
const ODD_DEGREES = { good: ['better', 'best'], bad: ['worse', 'worst'] };
for (const [h, b] of lines(L.adjectives)) {
  const e = entry('ADJ', h, b); addForm(h, e, 'ADJ');
  let d = ODD_DEGREES[h];
  if (!d && h.length < 8 && !/(ed|ous|ful|ing|al|nt|en|ry)$/.test(h) || /^(angry|hungry|scary|empty|dry)$/.test(h)) {
    const s = /e$/.test(h) ? h.slice(0, -1) : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'i' : /^[^aeiou]+[aeiou][gtdnm]$/.test(h) ? h + h.slice(-1) : h;
    d = [s + 'er', s + 'est'];
  }
  if (d) { addForm(d[0], e, 'ADJ', 'more'); addForm(d[1], e, 'ADJ', 'most'); }
}
for (const [h, b] of lines(L.adverbs)) addForm(h, entry('ADV', h, b), 'ADV');
const small = Object.create(null);
for (const [h, b] of lines(L.small)) small[h] = entry('SMALL', h, b);
const phrases = Object.create(null);         // first word -> [{words, entry, tag, start, stop}]
const addPhrase = (text, e, tag) => {
  const start = text[0] === '^', stop = text.slice(-1) === '$', words = text.replace(/[\^$]/g, '').split(' ');
  (phrases[words[0]] || (phrases[words[0]] = [])).push({ words, entry: e, tag, start, stop });
};
for (const [h, b] of lines(L.phrases)) addPhrase(h, entry('PHRASE', h.replace(/[\^$]/g, ''), b));
for (const c of compounds) addPhrase(...c);
for (const k in phrases) phrases[k].sort((a, b) => b.words.length - a.words.length || b.stop - a.stop);

/* ---------- Which parts of speech can a word be? ---------- */
const closed = Object.create(null);
const close = (tag, words) => { for (const w of words.split(' ')) (closed[w] || (closed[w] = [])).push(tag); };
close('DET', 'the a an this that these those some any no each every either neither both all what which whatever');
close('POSS', 'my your his her its our their whose');
close('PRS', 'i we they you'); close('PR3', 'he she it this that everyone everybody someone somebody anyone nobody everything something nothing anything one who there');
close('PRO', 'me him her us them you it this that these those myself yourself himself herself itself ourselves themselves mine yours hers ours theirs everyone everybody someone somebody anyone nobody everything something nothing anything');
close('PREP', 'of in on at by for with from into onto over under above below between among through during against toward towards without within behind beyond across along around near after before until since about like inside outside off up down out past despite except per upon beside besides as than via');
close('PART', 'up down out off on in away back over around along through apart together');
close('CONJ', 'and or but because if although though while whereas unless when whenever where wherever why how before after until since as than so that nor');
close('MOD', 'will would can could shall should may might must');
close('BE', "am is are was were"); close('BEV', 'be'); close('BEN', 'been'); close('BEG', 'being');
close('HAVE', 'have has had having'); close('DO', 'do does did');
close('TO', 'to'); close('NEG', 'not'); close('NUM', 'one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred thousand million');
close('INTJ', 'yes no hi hey hello bye goodbye wow oops ok okay please oh ah well yeah yep nope thanks alas ugh hmm');
close('ADV', 'not so too very then there how as');
close('ADJ', 'many much few more most own such less');
const extra = Object.create(null);
for (const t in L.extra) for (const w of set(L.extra[t])) {
  const put = (f, tag) => (extra[f] || (extra[f] = [])).push(tag);
  if (t === 'N') { put(w, 'N'); put(plural(w), 'NS'); }
  else if (t === 'V') { put(w, 'V'); put(addS(w), 'VZ'); put(addING(w), 'VG'); put(addED(w), 'VD'); put(addED(w), 'VN'); }
  else put(w, t);
}
for (const [f, tags] of Object.entries({ shook: 'VD', lent: 'VD VN', led: 'VD VN', hung: 'VD VN', meant: 'VD VN', swung: 'VD VN', stuck: 'VD VN ADJ', shot: 'VD VN', struck: 'VD VN', tore: 'VD', torn: 'VN', wrapped: 'VD VN', beat: 'VD', blew: 'VD', shone: 'VD', hidden: 'VN', shaking: 'VG', done: 'ADJ', going: 'VG', fed: 'VD VN', felt: 'VD VN' })) extra[f] = (extra[f] || []).concat(tags.split(' '));

const CONTRACT = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": "he 's", "she's": "she 's", "it's": "it 's", "that's": "that 's", "there's": "there 's", "what's": "what 's", "who's": "who 's", "where's": "where 's", "how's": "how 's", "here's": 'here is', "let's": 'let us',
  "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "i'll": 'i will', "you'll": 'you will', "he'll": 'he will', "she'll": 'she will', "it'll": 'it will', "we'll": 'we will', "they'll": 'they will', "that'll": 'that will', "there'll": 'there will',
  "i'd": "i 'd", "you'd": "you 'd", "he'd": "he 'd", "she'd": "she 'd", "we'd": "we 'd", "they'd": "they 'd", "it'd": "it 'd",
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "can't": 'can not', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not', "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "mustn't": 'must not'
};
const FIRST = { am: 'BE', are: 'BE', is: 'BE', "'s": 'BE', "'d": 'MOD', will: 'MOD', have: 'HAVE', not: 'NEG', us: 'PRO' };

/* A little prior knowledge about words that are usually one thing. */
const BIAS = {};
for (const x of `like:V1 love:V1 want:V2 need:V1 look:V1 run:V.5 walk:V.5 work:V.5 play:V1 call:V1 help:V1 show:V.5 watch:V1.5 smell:V.5 plan:N.5 drink:V.5 answer:V.5 fight:V.3 dance:V1 cook:V1 visit:V.5 text:V.3 order:N.3 rest:N.5 hope:V1 guess:V1 laugh:V.5 smile:V.5 cry:V1 move:V1 stay:V1 try:V1 open:ADJ.5 close:V.3 clean:V.3 dry:ADJ1 warm:ADJ1 cool:ADJ1 cold:ADJ.4 hot:ADJ1 light:N.5 right:ADJ.3 left:VD.5 present:N.3 mean:V.5 kind:N.3 fast:ADV.3 hard:ADJ.1 pretty:ADV.2 back:PART1 well:ADV1 still:ADV1 just:ADV2 only:ADV1 even:ADV2 so:ADV.5 that:DET.3 her:POSS.5 his:POSS1 time:N1 people:NS2 school:N1 water:N1 book:N1 hand:N1 head:N1 face:N1 people:NS1 place:N1 picture:N1 fun:N.5 home:ADV.7 there:PR3.5 outside:ADV.5 inside:PREP.5 fall:V.5 train:N1 park:N1 park:N1 fish:N1 store:N1 shop:N.5 dream:N.5 start:V.8 stop:V1 end:N.5 turn:V.8 break:V.8 cut:V.8 hit:V1 kick:V1 push:V1 pull:V1 drop:V1 throw:V1 catch:V1 make:V1 think:V1 feel:V1 let:V1 whole:ADJ1 long:ADJ1 last:ADJ1 own:ADJ1 sleep:V.5 live:V1 change:V.5 surprise:N.3 share:V1 save:V1 kiss:V.5 hug:V.5 taste:V.5 burn:V1 return:V.5 practice:N.5 increase:V.3 itch:V.5 bark:V1 chase:V1 bite:V.5 exercise:N.5 study:V.8 rain:N.5 snow:N.5 smart:ADJ1 lay:V.5 lie:V.2 saw:VD2 little:ADJ1 no:DET1 one:NUM.5 more:ADJ.3`.split(' ')) {
  const [w, r] = x.split(':'), m = /^([A-Z0-9]*?)([\d.]+)$/.exec(r.replace('PR3.5', 'PR3 .5').split(' ')[0]) ;
  if (r === 'PR3.5') BIAS[w] = { PR3: 0.5 }; else if (m) BIAS[w] = { [m[1]]: +m[2] };
}

/* ---------- The grammar: how happily does one part of speech follow another? ---------- */
const T = {};
const ALL = 'START END COMMA DET POSS PRS PR3 PRO PREP PART CONJ MOD BE BEV BEN BEG HAVE DO TO NEG NUM INTJ N NS PN V VZ VD VN VG ADJ ADV'.split(' ');
for (const a of ALL) T[a] = Object.fromEntries(ALL.map(b => [b, 0]));
const rule = (from, spec) => { for (const f of from.split(' ')) for (const s of spec.split(' ')) { const m = /^(PR3|[A-Z]+)(-?[\d.]+)$/.exec(s); T[f][m[1]] = +m[2]; } };
const ANYV = v => `V${v} VZ${v} VD${v} VN${v} VG${v}`;
rule('START', 'DET1 POSS1 PRS2 PR32 V.3 VZ-2 VD-1.5 VN-1.5 VG.3 N0 NS.5 ADJ-.2 ADV.5 PRO-2 PART-1 INTJ2 BEV-1');
rule('COMMA', 'PRO-1 PART-1 INTJ.5');
rule('DET', 'N3 NS2.5 ADJ3 NUM1 PN1 V-5 VZ-4 VD-4 VN.8 VG.5 ADV-.5 PREP-2.5 PART-3 PRS-4 PR3-4 PRO-4 BE0 MOD0 HAVE-2 DO-2 CONJ-2 DET-3 POSS-3 TO-2 END-1');
rule('POSS', 'N3 NS3 ADJ3 NUM1 PN0 V-5 VZ-5 VD-5 VN.3 VG.5 ADV-.8 PREP-4 PART-4 PRS-4 PR3-4 PRO-4 BE-3 MOD-3 HAVE-3 DO-3 CONJ-3 DET-4 POSS-4 TO-3 END-2 COMMA-2');
rule('PRS', 'V3 VD3 VZ-4 VN-2 VG-1 BE3 MOD3 HAVE3 DO2 ADV1.5 NEG0 N-4 NS-4 ADJ-3 DET-3 POSS-3 PRS-4 PR3-4 PRO-3 PREP-1.5 PART-3 PN-2 END-1');
rule('PR3', 'VZ3 VD3 V-3 VN-2 VG-1 BE3 MOD3 HAVE3 DO2 ADV1.5 N-4 NS-4 ADJ-2 DET-3 POSS-3 PRS-3 PR3-4 PRO-3 PREP-1.5 PART-3 PN-2 END-1');
rule('PRO', 'PREP1.5 PART2 V0.3 VZ-2 VD-.5 ADJ.6 ADV1 N-1.5 NS-.8 DET1 POSS.5 END1 COMMA1 TO1.5 CONJ1 PRS-1 PR3-1 BE-2 MOD-2 VG.5 VN-1');
rule('PREP', 'DET2 POSS2 N1 NS1.2 PN1.5 ADJ.8 VG1.6 PRO2 PR3-1 PRS-2 V-4 VZ-4 VD-4 VN-1.5 NUM1 ADV-.5 PREP-1 PART-2 BE-3 MOD-3 HAVE-2 DO-3 END-1 TO-1 CONJ-1');
rule('PART', 'DET1 POSS1 N0 NS.3 ADJ0 V-3 VZ-3 VD-2 VN-2 VG0 PREP1 PRO.5 END1.5 COMMA1 CONJ1 TO1 ADV.8');
rule('CONJ', 'DET1 POSS1 PRS2 PR32 N.5 NS.5 ADJ.5 V.3 VZ.2 VD.5 VN-.5 VG.3 PRO-1 END-1 PART-1.5');
rule('MOD', 'V4 BEV4 HAVE2 DO1.5 NEG2 ADV1 PRS1.5 PR31.5 N-3 NS-3 ADJ-2 VZ-4 VD-4 VN-3 VG-3 DET-1 POSS-1 END0');
rule('DO', 'V3 HAVE1.5 NEG2 ADV1 PRS2 PR32 DET.3 POSS.3 N-1 NS.3 ADJ-1 VZ-4 VD-4 VN-3 VG-3 PRO-1');
rule('BE BEV BEN BEG', 'VG3 VN2.5 ADJ3 DET2 POSS1.5 PREP1.5 PART.5 ADV1.8 N-.5 NS-.3 PN0 V-5 VZ-5 VD-5 NEG2 PRS1 PR31 NUM1 PRO.5 BEG1 END0 TO.5');
rule('HAVE', 'VN3.2 BEN4 DET-.5 POSS-.5 N-.5 NS-.2 ADJ-.5 VD-5 V-5 VZ-5 VG-2 NEG1.5 PRS1 PR31 ADV1 TO-1 PRO-1 END-1');
rule('TO', 'V3.2 BEV4 HAVE1.5 DO1 DET2 POSS2 N1 NS1 PN1.5 PRO1.5 VG-.5 VZ-4 VD-4 VN-2 ADJ0 NUM.5 PREP-2 PART-2 ADV0');
rule('NEG', 'V2 VG2 VN1.5 ADJ1.5 DET1 POSS.5 ADV1.2 N-.5 BEV2 HAVE1 PREP.5 VZ-2 VD-2');
rule('NUM', 'NS3 N1 ADJ.8 V-2 VD-.5 VZ-1 VG-1');
rule('INTJ', 'COMMA1 END1 PRS1 PR31 DET.5');
rule('N', 'VZ1.5 VD2 V-1.6 VN0 VG.3 BE2 MOD2 HAVE1.5 DO1 PREP1.6 PART.6 CONJ1 COMMA1 END1.2 N.6 NS.6 ADJ-1.5 ADV.6 DET-.8 POSS-.8 PRO-1.5 PRS0 PR30 TO1 NEG0 NUM-.5 PN-.5');
rule('NS', 'V1.8 VD2 VZ-3 VN0 VG.3 BE2 MOD2 HAVE1.5 DO1 PREP1.6 PART.6 CONJ1 COMMA1 END1.2 N-1.5 NS-1.2 ADJ-.8 ADV.6 DET-.8 POSS-.8 PRO-1.5 PRS0 PR30 TO1');
rule('PN', 'VZ2 VD2.2 V-1 BE2 MOD2 HAVE1.5 DO1 PREP1 CONJ1 COMMA1 END1 PN2 N.5 NS0 ADJ-1.5');
rule('V VZ VD', 'DET2 POSS2 PRO2.2 PREP1.5 PART2 ADV1 ADJ.4 N.5 NS1 PN1 TO1.5 END1 COMMA.8 V-3 VZ-4 VD-2.5 VN-1.5 VG.6 NUM1 PRS0 PR30 CONJ.6 BE-3 MOD-3 HAVE-3 DO-3');
rule('VG', 'DET2 POSS2 PRO2 PREP1.4 PART2 ADV1 ADJ.4 N.8 NS1 PN1 TO1.5 END1 COMMA.8 V-3 VZ-1.5 VD-1 VN-1.5 VG0 NUM1 BE1 MOD.5 CONJ.6');
rule('VN', 'DET.8 POSS.8 PRO.8 PREP1.7 PART2 ADV1 ADJ0 N1 NS1 TO1.2 END1 COMMA.8 V-3 VZ-2.5 VD-2 VG0 BE-1.5 CONJ.6');
rule('ADJ', 'N3 NS3 PN.5 ADJ1 V-3 VZ-2.5 VD-2 VN-1 VG.2 PREP.8 PART-1 CONJ.8 COMMA.6 END.3 TO1 ADV0 DET-1.5 POSS-1.5 PRO-1.5 NUM0');
rule('ADV', 'V1.6 VZ1.6 VD1.6 VN1.6 VG1 ADJ2 ADV1.2 DET.6 POSS.6 PREP.8 PART.3 N-1 NS-.5 END1 COMMA1 PRS.8 PR3.8 BE.5 MOD.5 HAVE.5 CONJ.6 TO.5 PRO-.5');

const SUFFIX = [[/ly$/, { ADV: 1 }], [/(tion|sion|ment|ness|ity|ship|hood|ism|ance|ence)$/, { N: 1 }], [/(tions|sions|ments|ities|isms|ers|ors|ists)$/, { NS: 1 }],
  [/(ous|ful|ive|able|ible|less|ish|ical|ary)$/, { ADJ: 1 }], [/ing$/, { VG: 0.6, N: 0, ADJ: -0.2 }], [/ed$/, { VD: 0.3, VN: 0.3, ADJ: 0 }], [/(er|or|ist)$/, { N: 0.6, ADJ: -0.6 }],
  [/[^su]s$/, { NS: 0.5, VZ: 0 }], [/(al|ic|y)$/, { ADJ: 0.2, N: 0.2 }]];

function candidates(tok) {
  const low = tok.low, out = {}, put = (t, w = 0) => { if (!(t in out) || out[t] < w) out[t] = w; };
  if (tok.contract) return { [tok.contract[0]]: 0 };
  if (tok.proper) return { PN: 0 };
  for (const t of closed[low] || []) put(t, 0.4);
  if (low === 'have' || low === 'had' || low === 'has' || low === 'having' || low === 'do' || low === 'does' || low === 'did') put(low.startsWith('h') ? 'HAVE' : 'DO', 0.6);
  for (const f of forms[low] || []) put(f.tag);
  for (const t of extra[low] || []) put(t);
  if (!Object.keys(out).length) {
    const poss = /^(.+)'s$|^(.+s)'$/.exec(low);
    if (poss) { tok.possessive = true; const b = poss[1] || poss[2]; tok.bare = b; put('POSS', 0); if (poss[1]) put('BE', -1.2); return out; }
    if (low.includes('-')) return { ADJ: 0.3, N: 0 };
    const s = SUFFIX.find(([re]) => re.test(low));
    if (s) for (const t in s[1]) put(t, s[1][t]); else { put('N', 0.5); put('ADJ', -0.4); put('V', -0.4); }
  }
  const b = BIAS[low]; if (b) for (const t in b) if (t in out) out[t] += b[t];
  return out;
}

function tagAll(toks) {
  let prev = [{ out: 'START', score: 0, back: null, tok: null, tag: null }];
  for (const tok of toks) {
    let cand;
    if (tok.kind === 'p') cand = { [tok.stop ? 'START' : tok.quote ? 'QUOTE' : 'COMMA']: 0 };
    else if (tok.kind === 'num') cand = { NUM: 0 };
    else if (tok.kind !== 'w') cand = { PN: 0 };
    else cand = candidates(tok);
    if (cand.QUOTE === 0) continue;                                   // quotes and brackets are invisible to the grammar
    const next = [];
    for (const tag in cand) {
      let best = null;
      for (const p of prev) {
        const t = T[p.out][tag === 'START' ? 'END' : tag];
        const s = p.score + (t || 0) + cand[tag];
        if (!best || s > best.score) best = { score: s, back: p };
      }
      const out = tok.contract ? tok.contract[1] : tag;
      next.push({ out, tag, score: best.score, back: best.back, tok });
    }
    prev = next;
  }
  let best = prev.reduce((a, b) => (b.score > a.score ? b : a));
  for (; best && best.tok; best = best.back) { best.tok.tag = best.tag; best.tok.out = best.out; }
  toks.forEach((t, i) => {                                            // "said that dinner was ready"
    const p = toks[i - 1];
    if (t.low === 'that' && p && p.low === 'so' && clauseAhead(toks, i)) t.tag = t.out = 'CONJ';
    if (t.low === 'that' && t.tag === 'DET' && p && /^V/.test(p.tag) && (forms[p.low] || []).some(f => f.entry.pos === 'V' && f.entry.meanings.some(m => m.when === 'c')) && clauseAhead(toks, i)) t.tag = t.out = 'CONJ';
  });
  // "I put", "we read": the spelling does not show the tense, so go by the rest of the sentence.
  toks.forEach((t, i) => {
    if (!/^(V|VD)$/.test(t.tag) || !(forms[t.low] || []).some(f => f.tag === 'V') || !forms[t.low].some(f => f.tag === 'VD')) return;
    let j = i - 1; while (toks[j] && /^(ADV|NEG)$/.test(toks[j].tag)) j--;
    if (toks[j] && /^PR/.test(toks[j].tag) && toks[j - 1] && /^(DO|MOD)$/.test(toks[j - 1].out)) j--;
    const p = toks[j]; if (!p || p.stop || /^(TO|MOD|DO|V|VD|PRO)$/.test(p.tag)) { t.tag = t.out = 'V'; return; }
    let past = 0, now = 0;
    for (const dir of [-1, 1]) for (let k = i + dir; toks[k] && !toks[k].stop; k += dir) {
      const u = toks[k]; if (u.tag === 'VD' || /^(was|were|did|had|yesterday|ago)$/.test(u.low)) past++;
      else if (u.tag === 'VZ' || (u.tag === 'V' && !/^(TO|MOD|DO|NEG)$/.test((toks[k - 1] || {}).tag)) || /^(is|are|am|every|always|usually|often|never|sometimes)$/.test(u.low)) now++;
    }
    t.tag = t.out = now > past ? 'V' : 'VD';
  });
}

/* ---------- Tokens ---------- */
const TOKEN = /(https?:\/\/\S+|[^\s@]+@[^\s@]+\.\w+|[@#]\w+|\w+\.(?:com|org|net|io|gov|edu)\b\S*)|([A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿ]+)*(?:(?<=s)['’](?=\s))?)|(\d[\d.,:]*\w*)|(\n+)|([^\s])/g;
function tokenize(src) {
  const toks = []; let m; TOKEN.lastIndex = 0;
  let fresh = true;
  while ((m = TOKEN.exec(src))) {
    const t = { s: m.index, e: m.index + m[0].length, text: m[0], i: toks.length };
    t.kind = m[1] ? 'raw' : m[2] ? 'w' : m[3] ? 'num' : 'p';
    if (t.kind === 'p') {
      t.stop = !!m[4] || /[.?!;:…]/.test(m[0]); t.quote = /["“”'‘’()[\]*_]/.test(m[0]);
      if (t.stop) fresh = true;
    } else {
      t.low = m[0].toLowerCase().replace(/’/g, "'"); t.first = fresh; fresh = false;
      if (t.kind === 'w') {
        t.caps = m[0].length > 1 && m[0] === m[0].toUpperCase();
        t.cap = m[0][0] !== m[0][0].toLowerCase();
        if (CONTRACT[t.low]) { const [a, b] = CONTRACT[t.low].split(' '); t.contract = [a === 'here' ? 'ADV' : a === 'let' ? 'V' : (closed[a] || ['N'])[0] === 'DET' ? 'PR3' : (closed[a] || ['N'])[0], FIRST[b]]; if (a === 'do' || a === 'does' || a === 'did') t.contract[0] = 'DO'; }
      }
    }
    toks.push(t);
  }
  // Capitals: a name, unless it starts a sentence, or the whole sentence is being shouted.
  const words = toks.filter(t => t.kind === 'w' && t.text.length > 1), shout = words.length > 2 && words.filter(t => t.caps).length > words.length * 0.6;
  for (const t of toks) if (t.kind === 'w' && t.cap && t.low !== 'i' && !/^i'/.test(t.low)) {
    if (shout) continue;
    if (!t.first || (t.caps && !closed[t.low])) t.proper = !(t.caps && forms[t.low] && t.text.length > 3);
    else if (!forms[t.low] && !extra[t.low] && !closed[t.low] && !small[t.low] && !phrases[t.low] && !CONTRACT[t.low] && !SUFFIX.slice(0, 5).some(([re]) => re.test(t.low))) t.proper = true;
  }
  return toks;
}

/* ---------- Context tests ---------- */
const isWord = t => t && t.kind === 'w';
const sameSentence = (toks, i, j) => { for (let k = Math.min(i, j); k <= Math.max(i, j); k++) if (toks[k].stop) return false; return true; };
function nearby(toks, i, wanted) {
  let n = 0;
  for (const dir of [-1, 1]) { n = 0;
    for (let j = i + dir; toks[j] && !toks[j].stop && n < 7; j += dir) {
      if (!isWord(toks[j])) continue; n++;
      const low = toks[j].low.replace(/'s$/, '');
      if (wanted.has(low) || (forms[low] || []).some(f => wanted.has(f.entry.lemma))) return true;
    }
  }
  return false;
}
const FINITE = /^(VZ|VD|BE|MOD|HAVE|DO)$/;
const SUBJ = { i: 'i', we: 'we', they: 'they', he: 'he', she: 'she' };
const TIME = /^(day|night|week|month|year|time|morning|evening|afternoon|weekend|minute|hour|summer|winter)s?$/;
function clauseAhead(toks, i) {
  const n = toks[i + 1]; if (!isWord(n)) return false;
  if (n.low === 'that' && toks[i + 2] && isWord(toks[i + 2]) && !/^(PREP|COMMA)$/.test(toks[i + 2].tag)) return n.tag !== 'DET' || clauseAhead(toks, i + 1);
  if (has(SUBJ, n.low.split("'")[0]) || n.tag === 'PRS' || n.tag === 'PR3') return true;
  for (let j = i + 1; j < i + 7 && toks[j] && toks[j].kind !== 'p'; j++) {
    if (j > i + 1 && (FINITE.test(toks[j].tag) || (toks[j].tag === 'V' && toks[j - 1].tag === 'NS'))) return !/^(who|which|that)$/.test(toks[j - 1].low);
    if (toks[j].tag === 'CONJ' || toks[j].tag === 'TO') return false;
  }
  return false;
}
function following(toks, i) {       // what comes after a verb or small word
  const n = toks[i + 1];
  if (!n || n.kind === 'p') return 'i';
  if (n.kind === 'num') return 'n';
  if (n.kind === 'raw') return 't';
  if (n.tag === 'DET' || n.tag === 'ADJ') { const nn = toks[i + 2]; if (isWord(nn) && TIME.test(nn.low) && /^(last|next|this|every|all|that|each)$/.test(n.low)) return 'i'; }
  if (/^(what|how|who|where|when|why|which|whether|if|whose)$/.test(n.low)) return 'wh';
  if (n.tag === 'NUM') return 'n';
  if (n.tag === 'TO') { const nn = toks[i + 2]; return !nn || /^(V|BEV|HAVE|DO)$/.test(nn.tag) ? 'to' : 'i'; }
  if (n.tag === 'VG') return 'ing';
  if (n.tag === 'ADJ') { let j = i + 1; while (toks[j] && /^(ADJ|ADV)$/.test(toks[j].tag)) j++; return toks[j] && /^(N|NS)$/.test(toks[j].tag) ? 't' : 'adj'; }
  if (n.tag === 'ADV') { const k = following(toks, i + 1); return k === 'adj' ? 'adj' : 'i'; }
  if (/^(DET|POSS|PRO|N|NS|PN|PRS|PR3)$/.test(n.tag)) return 't';
  return 'i';
}
const OBJ = /^(me|you|him|her|it|us|them|myself|yourself|himself|herself|this|that)$/;
function nominal(t) { return t && (t.kind === 'num' || /^(DET|POSS|N|NS|ADJ|NUM|PN)$/.test(t.tag)); }
/* Returns {end, obj} if the +pattern matches from token i+1, 'wait' if it might once more is typed, else null. */
function matchPattern(pat, toks, i, open) {
  let j = i + 1, obj = null;
  for (const p of pat) {
    const t = toks[j];
    if (!t) return open && (j > i + 1 || p !== '@') ? 'wait' : p === '~.' ? { end: j - 1, obj } : null;
    if (p[0] === '~') {
      const ok = p === '~.' ? t.kind === 'p' : p === '~NP' ? nominal(t) : p === '~ADJ' ? /^(ADJ)$/.test(t.tag) && following(toks, j - 1) === 'adj' : /^(V|BEV)$/.test(t.tag);
      return ok ? { end: j - 1, obj } : null;
    }
    if (!isWord(t)) return null;
    if (p === '@') {
      if (!OBJ.test(t.low) || (t.low === 'her' || t.low === 'that' || t.low === 'this') && t.tag !== 'PRO') return null;
      obj = t.text;
    } else if (t.low !== p) return null;
    j++;
  }
  return { end: j - 1, obj };
}
function subject(toks, i) {
  const who = subjectOf(toks, i); if (!who) return who;
  let j = i - 1; while (j >= 0 && /^(ADV|NEG)$/.test(toks[j].tag)) j--;
  const finite = j >= 0 && !toks[j].stop && !/^(TO|MOD|DO|BE|BEV|V|VD|VZ|VN|VG|PRO)$/.test(toks[j].tag);
  return finite ? Object.assign([...who], { finite }) : who;
}
function subjectOf(toks, i) {
  let far = null;
  for (let j = i - 1, n = 0; j >= 0 && n < 9; j--, n++) {
    const t = toks[j]; if (t.stop) break;
    if (!isWord(t)) continue;
    const w = t.low.split("'")[0];
    if (t.tag === 'PRS' || (t.tag === 'PR3' && PEOPLE[w])) return PEOPLE[w];
    if (t.tag === 'CONJ' && /^(because|if|when|while|although|though|that)$/.test(t.low)) break;
    if (/^(N|NS|PN)$/.test(t.tag)) {
      if (j > 0 && /^(PREP|TO)$/.test(toks[j - 1].tag)) continue;
      const p2 = toks[j - 2], p1 = toks[j - 1];
      const bare = j === i - 1 && toks[i].tag === 'V';                // "watched the kids play"
      if (!bare && p1 && /^(DET|POSS|ADJ)$/.test(p1.tag) && p2 && /^(PREP|TO|V|VD|VZ|VG)$/.test(p2.tag)) continue;
      if (!bare && p1 && /^(V|VD|VZ|VG)$/.test(p1.tag)) continue;
      if (t.tag === 'NS') return PEOPLE.they;
      if (!far) far = t;
      if (/^(man|boy|dad|father|brother|son|husband|king|boyfriend|grandpa|guy)$/.test(w)) return PEOPLE.he;
      if (/^(woman|girl|mom|mother|sister|daughter|wife|queen|girlfriend|grandma)$/.test(w)) return PEOPLE.she;
      if (/^(dog|cat|car|phone|computer|bird|house|store|horse|cow|puppy|kitten|bug|robot|dragon|company|weather)$/.test(w)) return PEOPLE.it;
      return null;
    }
  }
  if (!far) { for (let j = i - 1; j >= 0 && !toks[j].stop; j--) if (isWord(toks[j]) && toks[j].tag === 'PRS' && PEOPLE[toks[j].low.split("'")[0]]) return PEOPLE[toks[j].low.split("'")[0]]; }
  // An order: "Go home."
  let k = i - 1; while (k >= 0 && !toks[k].stop) k--;
  if (k === i - 1 && toks[i].tag === 'V') return PEOPLE.you;
  return null;
}

/* ---------- Putting it together ---------- */
const recent = new Map();
const EMBELLISH = 'preternaturally ineffably quintessentially unabashedly incontrovertibly irredeemably unconscionably transcendentally'.split(' ');
const cased = (out, tok) => tok.caps && tok.text.length > 1 && tok.low !== "i'm" && tok.low !== "i'd" && tok.low !== "i'll" && tok.low !== "i've" ? out.toUpperCase() : tok.cap ? out[0].toUpperCase() + out.slice(1) : out;

function fill(syn, who) {
  if (!/\[/.test(syn)) return syn;
  if (!who) return null;
  return syn.replace('[self]', who[1]).replace('[poss]', who[2]).replace('[subj]', who[0]);
}
function choose(key, options, level, rng) {
  if (options.length === 1) return 0;
  const last = recent.get(key);
  let pool = options.map((_, i) => i);
  if (level === 0) pool = pool.slice(0, Math.max(1, Math.ceil(options.length / 3)));
  if (level === 2) pool = pool.slice(Math.floor(options.length / 2));
  if (pool.length > 1) pool = pool.filter(i => i !== last);
  const i = pool[Math.floor(rng() * pool.length)];
  recent.set(key, i);
  return i;
}
const wordsAfter = (toks, i, lead) => { let n = 0; for (let j = i + 1; toks[j]; j++) { if (toks[j].kind === 'p' && !toks[j].quote) return 99; if (toks[j].kind !== 'p') n++; if (n >= lead) break; } return n; };

/* src: plain text.  opt: { frozen: [[s,e]...], caret, flush, level, rng }
 * Returns edits [{s, e, lead, text, orig, alts, key}] in order; `lead` is the length of an included "a "/"an ". */
function transform(src, opt = {}) {
  const level = opt.level ?? 1, rng = opt.rng || Math.random, caret = opt.caret ?? -1, flush = opt.flush ?? (caret < 0);
  let toks = tokenize(src);
  if (caret >= 0) {                                                     // the word being typed is not a word yet
    const cur = toks.find(t => t.kind !== 'p' && t.s <= caret && caret <= t.e);
    if (cur) { if (cur.i === toks.length - 1) toks.pop(); else cur.busy = true; }
  }
  tagAll(toks);
  const frozen = opt.frozen || [], cold = t => frozen.some(([s, e]) => t.s < e && t.e > s);
  const edits = [];
  const emit = (a, b, outs, key, allowNoArticle) => {                   // tokens a..b become one of outs
    const A = toks[a], B = toks[b];
    for (let j = a; j <= b; j++) if (toks[j].busy || cold(toks[j])) return;
    outs = [...new Set(outs)];
    const k = choose(key, outs, level, rng);
    let s = A.s, lead = 0;
    const p = toks[a - 1];
    let texts = outs.map(o => cased(o, A));
    if (p && (p.low === 'a' || p.low === 'an') && p.kind === 'w' && /^ +$/.test(src.slice(p.e, A.s)) && !cold(p) && !p.busy) {
      s = p.s;
      texts = texts.map(o => { const art = article(o); return (p.cap ? art[0].toUpperCase() + art.slice(1) : art) + src.slice(p.e, A.s) + o; });
      lead = 1;
    }
    const text = texts[k];
    edits.push({ s, e: B.e, lead: lead ? text.indexOf(' ') + 1 : 0, text, orig: src.slice(s, B.e), alts: texts, key });
  };

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (!isWord(t) || t.proper && !phrases[t.low]) continue;
    const ready = lead => flush || wordsAfter(toks, i, lead) >= lead;
    const atEnd = !flush;                                               // more words may be coming

    /* 1. Fixed expressions and compound nouns */
    let hit = null, hold = false;
    for (const ph of phrases[t.low] || []) {
      if (ph.start && !t.first && !(toks[i - 1] && toks[i - 1].kind === 'p')) continue;
      let j = 0; while (j < ph.words.length && isWord(toks[i + j]) && toks[i + j].low === ph.words[j]) j++;
      if (j < ph.words.length) { if (!toks[i + j] && atEnd) hold = true; continue; }
      const after = toks[i + j];
      if (ph.stop && after && after.kind !== 'p') continue;
      if (ph.stop && !after && atEnd) { hold = true; continue; }
      if (ph.words.some((_, k) => k && toks[i + k].proper) && ph.tag) continue;
      hit = ph; break;
    }
    if (hold) continue;
    if (hit) {
      const b = i + hit.words.length - 1, m = hit.entry.meanings.find(m => !m.near || nearby(toks, i, m.near));
      const next = toks[b + 1];
      if (!hit.tag && !next && atEnd && hit.words.length === 1 && !ready(1)) { continue; }
      if (m && m.syns[0] !== '-') {
        let outs = m.syns.filter(x => x !== '-');
        if (hit.tag) { if (next && /^(N|NS)$/.test(next.tag)) outs = outs.filter(o => !HEAD_END.test(o)); if (hit.tag === 'NS') outs = outs.map(pluralPhrase); }
        if (outs.length) emit(i, b, outs, hit.entry.lemma);
      }
      i = b; continue;
    }

    /* 2. No one of quality uses contractions */
    if (t.contract) {
      const n = toks[i + 1]; if (!ready(1)) continue;
      if (/n't$/.test(t.low) && n && /^(PRS|PR3)$/.test(n.tag)) continue;            // "don't you"
      if (/^(PRS|PR3)$/.test(t.contract[0]) && (!n || n.kind === 'p') && !/n't$/.test(t.low)) continue;
      let [a, b] = CONTRACT[t.low].split(' ');
      if (b === "'s") b = n && (n.tag === 'VN' && !/^(done|broken|called|made|lost)$/.test(n.low) || /^(been|got)$/.test(n.low)) ? 'has' : 'is';
      if (b === "'d") b = n && (n.tag === 'VN' || /^(better|been)$/.test(n.low)) ? 'had' : 'would';
      if (a === 'i') a = 'I';
      emit(i, i, [a === 'can' ? 'cannot' : a + ' ' + b], t.low); continue;
    }

    /* 3. Small words */
    const kind = following(toks, i);
    if (small[t.low] && (t.tag !== 'V' && t.tag !== 'VZ')) {
      if (!ready(2)) continue;
      const next = toks[i + 1];
      const code = kind === 'n' ? 'n' : /^(DET|ADJ)$/.test(t.tag) ? 't' : kind === 'ing' ? 'ing' : clauseAhead(toks, i) ? 'c' : kind === 't' ? 't' : next && /^(ADJ|NUM)$/.test(next.tag) ? 't' : kind;
      const m = small[t.low].meanings.find(m => (!m.when || m.when === code || (m.when === 't' && code === 'n')) && (!m.near || nearby(toks, i, m.near)));
      if (m) {
        const prev = toks[i - 1], after = prev && /^(DET|POSS)$/.test(prev.tag);
        let outs = m.syns.filter(x => x !== '-' && !(after && /_$/.test(x))).map(x => x.replace(/_$/, ''));
        if (next && next.low === 'else') outs = [];
        if (outs.length) emit(i, i, outs, t.low);
        if (outs.length || m.syns[0] === '-') continue;
      }
      if (/^(PREP|CONJ|PR3|PRO|DET)$/.test(t.tag)) continue;
    }

    /* 4. Ordinary words */
    const low = t.possessive ? t.bare : t.low;
    const found = (forms[low] || []).filter(f => t.possessive ? f.tag === 'N' || f.tag === 'NS' : f.tag === t.tag);
    if (!found.length) continue;
    const many = new Set([...Object.keys(candidates({ ...t })), ...(found[0].entry.meanings.length > 1 ? ['x'] : [])]).size > 1;
    const f = found[0], { entry: en, tag } = f, prev = toks[i - 1], next = toks[i + 1];

    if (en.pos === 'V') {
      if (/^(V|VZ|VD)$/.test(tag) && prev && /^(DET|POSS)$/.test(prev.tag)) continue;     // "a break": some noun we lack
      const patterns = en.meanings.some(m => m.pattern);
      const pronounNext = next && OBJ.test(next.low || '');
      const passive = tag === 'VN' && (() => { for (let j = i - 1; j >= 0 && j > i - 4; j--) { if (/^BE/.test(toks[j].out)) return true; if (!/^(ADV|NEG)$/.test(toks[j].tag)) return false; } return false; })();
      const attrib = prev && /^(DET|POSS|ADJ)$/.test(prev.tag) && next && /^(N|NS|ADJ)$/.test(next.tag) && /^(VN|VG)$/.test(tag);
      let done = false, wait = false;
      if (!attrib) for (const m of en.meanings) {
        if (!m.pattern || (m.near && !nearby(toks, i, m.near))) continue;
        let r = matchPattern(m.pattern, toks, i, atEnd), gap = false;
        if (!r && !m.pattern.includes('@') && separable.has(en.lemma + ' ' + m.pattern[0]) && (m.pattern.length === 1 || m.pattern[1] === '~NP')) {
          r = matchPattern(['@', m.pattern[0]], toks, i, atEnd); gap = !!r;
        }
        if (r === 'wait') { wait = true; continue; }
        if (!r) continue;
        // "write to Bob" is one thing; "writing to say" is another.
        if (m.pattern[m.pattern.length - 1] === 'to' && !/ to$/.test(m.syns[0])) {
          const after = toks[r.end + 1];
          if (!after && atEnd) { wait = true; continue; }
          if (after && /^(V|BEV)$/.test(after.tag)) continue;
        }
        const who = subject(toks, i), obj = r.obj;
        // An intransitive reading ("woke up") cannot take the swallowed pronoun.
        const outs = m.syns.filter(x => x !== '-').map(x => {
          x = fill(x, who); if (!x) return null;
          x = verbPhrase(x, tag, who); if (!x) return null;
          return obj ? (x.includes('@') ? x.replace('@', obj) : x + ' ' + obj) : x;
        }).filter(Boolean);
        if (wait) break;
        if (outs.length) emit(i, r.end, outs, en.lemma + ' ' + m.when);
        i = r.end; done = true; break;
      }
      if (done) continue;
      if (wait) { if (!toks.slice(i).some((x, k) => k && x.kind === 'p' && !x.quote)) continue; }
      if (!ready(patterns && kind === 't' ? 4 : 2)) continue;
      // "turned the light off": a separated particle changes the meaning, so stand back.
      if (patterns && kind === 't' && !passive) {
        let sep = false;
        for (let j = i + 2; j < i + 6 && toks[j] && toks[j].kind !== 'p'; j++) {
          if (/^(PREP|TO|CONJ)$/.test(toks[j].tag) && toks[j].tag !== 'PREP') break;
          if (/^(up|down|on|off|out|away|back|apart|together)$/.test(toks[j].low) && en.meanings.some(m => m.pattern && m.pattern.length === 1 && m.pattern[0] === toks[j].low)) { const a = toks[j + 1]; if (!a || !/^(DET|POSS|N|NS|PN)$/.test(a.tag)) sep = true; break; }
        }
        if (sep) continue;
      }
      // An unknown particle ("run up", "make off") is an idiom we do not know.
      if (!attrib && next && next.tag === 'PART' && !passive && /^(up|down|off|out|away|over|apart|along)$/.test(next.low)) continue;
      const clause = !passive && clauseAhead(toks, i);
      const codes = attrib ? ['t', 'i'] : passive ? ['t'] : kind === 'wh' ? ['wh', 't'] : clause ? ['c', kind === 'i' ? 'i' : 't'] : kind === 'n' ? ['t'] : kind === 'adj' ? ['adj', 'i'] : kind === 'ing' ? ['ing'] : kind === 'to' ? ['to', 'i'] : [kind];
      let m = null;
      for (const c of codes) { m = en.meanings.find(m => !m.pattern && (m.when === c || m.when === '' || m.when === '*') && (!m.near || nearby(toks, i, m.near))); if (m) break; }
      if (!m) continue;
      if (clause && kind !== 'wh' && m.when === 't' && en.meanings.some(x => x.when === 'c')) continue;
      const who = subject(toks, i);
      const outs = m.syns.filter(x => x !== '-').map(x => {
        if (attrib && x.includes(' ')) return null;
        if (/ that_$/.test(x)) x = next && next.low === 'that' ? x.slice(0, -6) : x.slice(0, -1);
        x = fill(x, who); return x && verbPhrase(x, tag, who);
      }).filter(Boolean);
      if (outs.length && m.syns[0] !== '-') emit(i, i, outs, en.lemma);
      continue;
    }

    if (!ready(many ? 2 : 1)) continue;
    if (en.pos === 'ADV') {
      if (t.low === 'well' && (t.first || (prev && prev.kind === 'p'))) continue;
      const code = next && /^(ADJ|ADV)$/.test(next.tag) ? 'adj' : clauseAhead(toks, i) ? 'c' : kind;
      const m = en.meanings.find(m => (!m.when || m.when === code) && (!m.near || nearby(toks, i, m.near)));
      if (!m || m.syns[0] === '-') continue;
      if (/^(here|now|today|tonight|soon|inside|outside)$/.test(t.low) && prev && /^(PREP|DET)$/.test(prev.tag)) continue;
      emit(i, i, m.syns, en.lemma); continue;
    }

    const m = en.meanings.find(m => (!m.when || m.when === '*') && (!m.near || nearby(toks, i, m.near)) || (m.when === '' && !m.near));
    if (!m || m.syns[0] === '-') continue;
    let outs = m.syns.filter(x => x !== '-');
    if (en.pos === 'ADJ') {
      const attributive = next && /^(N|NS|ADJ|PN)$/.test(next.tag) || (prev && prev.tag === 'DET' && !(next && next.kind === 'p' && false));
      outs = outs.filter(x => !(attributive && /_$/.test(x)) && !(f.deg && (/_$/.test(x) || /^(more|most|of) /.test(x)))).map(x => x.replace(/_$/, ''));
      if (f.deg) outs = outs.map(x => f.deg + ' ' + x);
      else if (level === 2 && rng() < 0.4 && !(prev && /^(ADV|ADJ)$/.test(prev.tag))) {
        const e = EMBELLISH[Math.floor(rng() * EMBELLISH.length)];
        outs = outs.map(x => x.includes(' ') ? x : e + ' ' + x);
      }
    } else {
      const art = prev && (prev.low === 'a' || prev.low === 'an');
      const modifies = next && /^(N|NS)$/.test(next.tag);
      if (modifies && !t.possessive && TIME.test(t.low) || tag === 'N' && prev && prev.low === 'all') continue;
      if (t.low === 'home' && !(prev && /^(DET|POSS|ADJ)$/.test(prev.tag))) continue;               // "at home"
      outs = outs.filter(x => !(/_$/.test(x) && (art || tag === 'NS')) && !((modifies || t.possessive) && HEAD_END.test(x))).map(x => x.replace(/_$/, ''));
      if (tag === 'NS' && !en.fixed) outs = outs.map(x => pluralPhrase(x.replace('%', '')));
      if (t.possessive) outs = outs.map(x => x + (/s$/.test(x) && tag === 'NS' ? "'" : "'s"));
      if (modifies && next && !t.possessive && prev && prev.tag === 'N') continue;                 // do not pile up three nouns
    }
    if (en.pos === 'N') outs = outs.map(x => x[0] !== '%' ? x : tag === 'N' && !t.possessive && !(next && /^(N|NS)$/.test(next.tag)) && !(prev && /^(DET|POSS|ADJ|NUM|N|PN)$/.test(prev.tag)) ? article(x.slice(1)) + ' ' + x.slice(1) : x.slice(1));
    if (outs.length) emit(i, i, outs, en.lemma);
  }
  if (opt.debug) opt.debug(toks);
  return edits;
}
function apply(src, edits) { let out = '', at = 0; for (const e of edits) { out += src.slice(at, e.s) + e.text; at = e.e; } return out + src.slice(at); }

const api = { transform, apply, article, size: entries.length };
root.Pretentious = api;
if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
