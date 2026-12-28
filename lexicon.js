/* Pretentious: the lexicon.
 *
 * One line per plain word:   word [past [participle]] > meaning ; meaning ; ...
 * A meaning is               when{nearby words}: synonym | synonym | synonym
 * The first meaning whose conditions hold is used. Synonyms run from merely affected to unbearable.
 *
 * when, for verbs            t      has an object            ("eat the pie", or passive "was eaten")
 *                            i      has no object            ("we eat.")
 *                            c      followed by a clause     ("think it is", "know that")
 *                            wh     followed by what/how/why ...  (falls back to t)
 *                            to     followed by to + verb    ("want to go")
 *                            ing    followed by an -ing word ("stop talking")
 *                            adj    followed by an adjective ("feel sad")
 *                            +words those exact words follow, and are swallowed ("look +at")
 *                                   @ stands for me/you/him/her/it/us/them; put it in the synonym too.
 *                                   the pairs in L.separable also catch "pick it up".
 * when, for small words      t      followed by a noun phrase
 *                            c      followed by a clause
 *                            n      followed by a number
 *                            adj    followed by an adjective or adverb
 * (blank or *)               any time
 *
 * {nearby words}             at least one is in the same sentence, within seven words
 * -                          deliberately leave the word alone
 * [self] [poss] [subj]       myself, my, I... to match the subject (skipped if the subject is unclear)
 * ~word                      a noun that is always plural
 * synonym_                   adjective: only after the noun ("is beyond reproach")
 *                            noun: never after "a", never plural.  small word: never after "the" or "my"
 * that_                      add "that", unless the writer already did
 * ~ADJ ~V ~NP ~.             in a +pattern: must come next, but is not swallowed
 * %synonym                   noun: supply "a" when the plain word had none ("eat dinner" / "eat an evening repast")
 * ^phrase  phrase$           only at the start of a sentence; only before punctuation
 */
(function (root) {
const L = {};

L.verbs = `
eat ate eaten > +up: devour in [poss] entirety | consume to the final morsel; t: masticate | ingurgitate | partake lavishly of; i: partake of sustenance | engage in mastication | indulge in gastronomic refreshment
drink drank drunk > t: imbibe | quaff | ingurgitate; i: imbibe | partake of liquid refreshment
sleep slept > +in: prolong [poss] nocturnal repose; i: slumber | repose in the arms of Morpheus | luxuriate in unconsciousness
wake woke woken > +@ up: rouse @ from slumber | wrest @ from the arms of Morpheus; +up ~NP: rouse; +up: emerge from slumber | rejoin the realm of the conscious | relinquish the embrace of Morpheus; t: rouse; i: emerge from slumber
walk > t{dog puppy}: chaperone; +away: withdraw in a stately manner; +home: perambulate homeward; t: traverse; i: perambulate | promenade | ambulate upon [poss] lower extremities
run ran run > +out of: exhaust the available reserves of | deplete the entire inventory of; +away: abscond | flee with considerable alacrity; +into{friend mom dad brother sister teacher boss neighbor man woman someone old}: encounter fortuitously; +into: collide with; +over: vehicularly flatten; +late: trail lamentably behind [poss] schedule; t{company business team store shop office club school department show country city restaurant farm}: superintend | preside magisterially over; t{program code script test app software command}: execute | initiate the computational processes of; t{race marathon mile miles lap laps}: compete athletically in; i{program code engine computer car app software machine server}: operate | function mechanistically; i{nose water faucet}: exude continuously; t: -; i: gallop bipedally | accelerate pedestrially | locomote with great celerity
go went gone > +to bed: retire to [poss] bedchamber | withdraw to the nocturnal chambers; +to sleep: succumb to somnolence | surrender to the embrace of Morpheus; +home: repair to [poss] domicile | betake [self] to [poss] domicile; +shopping: embark upon a mercantile expedition; +outside: venture into the open air; +out: sally forth; +back: return whence [subj] came | retrace [poss] steps; +away: absent [self] | take [poss] leave; +on: persist | proceed interminably; +through: undergo | endure; +wrong: miscarry; +for a walk: embark upon a constitutional; +for a run: embark upon a pedestrian sprint; adj: -; ing: embark upon | sally forth for; t: -; i: proceed | peregrinate | venture forth
come came come > +home: return to [poss] domicile; +from: originate from | trace [poss] provenance to; +up with: devise | conceive of | excogitate; +back: make a triumphant return; +in: effect an entrance; +over: pay a social call; +on: -; +true: attain fruition; +out: emerge; to: -; ing: -; i: arrive | materialize | make [poss] grand entrance
leave left > t{behind alone}: -; t{tip note message}: bequeath; t{house home room school office work job building town city country party place restaurant store church}: vacate | take [poss] leave of | extricate [self] from; t: abandon | forsake; i: depart | effect a departure | take [poss] leave
see saw seen > c: discern | apprehend; t{movie film show play game}: spectate upon | attend a screening of; t: behold | espy | ocularly perceive; i: possess the faculty of vision
look > +at: scrutinize | contemplate | conduct an ocular examination of; +for: seek | conduct an exhaustive search for; +like: bear a marked resemblance to; +forward to: anticipate with palpable relish; +@ up: research @; +up ~NP: research; +after: assume custodianship of; +into: investigate assiduously; +around: survey the environs; +out: exercise the utmost vigilance; adj: appear | present as; i: gaze | direct [poss] ocular attention
watch > t{tv television movie show film game video videos match}: spectate upon | passively consume; t: observe | surveil | contemplate; +out: exercise the utmost vigilance; i: observe
hear heard > c: ascertain aurally; +about: receive intelligence concerning; t: aurally perceive | apprehend by means of the ear; i: possess the faculty of audition
listen > +to: attend aurally to | lend a discerning ear to; i: attend aurally | lend a discerning ear
say said > c: opine | proclaim | pontificate; t: articulate | enunciate | give utterance to; i: opine | pontificate
tell told > +@ to: exhort @ to | enjoin @ to; +@ about: apprise @ of | regale @ with particulars of; t{story joke joke tale stories jokes}: recount | -; t: apprise | inform | notify; i: divulge
talk > +to: converse with | engage in discourse with | hold a colloquy with; +with: engage in discourse with | confabulate with; +about: discourse upon | expatiate upon | pontificate upon; t: -; i: converse | confabulate | hold forth
speak spoke spoken > +to: address | engage in discourse with; +about: discourse upon; t: articulate; i: orate | discourse | hold forth
ask > +for: solicit | petition for; +@ to: entreat @ to | beseech @ to; +@ out: solicit @ for a romantic engagement; wh: inquire; t: interrogate | query; c: inquire; i: inquire
answer > t: respond to | furnish a rejoinder to; i: respond | proffer a rejoinder
think thought > +about: ruminate upon | contemplate | cogitate upon; +of: conceive of; c: postulate | opine | hold the considered opinion that_ | surmise; i: cogitate | ruminate | philosophize
know knew known > +how to: possess the requisite expertise to; +about: possess some cognizance of; wh: -; c: -; t: possess a comprehensive acquaintance with; i: possess the requisite knowledge
want > to: aspire | yearn | harbor an ardent desire; t: desire | covet | hanker after; i: yearn
need > to: find it imperative; t: require | necessitate | find indispensable; i: -
like > to: delight in every opportunity; ing: derive considerable satisfaction from | relish; t: appreciate | harbor a fondness for | find much to admire in | harbor considerable esteem for
love > to: take unparalleled delight in any opportunity; ing: take unparalleled delight in; t: adore | venerate | inordinately cherish | harbor an all-consuming adoration for
hate > to: positively loathe; ing: abominate | harbor a visceral antipathy toward; t: abhor | execrate | harbor a visceral antipathy toward
enjoy > ing: derive immeasurable gratification from; t: relish | savor | derive immeasurable gratification from
hope > c: aspire fervently that_ | entertain the optimistic expectation that_; to: aspire; +for: aspire to; i: entertain optimism
try > to: endeavor | strive valiantly; +out: audition; +on: appraise the sartorial suitability of; t: sample | experiment with; i: endeavor | exert [self]
start > to: commence; ing: commence | inaugurate the process of; t{car engine truck motor}: induce the ignition of; +over: recommence from first principles; t: commence | inaugurate | instigate; i: commence | get ceremoniously underway
begin began begun > to: commence; ing: commence; t: inaugurate | commence; i: commence
stop stopped > ing: desist from | discontinue | abstain from; to: -; t: curtail | arrest the progress of | forestall; i: desist | cease and desist
finish > ing: conclude | reach the culmination of; t: conclude | consummate | effect the completion of; i: conclude
end > +up: ultimately find [self]; t: terminate | precipitate the conclusion of; i: terminate | culminate
keep kept > ing: persist in | persevere in; +on: persevere in; adj: remain; t: retain | maintain custody of
make made > +sure: ascertain | verify beyond all doubt; +sense: possess logical coherence; +fun of: ridicule | subject to derision; +up: fabricate | concoct from whole cloth; +it: prevail | arrive triumphantly; +a mistake: commit an egregious error; +friends: cultivate acquaintanceships; +money: accrue pecuniary gain; +the bed: restore the bedclothes to respectability; +out: discern; +@ ~ADJ: render @; +@ ~V: compel @ to; t{dinner lunch breakfast food sandwich soup cake cookies pizza bread coffee tea pancakes pie salad}: concoct | gastronomically assemble | orchestrate the preparation of; t{decision choice}: arrive at; t: fabricate | manufacture | engender
do did done > +the dishes: launder the crockery | restore the crockery to a state of immaculacy; +the laundry: attend to the ablution of [poss] garments; t{homework work job task chores dishes laundry project assignment taxes exercise exercises}: execute | discharge | acquit [self] of; t: undertake | effectuate; i: -
get got gotten > +up: arise | attain verticality | assume an upright posture; +out of: extricate [self] from; +rid of: dispose of | divest [self] of; +to know: cultivate an acquaintance with; +along with: maintain cordial relations with; +home: attain [poss] domicile; +married: enter into the bonds of matrimony; +dressed: attire [self]; +ready: make the requisite preparations; +lost: become geographically disoriented; +back: return; +better: convalesce | undergo amelioration; +worse: deteriorate; +in trouble: incur censure; +in: gain ingress to; +out: egress; +on: embark upon; +off: disembark from; +over: surmount; to: be afforded the privilege; adj: become; ing: -; t: procure | acquire | obtain; i: -
have had had > +to: find it imperative to | consider it incumbent upon [self] to; +fun: revel in merriment; +a good time: revel in merriment; +no idea: possess not the faintest inkling; t{lunch dinner breakfast coffee tea drink snack dessert supper}: partake of; t{party meeting picnic barbecue}: convene; t{cold flu headache fever cough}: be afflicted with; t: possess | be the proud custodian of; i: -
give gave given > +up on: abandon all hope in; +@ up: relinquish @; +up ~NP: relinquish; +up: capitulate | relinquish all aspiration; +back: repatriate; +away: donate; +in: acquiesce; +@ ~NP: bestow upon @ | confer upon @; t: bestow | confer | proffer; i: contribute philanthropically
take took taken > +off{plane airplane flight jet}: become airborne; +off: divest [self] of | doff; +off ~.: effect a hasty departure; +out{trash garbage}: jettison; +care of: assume custodianship of | minister to; +a nap: engage in a diurnal slumber; +a shower: perform [poss] ablutions; +a bath: immerse [self] in the bathwaters; +a break: indulge in a brief hiatus; +a walk: embark upon a constitutional; +a picture of: immortalize photographically; +a look at: peruse; +a look: conduct a cursory inspection; +place: transpire; +over: usurp control of; +up: adopt as an avocation; +apart: disassemble; t{bus train car taxi cab subway plane boat}: avail [self] of; t{medicine pill pills}: self-administer; t{class course test exam}: undertake; t{time long hours hour minutes forever}: consume; t: appropriate | commandeer | assume possession of
put put > +on: don | adorn [self] with; +off: procrastinate with respect to | postpone; +away: stow | sequester; +out: extinguish; +up with: tolerate | endure with saintly forbearance; +together: assemble; +down: relinquish; t: deposit | situate | station
let let > +@ know: apprise @ | notify @; +@ in: grant @ ingress; +@ go: relinquish @; +@ ~V: permit @ to | grant @ leave to; +go of: relinquish; t: -
use > t: utilize | employ | avail [self] of
find found > +out: ascertain | discover to [poss] astonishment; +it: deem it; c: ascertain; t: discover | locate | unearth
lose lost > +weight: diminish [poss] corporeal mass; t{game match race war fight}: suffer an ignominious defeat in; t: misplace | be bereft of | forfeit; i: suffer an ignominious defeat
win won > t: triumph in | emerge victorious from; i: emerge victorious | triumph resplendently
buy bought > t: purchase | procure | acquire by means of pecuniary exchange
sell sold > +out: compromise [poss] principles; t: vend | purvey | divest [self] of
pay paid > +for: remunerate the vendor for | defray the cost of; +attention to: be attentive to; +attention: exercise diligent concentration; t: remunerate | compensate; i: furnish remuneration
work > +out{gym exercise morning weights}: engage in vigorous calisthenics; +out: reach a satisfactory resolution; +on: labor assiduously upon; +at: be gainfully employed at; +for: be in the employ of; t: -; i{phone computer car machine app code button light tv remote printer internet wifi plan idea}: function as intended | operate satisfactorily; i: toil | labor industriously | exert [self] professionally
play > +with: cavort with | frolic with; t{guitar piano violin drums music song trumpet flute instrument}: perform upon | coax melodies from; t{game games soccer football basketball baseball tennis golf chess cards video}: engage in; i: frolic | cavort | disport [self]
help > +out: render assistance; +@ ~V: assist @ to; +@: assist @ | come to the succor of @; t: assist | succor; i: render assistance | furnish succor
write wrote written > +down: transcribe; +to: correspond with; +about: expound in prose upon; t: compose | pen | author; i: compose prose | wield the pen
read read > t: peruse | pore over | perform a close reading of; i: peruse literature | indulge in literary pursuits
type > t: laboriously transcribe; i: operate the keyboard | tap out prose
call > +off: rescind; +back: reciprocate the telephonic overtures of; +@ ~.: telephone @; t{phone mom dad doctor police boss office friend}: telephone | establish telephonic contact with; t: -; i: telephone
text > t: transmit an epistolary message to; i: engage in electronic correspondence
send sent > t: dispatch | transmit | consign to the post
bring brought > +up: broach the subject of; +back: repatriate; t: convey | transport | escort
carry > +on: persevere; +out: execute; t: transport | convey
hold held > +on: persevere momentarily; +up: impede; t: grasp | clutch | retain within [poss] grasp
open > t: unseal | unfasten; i: become ajar
close > t: seal | effect the closure of; i: conclude [poss] operations
shut shut > +up: observe silence | refrain from further vocalization; +down: discontinue; t: seal | occlude
turn > +right: pivot dextrally; +left: pivot sinistrally; +on: activate | energize; +off: deactivate | extinguish; +around: reverse [poss] orientation; +into: metamorphose into | undergo transmogrification into; +down: decline; +up: materialize unexpectedly; +out: transpire; adj: become; t: rotate | reorient; i: pivot | reorient [self]
sit sat > +down: assume a seated posture | become sedentary | lower [self] into a seated posture; t: -; i: be seated | repose upon [poss] posterior | assume a sedentary posture
stand stood > +up: assume an upright posture | attain verticality; +up for: champion; t: tolerate; i: maintain a vertical posture
lie lay lain > +down: recline | assume a recumbent posture; +about: prevaricate concerning; +to: deceive; i{bed couch floor ground sofa}: recline; i: prevaricate | dissemble
fall fell fallen > +asleep: succumb to somnolence | drift into the arms of Morpheus; +in love: become hopelessly enamored; +down: succumb to gravitational forces | topple; +apart: disintegrate; +off: be gravitationally dislodged from; +for: be duped by; i: plummet | succumb to gravitational forces | descend precipitously
jump > t: vault over; i: leap | launch [self] skyward | saltate
dance > i: engage in terpsichorean revelry | gyrate rhythmically
sing sang sung > t: intone | melodiously vocalize; i: vocalize melodiously | warble | give vent to song
laugh > +at: be reduced to paroxysms of mirth by; i: cachinnate | guffaw | dissolve into paroxysms of mirth
smile > +at: beam upon; i: beam | display [poss] dentition affably
cry > i: weep | lachrymate | weep inconsolably
scream > +at: vociferate at; i: vociferate | ululate
yell > +at: vociferate at | fulminate at; i: vociferate | bellow
fight fought > +with: engage in fisticuffs with; +about: wrangle over; t: combat | contend against; i: engage in fisticuffs | quarrel
argue > +with: engage in disputation with; +about: engage in disputation over; c: contend; i: engage in acrimonious disputation
kill > t: dispatch | extinguish the life of
die > i{phone battery laptop computer car}: expire electrically | expire; i: expire | shuffle off this mortal coil | join the choir invisible
live > +in: reside in | inhabit; +with: cohabit with; +at: reside at; +on: subsist upon; +near: reside in propinquity to; t: -; i: exist | reside
stay > +up: forgo slumber; +home: remain within [poss] domicile; +at: tarry at; adj: remain; t: -; i: remain | tarry | linger
wait > +for: await | anticipate the arrival of; i: tarry | exercise forbearance | languish in anticipation
move > t: relocate | transpose; i: relocate | undertake a change of position
follow > t: pursue | proceed in the footsteps of
meet met > t: encounter | make the acquaintance of; i: convene | rendezvous
visit > t: pay a social call upon | bestow [poss] presence upon
drive drove driven > +@ crazy: vex @ beyond endurance; +to: motor to; t: operate | pilot | command the helm of; i: motor | operate a motor vehicle
ride rode ridden > t: sit astride; i: travel by conveyance
fly flew flown > t: pilot; i: take wing | navigate the firmament | become airborne
travel > i: peregrinate | sojourn | voyage extensively
swim swam swum > i: natate | propel [self] aquatically
climb > t: scale | ascend; i: ascend | clamber
cook > t: concoct | orchestrate the preparation of; i: practice the culinary arts
bake > t: concoct; i: practice the art of the pastry chef
clean > +up ~.: engage in domestic sanitation; +up: sanitize | disinfect; t: sanitize | assiduously cleanse; i: engage in domestic sanitation
wash > t: launder | cleanse | perform vigorous ablutions upon; i: perform [poss] ablutions
fix > t: remediate | rectify | restore the functionality of
break broke broken > +down{car truck bus machine}: suffer a mechanical malfunction; +down: succumb to despair; +up with: terminate [poss] romantic entanglement with; +up: terminate a romantic entanglement; +in: gain illicit ingress; t{rule rules law promise}: contravene; t: fracture | irreparably fragment | compromise the integrity of; i: disintegrate | cease to function
build built > t: construct | erect | assemble
cut cut > +off: sever; +down: fell; t: bisect | lacerate | sever
hit hit > t: smite | strike | bludgeon
kick > t: deliver a pedal blow to
throw threw thrown > +away: discard | dispose of; +up: regurgitate | disgorge [poss] luncheon; t: hurl | propel | catapult
catch caught > t{cold flu fish}: contract | -; t: intercept | apprehend | ensnare
push > t: propel | impel forward; i: exert pressure
pull > t: tug assiduously upon | haul; i: exert traction
drop dropped > t: relinquish [poss] hold upon; i: plummet
pick > +up: elevate | retrieve; +on: persecute; +out: select judiciously; t: select | discerningly handpick
choose chose chosen > to: elect; t: select | discerningly handpick; i: exercise [poss] discretion
decide > to: resolve | determine after protracted deliberation; c: resolve; +on: settle upon; i: reach a determination
plan planned > to: intend | harbor designs; +on: contemplate; t: orchestrate | premeditate; i: strategize
learn > to: acquire the ability; +about: acquire erudition concerning; +how to: acquire the wherewithal to; c: ascertain; t: acquire a mastery of; i: acquire erudition
study > +for: prepare scholastically for; t: scrutinize | apply [self] assiduously to; i: apply [self] scholastically | burn the midnight oil
teach taught > +@ to: instruct @ to; +@ ~NP: instruct @ in; t: instruct | edify; i: practice pedagogy
remember > to: -; c: recollect; t: recollect | retain a crystalline recollection of; i: recollect
forget forgot forgotten > to: neglect; +about: expunge from memory; t: neglect | fail to recollect; i: suffer a lapse of memory
understand understood > c: apprehend; t: comprehend | fathom | grasp the intricacies of; i: comprehend
believe > +in: subscribe to the notion of; c: maintain | be of the unwavering conviction that_; t: give credence to
guess > c: hypothesize | conjecture | surmise; t: conjecture; i: conjecture | speculate
wonder > +about: speculate upon; wh: ponder; c: ponder; i: ponder
feel felt > +like: -; adj: find [self] | be possessed of the sensation of being; c: maintain; t: palpate | experience; i: emote
seem > to: appear; adj: appear | give every indication of being; +like: bear the semblance of
become became become > t: metamorphose into; adj: grow
change > +my mind: revise my position; t: modify | transmogrify; i: undergo a metamorphosis | metamorphose
grow grew grown > +up: attain maturity | come of age; t: cultivate; adj: become; i: burgeon | proliferate
show showed shown > +up: materialize | present [self]; +off: flaunt [poss] accomplishments; +@ ~NP: exhibit to @ | demonstrate to @; c: demonstrate; t: exhibit | demonstrate | manifest
hide hid hidden > t: conceal | secrete; i: conceal [self]
share > t: apportion | partake communally of; i: exercise generosity
save > t{money dollars}: accumulate; t{file document}: archive; t: rescue | preserve | safeguard; i: economize
spend spent > t{money dollars}: disburse | squander; t{time day night hour hours week weekend evening afternoon morning}: while away; t: expend
wear wore worn > +out: exhaust; t: sport | be attired in | be resplendent in
kiss > t: osculate; i: osculate
hug hugged > t: embrace | enfold; i: embrace
marry > t: wed | enter into matrimony with; i: enter into matrimony
invite > t: solicit the presence of | extend a cordial invitation to
join > t: affiliate [self] with; i: affiliate [self]
check > +out: inspect; +on: ascertain the well-being of; t: verify | inspect; i: verify
add > t: append | incorporate; i: perform arithmetic
count > +on: repose [poss] confidence in; t: enumerate | tally; i: enumerate
explain > c: elucidate; t: elucidate | explicate | expound upon; i: elucidate
complain > +about: remonstrate against | bemoan at length; c: lament; i: remonstrate | bemoan [poss] lot
worry > +about: be perturbed by | agonize over; t: perturb; i: fret | be consumed by trepidation
scare > t: terrify | strike terror into the heart of
surprise > t: astonish | flabbergast
annoy > t: vex | exasperate
bother > t: vex | importune | discommode
hurt hurt > t: injure | inflict grievous harm upon; i: throb excruciatingly | be a source of considerable discomfort
happen > to: -; i: transpire | come to pass | eventuate
rain > i: precipitate | precipitate copiously
snow > i: precipitate in crystalline form
smell > adj: be olfactorily; +like: be redolent of; t: detect by olfaction | inhale the bouquet of; i: emit a noisome effluvium
taste > adj: be gustatorily; +like: be evocative on the palate of; t: sample | savor
burn > t: incinerate | immolate; i: combust | be consumed by conflagration
order > t{food pizza coffee burger dinner lunch}: commission; t: requisition
ignore > t: disregard | pay no heed to
agree > +with: concur with | be in concordance with; c: concede; to: consent; i: concur | be in full concordance
disagree > +with: dissent from; i: dissent
hurry > +up: make haste; i: make haste | hasten
rest > i: repose | recuperate
relax > i: repose | unwind | luxuriate in repose
exercise > i: engage in vigorous calisthenics
return > t: restore; +to: revisit; i: return whence [subj] came
quit quit > ing: desist from; t{job}: tender [poss] resignation from; t: abandon; i: capitulate | tender [poss] resignation
fail > to: neglect; t: be found wanting in; i: founder | meet with ignominious failure
practice > ing: rehearse; t: rehearse; i: hone [poss] craft
create > t: engender | conceive
allow > t: permit | sanction
improve > t: ameliorate | enhance; i: undergo amelioration
increase > t: augment | amplify; i: escalate
reduce > t: diminish; i: diminish
notice > c: observe; t: take cognizance of | discern
imagine > c: envisage; t: envisage | conjure a vision of
receive > t: be the recipient of
attack > t: assail | launch an offensive against; i: launch an offensive
destroy > t: obliterate | annihilate | lay waste to
steal stole stolen > t: purloin | misappropriate | abscond with; i: engage in larceny
admit admitted > c: concede; t: concede
pretend > to: affect; c: affect; i: dissemble
pray > +for: supplicate on behalf of; i: supplicate | offer supplication
thank > t: express [poss] profound gratitude to
sneeze > i: sternutate | expel air with paroxysmal violence
cough > i: tussiculate | expectorate
yawn > i: oscitate | signal [poss] ennui
itch > i: experience pruritus
snore > i: resonate nocturnally | stertorously repose
sweat > i: perspire | perspire profusely
fart > i: experience flatulence | emit a flatus
bite bit bitten > t: sink [poss] incisors into | gnaw upon
lick > t: lave lingually
chew > t: masticate
bark > +at: vociferate caninely at; i: vociferate caninely
chase > t: pursue | pursue with unbridled zeal
light lit > +up: illuminate; t: ignite
touch > t: make tactile contact with | palpate; i: make tactile contact
draw drew drawn > t{picture pencil pen crayon art}: sketch | render graphically; i: practice the art of draftsmanship
paint > t: apply pigment to; i: wield the brush
arrive > +at: attain; i: make [poss] grand entrance | materialize
shout > +at: vociferate at; i: vociferate | bellow
whisper > i: murmur sotto voce | susurrate; t: murmur
knock > +over: upend; +on: rap percussively upon; i: rap percussively
expect > to: anticipate; c: anticipate; t: anticipate | await
care > +about: harbor genuine concern for; +for: minister to; i: harbor genuine concern
own > t: possess | hold dominion over
lead led > t: spearhead | preside over
bury > t: inter | consign to the earth
blame > t: impute culpability to
borrow > t: temporarily appropriate
shake shook shaken > t: agitate | agitate vigorously; i: quiver | tremble
hang hung > +out with: consort with | fraternize with; +out: fraternize | loiter convivially; +up: terminate the call; t: suspend; i: dangle
trip tripped > +over: be brought low by; i: lose [poss] equilibrium
wish > c: yearn that_; +for: yearn for; to: desire
beat beat beaten > t: vanquish | trounce
grab grabbed > t: seize | commandeer
handle > t: contend with | manage
warn > t: forewarn | admonish
blink > i: nictitate
burp > i: eructate
kneel knelt > i: genuflect
shave > i: attend to [poss] whiskers
spill > t: inadvertently decant
squeeze > t: compress
swallow > t: ingest
sweep swept > t: attend with broom to; i: wield the broom
vote > +for: cast [poss] ballot for; i: exercise [poss] franchise
wink > +at: nictitate suggestively at; i: nictitate monocularly
giggle > i: titter | cachinnate
nap napped > i: engage in diurnal slumber
panic > i: succumb to hysteria
prefer > to: be more inclined; t: harbor a predilection for
regret regretted > t: rue | bitterly rue
search > +for: conduct an exhaustive search for; t: ransack
`;

L.nouns = `
break > brief hiatus | restorative hiatus
hole > cavity | gaping aperture
corner > angular juncture
trouble > tribulation | difficulty
pain > physical anguish_ | acute discomfort
smile > display of dentition | beaming countenance
tear > lachrymal droplet
voice > vocal instrument
minute > sixty-second interval
hour > sixty-minute interval
month > lunar cycle
moment > fleeting instant
uncle > avuncular relation
aunt > materteral relation
cousin > collateral relation
lawyer > legal practitioner | attorney-at-law
nurse > attendant of the infirm
farmer > agriculturalist | tiller of the soil
soldier > military combatant
thief > purloiner of goods | larcenist
cop > constable
crowd > multitude | teeming multitude
list > itemized enumeration
note > written memorandum
pillow > cranial cushion
blanket > textile coverlet
mirror > reflective surface
clock > chronometer | horological instrument
ball > spherical plaything | recreational sphere
sword > bladed armament
ship > seafaring vessel | maritime leviathan
island > sea-girt landmass
forest > sylvan expanse | primeval sylvan expanse
lake > lacustrine body
farm > agricultural holding
squirrel > arboreal rodent
rabbit > lagomorph
bear > ursine colossus
frog > amphibious croaker
snake > limbless reptile | serpentine reptile
bee > apian pollinator
ant > formic laborer
butterfly > lepidopteran
butter > churned dairy fat
meat > animal protein
bacon > cured porcine provender
vegetable > edible plant matter_ | esculent
juice > expressed fruit nectar
sugar > crystalline sweetener
salt > sodium chloride
rice > steamed cereal grain
summer > estival season
winter > hibernal season
holiday > festive observance
wedding > nuptial ceremony
elevator > vertical conveyance
stair > ascending step
clown > professional buffoon
baker > artisan of the oven
chef > culinary virtuoso
coward > poltroon | pusillanimous milquetoast
hero > paragon of valor
enemy > adversary | sworn adversary
bully > browbeating ruffian
liar > prevaricator | inveterate prevaricator
fool > simpleton | unmitigated simpleton
expert > consummate authority
beard > facial foliage
finger > manual digit
toe > pedal digit
skin > epidermis
blood > sanguine fluid
bone > skeletal component
chance > opportunity | propitious opportunity
choice > selection
rule > regulation | binding stipulation
habit > proclivity | entrenched proclivity
goal > aspiration | lofty aspiration
dog > domesticated canine | canine quadruped | quadrupedal companion
puppy > juvenile canine | canine neophyte
cat > feline | domesticated feline | feline potentate
kitten > juvenile feline
animal > zoological specimen | sentient creature
bird > avian creature | feathered vertebrate
fish > piscine vertebrate | aquatic vertebrate
horse > equine quadruped | noble equine
cow > bovine quadruped | ruminant of the bovine persuasion
pig > porcine quadruped
mouse > {computer click cursor keyboard}: cursor manipulation apparatus; diminutive rodent
bug > {code software program app computer fix}: computational aberration | algorithmic irregularity; arthropod | six-legged interloper
spider > arachnid | octopedal weaver
chicken > {eat ate eating dinner lunch fried cook cooked sandwich soup}: poultry; gallinaceous fowl
~people > individuals | members of the species | bipedal hominids
person > individual | bipedal hominid | representative of the species
man > gentleman | adult male specimen
woman > gentlewoman | lady of distinction
kid > juvenile | diminutive human | prepubescent individual
child > juvenile | diminutive human
baby > infant | neonatal human
boy > juvenile gentleman | adolescent male
girl > young gentlewoman | adolescent female
guy > {you}: -; gentleman | fellow of indeterminate distinction
friend > confidant | boon companion | esteemed associate
best friend > foremost confidant | dearest boon companion
boyfriend > gentleman suitor | paramour
girlfriend > inamorata | paramour
wife > matrimonial consort | conjugal companion
husband > matrimonial consort | conjugal companion
mom > maternal progenitor | matriarch
mother > maternal progenitor | matriarch
dad > paternal progenitor | patriarch
father > paternal progenitor | patriarch
parent > progenitor | biological antecedent
son > male progeny | male heir
daughter > female progeny | female heir
brother > fraternal sibling | male sibling
sister > sororal sibling | female sibling
grandma > maternal ancestress | venerable matriarch
grandpa > venerable patriarch
family > familial unit | consanguineous assemblage
neighbor > proximate resident | adjacent householder
boss > professional overlord | occupational superior
teacher > pedagogue | dispenser of erudition
student > pupil | scholastic aspirant
doctor > physician | practitioner of the medical arts
writer > wordsmith | practitioner of the literary arts | belletrist
artist > practitioner of the visual arts
idiot > simpleton | intellectual lightweight | mental mediocrity
genius > polymath | intellectual colossus
house > domicile | residential edifice | habitation
home > domicile | habitation | ancestral seat
apartment > rented domicile | multi-tenant habitation
room > {no more much enough}: spatial capacity; chamber | interior compartment
living room > drawing room | parlor of repose
bedroom > sleeping quarters | nocturnal chamber
bathroom > lavatory | water closet | chamber of ablutions
kitchen > scullery | culinary laboratory
garage > vehicular repository
yard > domestic grounds | private parkland
garden > horticultural enclosure | botanical sanctuary
door > portal | hinged portal
window > {computer screen browser app}: -; fenestration | glazed aperture
floor > {first second third top}: storey; terrestrial surface of the room | parquetry
wall > vertical partition
roof > uppermost architectural covering
table > horizontal dining surface | elevated planar surface
chair > {}: sedentary apparatus | single-occupant seating apparatus
couch > upholstered chaise | upholstered divan
sofa > upholstered divan
bed > %sleeping apparatus | %nocturnal berth | %slumber platform
desk > escritoire | scholarly work surface
lamp > luminary fixture
light > {turn turned switch lamp bulb}: luminary fixture; {traffic red green stop car}: signal; luminescence | luminous radiation
light bulb > incandescent luminary
box > rectangular receptacle | cuboidal receptacle
bag > {}: portable receptacle | satchel
cup > drinking vessel | ceramic chalice
glass > {drink water wine milk juice}: crystalline vessel; vitreous substance
bottle > vitreous vessel
plate > ceramic platter
fork > quadritined eating implement
spoon > concave eating implement
knife > bladed implement
car > automobile | motorized conveyance | horseless carriage
truck > commodious motor vehicle | freight-bearing conveyance
bus > omnibus | public omnibus
train > locomotive conveyance
plane > aeronautical conveyance | winged leviathan
airplane > aeronautical conveyance | winged leviathan
bike > velocipede | two-wheeled velocipede
boat > nautical vessel
road > thoroughfare | paved thoroughfare
street > thoroughfare | municipal thoroughfare
traffic > vehicular congestion
city > metropolis | teeming metropolis
town > municipality | provincial hamlet
country > {live farm quiet}: pastoral hinterland; sovereign nation
place > locale | geographical locus
world > terrestrial sphere | terraqueous globe
store > mercantile establishment | emporium | purveyor of sundries
grocery store > purveyor of comestibles | alimentary emporium
shop > mercantile establishment | boutique emporium
restaurant > dining establishment | gastronomic institution | purveyor of prepared victuals
school > %academic institution | %bastion of learning
high school > secondary academic institution
college > %institution of higher learning
class > {student teacher school math history science english college}: pedagogical assembly | didactic session; -
church > %ecclesiastical edifice | %house of worship
hospital > medical institution
library > athenaeum | repository of learned volumes
bank > {river stream water lake creek fishing}: fluvial embankment; {money account loan deposit check cash teller rob}: pecuniary repository | temple of finance; financial institution
office > place of professional toil | administrative chambers
job > {good}: -; occupation | professional vocation | post of gainful employment
work > {art}: -; professional labor | occupational toil
meeting > convocation | deliberative assembly | professional colloquium
business > commercial enterprise
company > corporate entity | commercial enterprise
money > pecuniary wherewithal | legal tender | filthy lucre
dollar > unit of American currency
price > pecuniary valuation
food > alimentary sustenance | comestible nourishment
breakfast > %matutinal repast
lunch > %midday repast | luncheon
dinner > %evening repast | %nocturnal repast
snack > diminutive repast | interprandial morsel
dessert > %postprandial confection
bread > leavened sustenance
sandwich > bread-enclosed repast | handheld luncheon
pizza > Neapolitan flatbread | %circular Neapolitan delicacy
burger > ground beef patty en brioche
cheese > %coagulated lactic delicacy
egg > avian ovum | unfertilized avian ovum
milk > bovine secretion | lacteal fluid
ice cream > %frozen lacteal confection
hot dog > encased meat frankfurter
cake > %celebratory confection | %tiered confection
cookie > circular confection | diminutive baked confection
candy > saccharine confection
chocolate > %cacao-derived confection | %theobromine confection
fruit > botanical produce
apple > pomaceous fruit
potato > starchy tuber
soup > %savory potage | piping consommé
salad > %verdant medley
coffee > %caffeinated elixir | %caffeinated infusion | %restorative caffeinated elixir
tea > %steeped botanical infusion
water > aqueous fluid | dihydrogen monoxide
beer > %fermented malt beverage
wine > fermented grape libation | oenological nectar
drink > libation | liquid refreshment
book > literary volume | tome | weighty tome
story > narrative | anecdotal narrative
poem > versified composition
song > musical composition | melodic composition
music > melodious composition | orchestrated sound
movie > cinematic production | motion picture | cinematographic opus
show > theatrical production | televisual spectacle
game > recreational diversion | ludic pursuit
video game > interactive electronic diversion
toy > juvenile plaything
picture > pictorial representation
photo > photographic representation
art > aesthetic expression
word > lexical item | morphological unit
sentence > {prison jail judge}: -; syntactic construction
letter > {mail wrote write send sent}: epistle | epistolary missive; alphabetic character
paper > {write wrote class school research due}: scholarly treatise; pulped cellulose
pen > writing implement | inked stylus
pencil > graphite writing implement
email > electronic missive | digital epistle
message > missive | communiqué
phone > telephonic device | telephonic apparatus | portable telephonic apparatus
computer > computational apparatus | calculating engine
laptop > portable computational apparatus
tv > %television apparatus | %cathodic entertainment apparatus
television > %televisual apparatus
app > software application | software contrivance
website > digital destination
internet > global information network
problem > conundrum | intractable quandary | predicament
question > inquiry | interrogative
answer > resolution | definitive rejoinder
idea > notion | conceptualization | cerebral inspiration
plan > stratagem | meticulously orchestrated stratagem
reason > rationale | underlying rationale
mistake > egregious error | lamentable miscalculation
fact > incontrovertible verity
truth > incontrovertible verity
lie > fabrication | prevarication
secret > confidential intelligence_ | clandestine confidence
thing > {}: entity | phenomenon | ontological entity
stuff > miscellaneous paraphernalia | sundry matter
lot > {parking}: -; -
way > {long all}: -; -
trash > refuse | domestic refuse
mess > disarray_ | deplorable shambles
day > {}: diurnal interval | solar rotation
night > nocturnal interval
morning > matutinal hour
evening > crepuscular hour
afternoon > postmeridian interval
week > sevenfold succession of days | hebdomad
weekend > hebdomadal respite
year > solar revolution | annual cycle
birthday > natal anniversary
party > {political vote election democratic republican}: political faction; soirée | convivial gathering | festive soirée
vacation > recreational sojourn | restorative sojourn
trip > excursion | peregrination
weather > meteorological condition_ | atmospheric disposition
rain > pluvial precipitation
snow > crystalline precipitation
wind > atmospheric turbulence
storm > meteorological tempest
sun > solar orb | celestial furnace
moon > lunar orb
star > {movie famous rock}: luminary; celestial body
sky > firmament | celestial firmament
tree > arboreal specimen | arboreal colossus
flower > floral specimen | botanical blossom
grass > verdant groundcover
rock > {music band concert}: -; geological specimen
river > fluvial waterway
ocean > briny deep_ | boundless pelagic expanse
beach > littoral expanse | sandy littoral
mountain > alpine promontory
hill > modest geological prominence
fire > conflagration
hand > {other}: -; manual extremity
foot > {tall long high feet}: -; pedal extremity
head > cranium
face > visage | countenance
eye > ocular organ
nose > olfactory organ | nasal protuberance
mouth > oral cavity
ear > auditory organ
hair > coiffure | cranial adornment
arm > upper extremity
leg > lower extremity
stomach > abdominal region
belly > abdominal region
butt > posterior | gluteal region
heart > cardiac organ
brain > cerebral organ | encephalic organ
body > corporeal form
tooth > calcified masticator
~teeth > calcified masticators
headache > cranial discomfort_ | cephalalgia
cold > {have has had caught catch}: rhinoviral affliction; -
~clothes > sartorial accoutrements | articles of raiment
shirt > upper-body garment | haberdashed garment
~pants > bifurcated nether garments | trousers of distinction
~shoes > pedal accoutrements | articles of footwear
shoe > pedal accoutrement | article of footwear
sock > hosiery item
hat > millinery specimen | cranial adornment
dress > feminine garment | sartorial ensemble
coat > outer garment
gift > token of munificence
present > token of munificence
war > armed conflict | belligerent engagement
fight > altercation | pugilistic altercation
love > amorous devotion | ardent affection
hate > animosity
fear > trepidation
anger > indignation
happiness > felicity
sadness > melancholia
fun > merriment | jocularity
joke > witticism | jocular remark
luck > good fortune | serendipity
dream > nocturnal reverie
life > mortal existence | earthly existence
death > demise | untimely demise
nap > diurnal slumber | diurnal siesta
sleep > slumber | somnolent repose
chore > domestic obligation
homework > extracurricular scholastic toil
test > {}: evaluative examination | trial of erudition
law > legislative statute
police officer > constable | officer of the constabulary
government > governmental apparatus | body politic
news > journalistic intelligence
walk > constitutional | leisurely perambulation
run > {}: pedestrian sprint
shower > {rain weather}: pluvial episode; ablutionary cascade
bath > ablutionary immersion
smell > olfactory sensation | aroma
sound > auditory phenomenon | sonic emanation
noise > cacophony | clamorous disturbance
color > chromatic hue
boredom > ennui
beginning > inception
end > terminus | culmination
part > constituent component
kind > variety
size > dimensional magnitude
speed > velocity
help > assistance | invaluable succor
nonsense > balderdash | unmitigated balderdash
hobby > avocation
team > {}: coordinated assemblage
player > participant
winner > triumphant victor
loser > vanquished party
wizard > thaumaturge
ghost > spectral apparition
monster > monstrosity of nature
dragon > fire-exhaling reptile
king > sovereign monarch
queen > regal sovereign
tool > utilitarian implement
hammer > percussive implement
machine > mechanical contrivance
robot > mechanical automaton
key > {}: -
`;

L.adjectives = `
close > {friend friends family}: intimate; proximate
scary > terrifying | hair-raising
noisy > cacophonous | clamorous
bald > glabrous | follicularly challenged
salty > saline
sour > acidulous | acerbic
bitter > acrimonious
jealous > envious | consumed by envy_
grumpy > cantankerous | curmudgeonly
fluffy > lanuginous
furry > hirsute
hairy > hirsute
round > orbicular
flat > planar
deep > profound | fathomless
high > lofty | elevated
comfortable > commodious
healthy > salubrious | in rude health_
certain > unequivocal
major > momentous
possible > conceivable
impossible > inconceivable | unattainable
useful > utilitarian | advantageous
useless > ineffectual | futile
dull > insipid | soporific
charming > beguiling
stubborn > obstinate | intransigent
greedy > avaricious | rapacious
evil > nefarious | malevolent
drunk > inebriated | intoxicated
foggy > nebulous
sleek > streamlined
sticky > glutinous | viscid
stinky > malodorous
smelly > malodorous | noisome
tough > formidable
thick > substantial
bossy > imperious | domineering
nosy > inquisitive
clumsy > maladroit
picky > fastidious
annoying > vexatious | insufferable
big > substantial | prodigious | elephantine | Brobdingnagian
large > capacious | prodigious | elephantine
huge > colossal | gargantuan | Brobdingnagian
giant > colossal | gargantuan
small > diminutive | infinitesimal | Lilliputian
little > diminutive | minuscule | Lilliputian
tiny > microscopic | infinitesimal
tall > towering | vertically prodigious | altitudinous
short > {person man woman guy boy girl legs dog tall height}: vertically diminutive | of modest stature_; abbreviated | truncated
long > {time day wait hours meeting night}: interminable | protracted; {no as}: -; elongated | protracted
wide > expansive | latitudinous
thin > slender | attenuated
fat > corpulent | adipose
heavy > ponderous | burdensome
light > {blue green gray grey brown pink red purple color yellow orange}: -; {bag box weight heavy carry feather lift}: insubstantial | imponderable; insubstantial
good > {at}: consummately proficient | supremely accomplished; {food dinner lunch breakfast meal pizza taste tastes coffee cake soup sandwich burger}: delectable | ambrosial; {morning afternoon evening night}: -; {dog boy girl kid man woman person friend}: virtuous | exemplary; commendable | exemplary | praiseworthy
great > magnificent | resplendent | transcendent
nice > agreeable | congenial | unimpeachably pleasant
cool > {weather water air breeze temperature evening night}: brisk | refrigerated; admirable | eminently praiseworthy
awesome > awe-inspiring | transcendent
amazing > astonishing | awe-inspiring
wonderful > marvelous | resplendent
perfect > impeccable | beyond reproach_ | quintessential
fine > satisfactory | tolerably adequate
okay > satisfactory | tolerably adequate
bad > deplorable | execrable | lamentable
terrible > abominable | execrable
awful > abominable | unconscionable
worse > -
gross > repugnant | nauseating
happy > jubilant | euphoric | ebullient
glad > gratified | jubilant
sad > melancholic | disconsolate | lugubrious
mad > incensed | irate | apoplectic
angry > incensed | irascible | apoplectic
upset > distraught | discombobulated
tired > fatigued | enervated | utterly depleted
sleepy > somnolent | soporific
hungry > famished | ravenous | esurient
thirsty > parched | desiccated
full > {eat ate stomach dinner food lunch}: satiated; replete
sick > indisposed | afflicted with malady_ | valetudinarian
scared > petrified | consumed by trepidation_
afraid > apprehensive | trepidatious
nervous > apprehensive | perturbed
excited > exhilarated | effervescent
bored > afflicted by ennui_ | insufficiently stimulated
boring > tedious | soporific | insipid
lonely > desolate | bereft of companionship_
proud > {}: suffused with self-regard_ | -
busy > {road street store traffic}: congested; preoccupied | professionally encumbered
lazy > indolent | lackadaisical | slothful
smart > {phone tv watch}: -; erudite | sagacious | perspicacious
clever > ingenious | perspicacious
stupid > obtuse | intellectually impoverished | vacuous
dumb > obtuse | intellectually impoverished
crazy > preposterous | deranged
weird > peculiar | idiosyncratic | anomalous
strange > peculiar | idiosyncratic | anomalous
funny > {smell feeling noise}: peculiar; humorous | uproarious | risible
silly > frivolous | nonsensical | asinine
serious > solemn | grave
mean > malevolent | uncharitable
kind > benevolent | magnanimous
friendly > amiable | gregarious
polite > courteous | decorous
rude > impertinent | discourteous
quiet > taciturn | hushed
loud > deafening | cacophonous | vociferous
fast > expeditious | meteoric
quick > expeditious | instantaneous
slow > lethargic | glacial | sluggardly
early > {morning}: -; premature
late > {night}: -; tardy | unpunctual | regrettably dilatory
old > {year years}: -; {friend}: longstanding; {car truck house computer phone shoes shirt building book}: antiquated | dilapidated; venerable | superannuated | antediluvian
young > youthful | juvenile
new > novel | hitherto unprecedented | newfangled
hot > {}: sweltering | scorching | torrid
warm > temperate | agreeably heated
cold > {}: frigid | glacial | gelid
wet > saturated | waterlogged
dry > arid | desiccated
rainy > pluvial
sunny > luminous | sun-drenched
windy > blustery
clean > immaculate | pristine
dirty > besmirched | insalubrious | unhygienic
messy > disheveled | shambolic
pretty > comely | pulchritudinous | aesthetically resplendent
beautiful > exquisite | pulchritudinous | ravishing
ugly > unsightly | aesthetically impoverished
cute > endearing | adorable beyond measure_
hard > {work worker}: arduous; {test question problem math class job time homework life exam}: arduous | herculean; {rock floor surface wall chair bed ground shell bread}: adamantine | unyielding; arduous | herculean
easy > effortless | elementary
simple > rudimentary | uncomplicated
difficult > arduous | herculean
important > consequential | momentous | paramount
special > extraordinary | singular
different > dissimilar | disparate
same > selfsame | identical
true > veracious | incontrovertible
false > fallacious | spurious
real > authentic | veritable
fake > counterfeit | ersatz
wrong > erroneous | fallacious | egregiously mistaken
right > {hand side arm leg foot eye turn}: dextral; {now}: -; {time way place}: opportune; correct | unimpeachably correct
left > {hand side arm leg foot eye}: sinistral; -
sure > certain | unequivocally certain
ready > adequately prepared | primed
able > -
free > {time}: unencumbered; {food stuff money pizza sample}: complimentary; at liberty_ | unencumbered
rich > {}: affluent | opulent
poor > impecunious | destitute
expensive > exorbitant | ruinously extravagant
cheap > inexpensive | economical
strong > robust | formidable
weak > feeble | debilitated
safe > impregnable | devoid of peril_
dangerous > perilous | treacherous
bright > incandescent | effulgent
dark > {blue green red brown}: -; tenebrous | stygian
soft > plush | pillowy
sharp > keen-edged | acuminate
sweet > saccharine | mellifluous
delicious > delectable | ambrosial
yummy > delectable | ambrosial
tasty > palatable | delectable
spicy > piquant
fresh > pristine | newly procured
broken > {heart}: -; dysfunctional | irreparably fractured
empty > vacant | devoid of contents_
whole > entire
famous > illustrious | celebrated
popular > universally esteemed
normal > conventional | quotidian
common > ubiquitous | quotidian
favorite > preeminent | most cherished
fancy > ostentatious | opulent
brave > intrepid | valiant
shy > diffident | bashful
careful > circumspect | meticulous
lucky > fortuitous | serendipitous
confused > bewildered | discombobulated | flummoxed
interesting > fascinating | captivating
fun > {}: diverting | exhilarating
sorry > contrite | remorseful
dead > deceased | defunct
alive > among the living_ | extant
pretentious > magniloquent
blue > cerulean | azure
red > crimson | vermilion
green > viridescent | verdant
yellow > xanthous
white > alabaster
black > {friday}: -; ebony
brown > umber
orange > tangerine-hued
purple > amethystine
`;

L.adverbs = `
early > prematurely | at an ungodly hour
late > tardily | at an unconscionable hour
hard > assiduously | strenuously
home > homeward
very > exceedingly | inordinately | extraordinarily
really > {}: veritably | genuinely | profoundly
pretty > adj: tolerably | reasonably
so > adj: ineffably | immeasurably
too > adj: excessively | intolerably; -
quickly > expeditiously | with considerable alacrity | posthaste
fast > expeditiously | with great celerity
slowly > languorously | at a glacial pace
suddenly > precipitously | without the slightest forewarning
always > perpetually | invariably | without exception
never > categorically never | absolutely never
often > with considerable frequency | habitually
usually > customarily | habitually
sometimes > intermittently | on sundry occasions
maybe > perchance | conceivably
probably > in all likelihood | presumably
finally > ultimately | at long last
actually > in actuality | in point of fact
basically > fundamentally | in essence
again > once more | yet again
soon > imminently | in the foreseeable future
now > at present | at the present juncture
today > on this very day | on the present day
yesterday > on the day preceding this one | on the day immediately antecedent to this one
tomorrow > on the morrow
tonight > this very evening
together > in concert | collectively
almost > very nearly | all but
also > additionally | likewise
here > in this locality | at this very location
everywhere > in every conceivable location
outside > in the open air | en plein air
inside > within the interior
well > admirably | with considerable aplomb
badly > execrably | lamentably
easily > effortlessly
instead > in lieu thereof
already > previously | by this juncture
still > {sit stand}: -; to this day | nonetheless
just > c: -; adj: -; merely
only > merely | solely
even > -
`;

/* Small words. Same "when" codes, matched on what follows. */
L.small = `
because > c: owing to the fact that | by virtue of the fact that | inasmuch as
if > c: in the event that | in the eventuality that
although > c: notwithstanding the fact that
though > c: notwithstanding the fact that
before > c: prior to the moment at which; t: antecedent to | prior to; ing: prior to
after > c: subsequent to the moment at which; t: subsequent to; ing: subsequent to
until > c: until such time as; t: -
while > c: whilst
about > n: approximately | in the vicinity of; t: concerning | apropos of; ing: concerning
like > c: -; n: -; t: not unlike | in the manner of
under > t: beneath | subjacent to
near > t: in proximity to | in close propinquity to
inside > t: within the confines of
without > t: bereft of | in the absence of; ing: without so much as
every > t: each and every
many > t: innumerable | multitudinous | a veritable plethora of_
everyone > each and every individual
everybody > each and every individual
someone > a certain individual | some individual or other
somebody > a certain individual
nobody > not a single soul
anyone > any individual whatsoever
everything > the totality of existence | each and every thing
something > something or other | a certain something
nothing > absolutely nothing whatsoever
`;

/* Fixed expressions, swapped whole. A lone - means "leave this alone". */
L.phrases = `
all day long > throughout the entirety of the diurnal interval
all day > throughout the diurnal interval
all night > throughout the nocturnal interval
next door > in the adjacent property
morning person > individual of matutinal disposition
i'd like to > I would be most gratified to
i'd like > I would be most desirous of
would like to > would be most gratified to
would like > would be most desirous of
a lot of > a superabundance of | a veritable plethora of | a cornucopia of
lots of > a superabundance of | a veritable plethora of
a bunch of > an assemblage of | a veritable menagerie of
a couple of > a brace of
a lot > inordinately | to a considerable degree
a little bit > to a modest degree
a little > -
because of > in consequence of | on account of
of course > indubitably | it goes without saying
by the way > parenthetically | incidentally
as soon as possible > with all conceivable expedition | posthaste
asap > posthaste | with all conceivable expedition
right now > at this very instant | at the present juncture
right away > forthwith | posthaste
for example > by way of illustration
for sure > beyond any shadow of a doubt
all the time > incessantly | in perpetuity
every day > on a quotidian basis | with diurnal regularity
at first > at the outset
at last > at long last
last night > yestereve | during the previous nocturnal interval
this morning > at the matutinal hour of this very day
once upon a time > in an epoch long since elapsed
^the end$ > thus concludes the narrative | finis
^good morning > felicitous matutinal salutations
^good night > I bid you a restorative slumber
good luck > may fortune smile upon your endeavors
^happy birthday > felicitations upon your natal anniversary
^thank you > I am profoundly indebted to you | please accept my effusive gratitude
^thanks > my effusive gratitude | I am profoundly indebted to you
excuse me > I beg your indulgence
i'm sorry > I proffer my most abject apologies
what do you think about > what is your considered opinion of
what do you think of > what is your considered opinion of
what do you think$ > what is your considered opinion
^how are you$ > how fares your constitution
what's up > pray, what transpires
see you later > until our paths should next converge
^no way$ > perish the thought
oh my god > -
hello > salutations | felicitous greetings
hi > salutations | felicitous greetings
^hey > I say
bye > I bid you adieu
goodbye > I bid you adieu
wow > how extraordinary | I am quite astonished
oops > alas, I have erred
yes > indubitably | in the affirmative
yeah > indubitably | most assuredly
yep > indubitably
nope > most assuredly not
^ok > very well
lol > how exceedingly droll
haha > how exceedingly droll
omg > good heavens
btw > parenthetically
idk > the answer eludes me
gonna > going to
wanna > want to
gotta > must
going to > {}: -
used to > -
kind of > -
sort of > -
at least > -
at all > -
each other > one another
no one > not a single soul
next to > adjacent to | juxtaposed with
in front of > anterior to
out of > -
as well > -
as well as > in addition to
too much$ > more than propriety permits
too much > an immoderate quantity of
too many > an immoderate number of
so much$ > to an immeasurable degree
so many > such a multitude of
so that > in order that
in order to > expressly in order to
more than > in excess of
less than > -
the best$ > the ne plus ultra
long time > considerable duration
last year > -
last week > -
next week > -
next year > -
as if > -
even though > notwithstanding the fact that
even if > even in the eventuality that
what if > supposing, for the sake of argument, that
come on > -
black friday > -
new year > -
new york > -
high five > -
common sense > practical sagacity
fast food > expeditiously prepared fare
social media > the digital agora
`;

/* Words that are not swapped, listed only so that the grammar around them is understood. */
L.extra = {
N: `time month hour minute second moment number area group side line state system program point area hour name level case fact issue service history result change interest course form research education ability example health minister president century evidence model source culture value activity process field nation resource pattern air action matter view term order role behavior card effect position record land space ground force table energy theory loan event chance action voice policy series industry series piece report rule attention shoulder skin project science nature period race step career campaign army practice piece seat section stage stock study summer winter spring fall autumn truth unit bag basket blanket button camera ceiling closet corner couch cousin aunt uncle curtain dust engine envelope exam fence flag forest goal guitar hall holiday island jacket juice lake lemon magazine map meat medicine middle mirror movie nurse onion oven page park peace piano pillow pocket pool pot recipe ring rope row salt sand sauce season sheet shelf sign sink skill soap spot stage station stick stone sugar suit sweater tail team ticket toe tongue top towel tower toy tunnel umbrella valley village visitor voice wheel wing wood wool butter rice corn bean carrot tomato banana cream meal bowl pan stove fridge freezer lid battery screen keyboard button remote printer code software data file folder password account video channel season episode character scene actor band concert guitar drum lesson grade math english science history geography pilot driver farmer lawyer judge soldier captain chef waiter customer manager worker owner member leader hero villain prince princess castle sword shield magic spell potion treasure ship pirate planet rocket alien squirrel rabbit bear wolf fox deer lion tiger elephant monkey snake frog duck goose turkey sheep goat`,
V: `accept affect appear apply approach arrive avoid base beat blow borrow breathe care cause cheer claim mean compare consider contain continue cost cover cross deal depend describe design develop discover discuss dream dress earn encourage escape expect express face fill fit fold force gather handle hang happen head hunt include introduce knock last lead lean lend lift mark match matter measure mention mind miss mix nod offer own pack paint park pass point pour prefer prepare press prevent produce promise protect prove provide raise reach realize refuse remain remind remove repeat replace reply require ring roll rub rule sail scratch search serve set shake shine shoot shout sign sink slip sort spread squeeze stare step stick stir stretch strike suffer suggest suppose surround swing tap tear tend test tie touch train trust vote warn wave weigh whisper wish wrap`,
ADJ: `able annual available basic best blank brief calm central certain chief civil clear comfortable complete complex correct current daily deep digital direct due entire equal exact fair familiar federal final financial flat foreign formal former general gentle golden gray grey guilty healthy high holy human ideal illegal immediate independent individual inner international legal likely local loose lost loyal low main major married medical mental military minor modern moral natural necessary negative obvious odd official only open original other own particular past physical plain pleasant political positive possible powerful present previous private proper public pure rare raw recent regular related religious rough round royal secret select senior separate severe similar single slight smooth social solid sour specific square stable standard steady steep straight strict sudden suitable super tight total tough traditional typical unable unique unusual useful usual vast violent visible vital wild willing wise wooden worth last next first second third few several more most less such much enough whole half another`,
ADV: `ever once twice perhaps quite rather somewhat hardly barely nearly away back forward down up off home there everywhere anywhere nowhere somewhere tonight later ago yet else far forth indeed otherwise therefore however meanwhile anyway abroad ahead alone apart aside downstairs upstairs overnight straight twice extremely totally completely absolutely certainly clearly exactly especially recently simply truly immediately seriously luckily sadly happily loudly quietly`
};

/* These pairs may be split around a pronoun: "pick it up". */
L.separable = `pick up, pick out, put on, put off, put away, put out, put together, put down, turn on, turn off, turn down, throw away, give back, give away, take off, take over, take up, take apart, take out, bring up, bring back, call off, carry out, clean up, make up, make out, cut off, cut down, eat up, write down, try on, try out, find out, hold up, shut down, wear out, check out, show off, work out`;

L.irregularOut = `partake partook partaken; be was/were been being; have had had; make made made; take took taken; give gave given; bring brought brought; hold held held; undergo underwent undergone; undertake undertook undertaken; forgo forwent forgone; come came come; fall fell fallen; find found found; bear bore borne; lead led led; set set set; keep kept kept; grow grew grown; sit sat sat; lay laid laid; seek sought sought; lend lent lent; sink sank sunk; take took taken; get got gotten; lose lost lost; become became become; behold beheld beheld; shuffle shuffled shuffled; burn burned burned; weep wept wept; smite smote smitten; withdraw withdrew withdrawn; arise arose arisen; become became become; wed wed wed; hang hung hung; drift drifted drifted; must must must; strike struck struck; overthrow overthrew overthrown; fly flew flown; flee fled fled; meet met met; pay paid paid; tell told told; stand stood stood; leap leapt leapt; spend spent spent; give gave given; beseech beseeched beseeched; pen penned penned; don donned donned; doff doffed doffed; tap tapped tapped; tug tugged tugged; hone honed honed; lie lay lain`;
L.doubling = `surveil stop plan drop hug run get sit put cut hit let win swim begin forget shut set dig quit admit compel expel propel confer transfer commit permit equip regret occur infer emit omit transmit concur incur beget wrap chat jog shop grab nod rub wed`;

root.PRETENTIOUS_LEXICON = L;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
