/* node test.js            run the checks
 * node test.js "a line"   show one line at each level, with the parts of speech */
const P = require('./engine.js');
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const go = (t, o = {}) => P.apply(t, P.transform(t, o));
if (process.argv[2]) {
  const t = process.argv[2];
  for (let level = 0; level < 3; level++) console.log(go(t, { level, debug: level ? null : k => console.log(k.map(x => x.text + '/' + (x.tag || '')).join(' ')) }));
  process.exit();
}
/* [plain, must match, must not match]: checked at every level with 40 random seeds. */
const CASES = [
  // One spelling, several parts of speech
  ['We went for a run.', /pedestrian sprint/], ['He runs a small company.', /superintends|presides/, /gallop/], ['The river runs fast.', /gallops|accelerates|locomotes/],
  ['I run every day.', /gallop|accelerate|locomote/], ['I bought a light blue shirt.', /light (cerulean|azure|.*ly)/], ['The bag is light.', /substantial|imponderable/],
  ['Light the candle.', /Ignite/], ['Turn on the light.', /luminary/], ['I like my dog.', /fondness|admire|esteem|appreciate/], ['He swims like a dog.', /not unlike|in the manner of/],
  ['I was present.', /^I was present\.$/], ['The present is here.', /munificence/], ['He has a cold.', /affliction/], ['It is cold.', /frigid|glacial|gelid/],
  ['I love you.', /^I .*(adore|venerate|cherish|adoration)/], ['Their love was real.', /devotion|affection/], ['I need a break.', /hiatus/], ['I got up early.', /prematurely|ungodly/],
  ['If you work hard, you win.', /assiduously|strenuously/, /arduous/], ['That is hard work.', /arduous/], ['The rock is hard.', /adamantine|unyielding/],
  // One word, several meanings
  ['I sat by the bank of the river.', /embankment/, /pecuniary|financial/], ['I put money in the bank.', /repository|temple of finance/, /embankment/],
  ['The app has a bug.', /aberration|irregularity/, /arthropod/], ['A bug flew by.', /arthropod|interloper/], ['My old friend is here.', /longstanding/], ['An old man sat down.', /^A superannuated|^An antediluvian|^A venerable|^An? \w+ly/],
  ['Turn right at the light.', /dextrally/], ['You are right.', /correct/],
  // Verbs and what follows them
  ['He ate.', /sustenance|mastication|refreshment/], ['He ate the pie.', /masticated|ingurgitated|partook/], ['The cake was eaten by me.', /masticated|ingurgitated|partaken lavishly of/],
  ['She looked at him.', /scrutinized|contemplated|examination of/, / at him/], ['I gave it up.', /relinquished it/], ['I gave up.', /capitulated|aspiration/], ['Pick it up.', /(Elevate|Retrieve) it\./],
  ['Turn the light off.', /^Turn/, /otate|eorient/], ['She gave him a book.', /upon him a/], ['Give it to me.', /it to me/], ['I made him cry.', /compelled him to/],
  ['I want to go home.', /my domicile/], ['She went home.', /her domicile/], ['They went to bed.', /their bedchamber|nocturnal chambers/], ['I hope you feel better.', /you (find yourself|are possessed)/],
  ['He said he was hungry.', /opined|proclaimed|pontificated/], ['I know that you hate me.', /^I know that/], ['She told me to stop.', /me to (cease|desist)/],
  ['I hope it rains tomorrow so that school is closed.', /it precipitates.* that an? /],
  ['I am writing to say hello.', / to (articulate|enunciate|give|opine|pontificate)/, /corresponding/], ['I wrote to my mom.', /corresponded with/],
  // Tense and agreement
  ['I put it away.', /stowed|sequestered/], ['Where did you put the book?', /did you (deposit|situate|station) /], ['I read books every day.', /(peruse|pore over|perform) /], ['The dog sleeps.', /slumbers|reposes|luxuriates/],
  ['She is taller than me.', /more \w/], ['He is the best player.', /most \w/], ['The people are nice.', /individuals|members|hominids/], ["The kids' toys broke.", /(juveniles|humans|individuals)' /],
  // a / an
  ['He is a good boy.', /an? /, /\ba [aeio]|\ban [^aeiou]/], ['It was a big dog.', /./, /\ba [aeio]|\ban [^aeiouh]/], ['She had an old hat.', /./, /\ba [aeio]|\ban [^aeiou]/],
  // Contractions
  ["It's going to rain.", /^It is going to precipitate/], ["It's been fun.", /^It has been/], ["I can't.", /cannot/], ["Don't you know?", /^Don't you/], ["He's gone home.", /^He has/],
  // Things to leave alone
  ['Bill lives in Apple Valley.', /Bill .* Apple Valley/], ['See https://example.com/big-dog now', /https:\/\/example\.com\/big-dog/], ['Email big@dog.com today', /big@dog\.com/],
  ['I used to work here.', /used to/], ['Call me Ishmael.', /^Call me Ishmael\.$/], ['He is kind of quiet.', /kind of/], ['', /^$/],
  ['The big dog', /./, /undefined|null|NaN|[[\]%@_]/]
];
let bad = 0;
for (const [plain, yes, no] of CASES) {
  const seen = new Set();
  for (let level = 0; level < 3; level++) for (let s = 1; s <= 40; s++) {
    const out = go(plain, { level, rng: seeded(s * 7919) });
    if (!yes.test(out) || (no && no.test(out)) || /undefined|\bnull\b|\[|\]|%|_/.test(out)) seen.add(out);
  }
  if (seen.size) { bad++; console.log('FAIL ' + plain + '\n     ' + [...seen].slice(0, 3).join('\n     ')); }
}
/* Typing one character at a time must never touch the unfinished word, and must settle on complete text. */
{
  const text = 'I gave the big dog some food and he was very happy. Then we picked it up.';
  for (let c = 1; c <= text.length; c++) for (const e of P.transform(text.slice(0, c), { caret: c, rng: seeded(c) })) {
    if (e.e >= c && /\w$/.test(text.slice(0, c))) { bad++; console.log('FAIL touched the word being typed:', text.slice(0, c), e); }
    if (/gave/.test(e.orig) && c < text.indexOf('dog')) { bad++; console.log('FAIL decided too early:', text.slice(0, c)); }
  }
}
console.log(bad ? bad + ' failing' : 'all ' + CASES.length + ' cases pass', '·', P.size, 'entries');
process.exit(bad ? 1 : 0);
