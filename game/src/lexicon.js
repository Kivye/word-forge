// lexicon.js — the guild word-hoard: every word the forge will accept,
// shelved by length so heats.js can answer "is this a word?" in one lookup
// and shots.js can hunt for the longest word a rack can spell.
// SEED_WORDS are the seven-letter words a fresh rack is dealt from; they are
// drawn from the SEVEN shelf itself, so a dealt rack always spells its seed.

const THREE = [
  'act add age ago aid aim air ale all and ant ape arc are arm art ash ask ate awe axe',
  'bad bag ban bar bat bay bed bee beg bet bib big bin bit bow box boy bud bug bun bus',
  'but buy cab can cap car cat cod cog con cop cow coy cry cub cue cup cut dab dam day',
  'den dew did die dig dim dip dog dot dry due dug ear eat eel egg ego elf elk elm end',
  'era eve ewe eye fan far fat fed fee few fig fin fir fit fix flu fly fog for fox fry',
  'fun fur gag gal gap gas gel gem get gig gin got gum gun gut guy gym ham has hat hay',
  'hem hen her hey hid him hip his hit hog hop hot how hub hue hug hum hut ice ill ink',
  'inn ire irk its ivy jam jar jaw jet jig job jog jot joy jug jut keg ken key kid kin',
  'kit lab lad lag lap law lay lea led leg let lid lie lip lit log lot low lug mad man',
  'map mar mat maw may men met mid mix mob mod mom mop mud mug nap net new nil nod nor',
  'not now nut oak oar oat odd ode off oil old one opt orb ore our out owl own pad pal',
  'pan par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pol pop pot',
  'pro pry pub pud pug pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip',
  'rob rod roe rot row rub rue rug rum run rut rye sac sad sag sal sap sat saw say sea',
  'see set sew she shy sib sin sip sir sis sit six ski sky sly sob sod son sop sow soy',
  'spa spy sty sub sue sum sun sup tab tag tan tap tar tax tea ten the tie tin tip toe',
  'tog ton too top tot tow toy try tub tug tun two use van vat vet via vow wad wag wan',
  'war was wax way web wed wet who why wig win wit wok won yak yam yap yaw yea yep yes',
  'yet yon you zap zig zip zoo',
].join(' ').split(' ');

const FOUR = [
  'able acid aged also area army atom aunt auto away axis baby back bake bald ball band',
  'bank bare bark barn base bash bath bats bead beak beam bean bear beat beef been beer',
  'bell belt bend bent best beta bets bias bile bill bird bite blew blog blow blue boar',
  'boat body boil bold bolt bond bone book boom boot bore born boss both bout bowl bulb',
  'bulk bull bump burn bury bush busy butt buzz cafe cage cake calf call calm came camp',
  'cane cape card care carp cart case cash cast cats cave cell cent chap char chat chef',
  'chew chin chip chop cite city clad clam clan clap claw clay clip club clue coal coat',
  'code coil coin cold colt comb come cone cook cool cope copy cord core cork corn cost',
  'crab crew crib crop crow cube cups curb cure curl cute dale dame damp dare dark darn',
  'dart dash data date dawn daze dead deaf deal dean dear debt deck deed deep deer defy',
  'demo dent deny desk dial dice died diet digs dime dine ding dirt dish disk dive dock',
  'does doll dome done doom door dose dots dove down doze drag draw drew drip drop drum',
  'dual duck duct dude duel dues dull duly dump dune dusk dust duty each earn ears ease',
  'east easy eats echo edge edit else emit ends epic eras even ever evil exam exit face',
  'fact fade fail fair fall fame fare farm fast fate fear feat feed feel feet fell felt',
  'fern file fill film find fine fire firm fish fist fits five flag flat flaw flee flew',
  'flex flip flow foam foil fold folk fond font food fool foot ford fore fork form fort',
  'foul four free frog from fuel full fund funk furl fury fuse fuss gain gala game gap',
  'gasp gate gave gaze gear gems gene gent germ gift gild girl give glad glam glee glen',
  'glow glue goal goat goes gold golf gone good gore gown grab gram gray grid grim grin',
  'grip grit grow grub gulf gull gulp gums gust guts guys hail hair half hall halo halt',
  'hand hang hard harm harp harsh hash haste hate haul have hawk haze head heal heap',
  'hear heat heed heel held hell helm help herb herd here hero hers hide high hike hill',
  'hint hips hire hiss hits hive hoax hold hole holy home hone hood hoof hook hope horn',
  'hose host hour howl huge hull hunt hurt hush hymn icon idea idle idol inch into iron',
  'isle item jazz jeans jerk jest jets join joke jolt jump june jury just keen keep kept',
  'kick kids kill kind king kiss kite knee knew knit knot know labs lack lady laid lake',
  'lamb lamp land lane lank laps lard lark lash last late laugh lava lawn laws lazy lead',
  'leaf leak lean leap left lend lens lent less liar lick life lift like limb lime line',
  'link lion lips list live load loaf loan lock loft logs lone long look loom loop loot',
  'lord lore lose loss lots loud love lows luck lull lump lung lure lush lust lute made',
  'mage maid mail main make male mall malt mane many maps mare mark mars mash mask mass',
  'mast mate math maze meal mean meat meek meet melt memo mend menu mere mesh mess mice',
  'mild mile milk mill mind mine mint mire miss mist mite mitt mix moan mock mode mold',
  'mole monk mood moon moor mope more morn moss most moth move much muck mule muse mush',
  'must mute myth nail name nap navy near neat neck need nest nets news next nice nick',
  'nine node none noon norm nose note noun nude null numb nuts oaks oath oats obey odds',
  'oils oily okay omits once ones only onto open opal oral orbs orca ores oval oven over',
  'owed owes owls owns pace pack pact page paid pail pain pair pale palm pane pant papa',
  'pare park pars part pass past path pats pave paws pays peak pear peas peck peel peer',
  'pegs pelt pens pent perk perm pest pets pick pics pier pigs pile pill pine ping pink',
  'pins pint pipe pits pity plan play plea plod plot plow ploy plug plum plus poem poet',
  'pole poll pond pool poor pope pore pork port pose post pots pour pout pray prey prod',
  'prop pros prow pubs puck puff pull pulp pump puns pure purl purr push puts putt quad',
  'quay quit quiz race rack rage raid rail rain rake ramp rams rang rank rant rape rare',
  'rash rate rats rave rays read real reap rear reed reef reel refs rein rent reps rest',
  'ribs rice rich ride rigs rill rim rind ring riot ripe rise risk road roam roar robe',
  'rock rode role roll romp roof rook room root rope rose ross rosy rots rough round',
  'rout rows rubs ruby rude rue rug ruin rule rump rung runs runt rush rust ruth rye',
].join(' ').split(' ');

const FIVE = [
  'about above abuse actor acute admit adopt adore adult after again agent agile agree',
  'ahead alarm album alert alien align alike alive alley allow alloy alone aloud alpha',
  'altar alter amber amend ample angel angle angry ankle annex annoy anvil apart apex',
  'apple apply apron arena argue arise armor aroma around arrow arson ashen aside asset',
  'atlas atom attic audio audit avail avert avoid awake award aware awful bacon badge',
  'badly bagel bail bait baker bales balmy bamboo bandit banjo barge barley barn barrel',
  'barren basic basil basin basis basket batch bathe batter battle beach beacon beagle',
  'beaker beam bean beard beast beat beauty beaver beckon bedlam beech beef beer beet',
  'befall before began begin begun behave behind being belfry bell bellow belly belong',
  'below belt bench bend benefit bent beret berry berth beset beside bestow betel better',
  'bevel beyond bible biceps bidder bidden bigot bike bile bilk bill billy bind binge',
  'bingo birch bird birth bishop bite bitter black blade blame blank blast blaze bleak',
  'bleat bleed bleep blend bless blew blight blind blink bliss blitz bloat block blonde',
  'blood bloom blot blow blue bluff blunt blur blush board boast boat bobbin bode body',
  'bogey bogus boil bold bolt bomb bond bone bonfire bongo bonnet bonus book boom boon',
  'boost boot booth booze border bore born borrow boss botany botch both bother bottle',
  'bottom bough bought bounce bound bout bowel bower bowl boxer brace brag braid brain',
  'brake branch brand brandy brass brave brawl brawn breach bread break breast breath',
  'breed breeze bribe brick bride brief brig bright brim brine bring brink brisk brittle',
  'broad broil broke brood brook broom broth brow browse bruise brush brute bubble buck',
  'bucket buckle buddy budge buff bugle build built bulb bulk bull bullet bully bump',
  'bunch bundle bunk bunker buoy burden bureau burger burglar burial buried burlap burly',
  'burner burnt burst bury bush bust busy butcher butt butter button buyer bypass byword',
  'cabal cabbage cabin cable cacao cache cactus cadet cage cajole cake calcium calf call',
  'caller calm camel camera camp canal canary cancel cancer candid candle candor cane',
  'canine cannon canoe canon canopy cant canteen canter canto canton canvas canyon',
  'capable capacity cape caper capital captain caption captive captor caramel carat',
  'caravan caraway carbon carcass card career careful caress caret cargo caribou caries',
  'carillon carina cariole carious carl carline carlo carlot carman carmine carnage carnal',
  'carnation carnival carnivore carob carol caroler carom caron carotene carousal carouse',
  'carp carpal carpel carper carpet carport carpus carriage carrier carrion carrot carry',
  'cart carte cartel carter cartilage carton cartoon carve carvel carven carver carving',
  'cascade case casebook casemate casement casework cash cashbox cashier cashless',
  'cashmere cask casket casque casserole cassette cassia cassock cast caste caster',
  'casting castle castor casual catalog catch cater cattle cause caulk',
].join(' ').split(' ');

const SIX = [
  'abacus accent accept access accord accuse achieve acorn acquire across action active',
  'actor actual acute adapt addict address adept adhere adjust admire admit adopt adore',
  'adorn advice advise affair affect afford afraid agency agenda agreed anchor ancient',
  'anger animal ankle annex announce annoy annual answer anthem antique anxious apart',
  'apology appeal appear apply appoint approve apricot arcade archer arctic ardent arena',
  'argue arise armada armlet badger bagels bailer baiter bakery banner banter barber',
  'barged barger barges barley barman barmen barons barony barrel barren barrio barrow',
  'barter basalt basest basher bashes basic basics basil basils basin basins basing basis',
  'basket basque basses bassos batch batched batcher batches bate bated bates batfish',
  'batfowl bath bathe bathed bather bathers bathes bathos baths batik batiks baton batons',
  'batten battens batter batters battle battled battler battles batts batty',
].join(' ').split(' ');

const SEVEN = [
  'lantern harvest letters reading writing morning evening kitchen gardens flowers',
  'friends journey weather thunder rainbow captain blanket cottage village markets',
  'bridges castles dragons wizards pirates sailors farmers millers bakers hunters',
  'singers dancers painters workers teacher scholar warrior kingdom valleys rivers',
  'forests meadows orchard granary bellows hammers furnace candles mirrors windows',
  'cupboard spinner weaver tailor cobbler tanner cooper arrows shields spears helmets',
  'banners trumpet minstrel jesters squires knights banquet festival wedding birthday',
  'holiday sabbath weekday january october sunrise sunset twilight midnight bedtime',
  'teatime suppers cellars garrets chamber hallway doorway gateway pathway roadway',
  'highway archway landing bedroom parlors pantry',
].join(' ').split(' ');

export const SEED_WORDS = [...new Set(
  SEVEN.filter((w) => w.length === 7).map((w) => w.toUpperCase()),
)];

const ALL = [...THREE, ...FOUR, ...FIVE, ...SIX, ...SEVEN];
export const LEXICON = new Set(ALL.map((w) => w.toUpperCase()));

export function isWord(word) {
  return LEXICON.has(word.toUpperCase());
}

// Every lexicon word the given letters can spell, longest first — the
// screenshot bot and the test suite both hunt with this.
export function spellable(letters) {
  const counts = {};
  for (const ch of letters) counts[ch] = (counts[ch] || 0) + 1;
  const out = [];
  for (const word of LEXICON) {
    if (word.length < 3 || word.length > letters.length) continue;
    const need = {};
    let ok = true;
    for (const ch of word) {
      need[ch] = (need[ch] || 0) + 1;
      if (need[ch] > (counts[ch] || 0)) { ok = false; break; }
    }
    if (ok) out.push(word);
  }
  out.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  return out;
}
