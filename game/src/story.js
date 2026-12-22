// The Ninth Bell — all writing: items, clues, objectives, intro/ending,
// and examine flavour. Puzzle facts live here so hints and clues agree.

// ---------------------------------------------------------------- items
// icon: short key the UI uses to draw the item in the inventory bar.
export const ITEMS = {
  brassKey: {
    name: 'Brass Key',
    desc: 'Small, warm from the floorboards. Its bow is stamped with a tiny wave.',
    icon: 'key-brass',
  },
  screwdriver: {
    name: 'Screwdriver',
    desc: 'A flathead with a chipped wooden handle. Still true, still strong.',
    icon: 'screwdriver',
  },
  logbook: {
    name: "Keeper's Logbook",
    desc: 'Oilcloth-bound, swollen with damp. The last entries are in a hurried hand.',
    icon: 'logbook',
  },
  matches: {
    name: 'Matches',
    desc: 'A tin of storm matches. The heads are fat with sulphur — they will light in a gale.',
    icon: 'matches',
  },
  lantern: {
    name: 'Storm Lantern',
    desc: 'A shuttered hand lantern, its glass smoked but sound. It wants a flame.',
    icon: 'lantern',
  },
  fuse: {
    name: 'Ceramic Fuse',
    desc: 'A spare fuse, white porcelain with brass caps. Heavy for its size.',
    icon: 'fuse',
  },
  cellarKey: {
    name: 'Cellar Key',
    desc: 'A long iron key, cold as the cellar it opens. Rust freckles the bit.',
    icon: 'key-iron',
  },
  oilCan: {
    name: 'Oil Can (empty)',
    desc: 'A dented pouring can with a long spout. It rings hollow when tapped.',
    icon: 'oilcan-empty',
  },
  oilCanFull: {
    name: 'Oil Can (full)',
    desc: 'Full of lamp oil, dark and sweet-smelling. Mind you do not spill it.',
    icon: 'oilcan-full',
  },
  valveWheel: {
    name: 'Valve Wheel',
    desc: 'A cast-iron handwheel, its rim polished by years of palms.',
    icon: 'valve',
  },
  gear: {
    name: 'Drive Gear',
    desc: 'A brass gear with one chipped tooth. The rest are sharp and clean.',
    icon: 'gear',
  },
  wick: {
    name: 'Lamp Wick',
    desc: 'A fresh woven wick, stiff with sizing, smelling faintly of paraffin.',
    icon: 'wick',
  },
  lensCloth: {
    name: 'Lens Cloth',
    desc: 'Soft chamois, folded in quarters. Made for glass that must not scratch.',
    icon: 'cloth',
  },
  crank: {
    name: 'Winding Crank',
    desc: 'The crank for the lamp mechanism. Its square socket fits one shaft only.',
    icon: 'crank',
  },
  flare: {
    name: 'Signal Flare',
    desc: 'A red hand flare. Bright, brief, and no substitute for a turning lamp.',
    icon: 'flare',
  },
  rope: {
    name: 'Coil of Rope',
    desc: 'Tarred hemp, neatly coiled. A keeper never throws good rope away.',
    icon: 'rope',
  },
  tinKey: {
    name: 'Tin Key',
    desc: 'A flat key of stamped tin, light as a coin. For a small lock, somewhere.',
    icon: 'key-tin',
  },
  magnet: {
    name: 'Horseshoe Magnet',
    desc: 'A red-painted horseshoe magnet, strong enough to lift a spanner. '
      + 'Tie it to a rope and it fishes for iron.',
    icon: 'magnet',
  },
  battery: {
    name: 'Wireless Battery',
    desc: 'A heavy glass accumulator cell, charged and sloshing faintly. '
      + 'The wireless set drinks exactly this.',
    icon: 'battery',
  },
  medal: {
    name: "Keeper's Medal",
    desc: 'A bronze lifesaving medal, 1911, for pulling four men off the reef '
      + 'in a open boat. He kept it locked away and never wore it.',
    icon: 'medal',
  },
};

// ---------------------------------------------------------------- clues
// Notebook entries, unlocked as the player finds them.
export const CLUES = [
  {
    id: 'scuffedRug',
    title: 'The Scuffed Rug',
    text: 'One corner of the rug is worn pale and curls up from the boards. '
      + 'Something flat has been slid beneath it, over and over, for years.',
  },
  {
    id: 'clock742',
    title: 'The Stopped Clock',
    text: 'The wall clock died at 7:42, hands frozen mid-evening. Whatever the '
      + 'keeper was doing then, he never wound it again. 7 — 4 — 2.',
  },
  {
    id: 'plaque1937',
    title: 'The Brass Plaque',
    text: 'By the lamp-room door, a plaque green with salt: "EST. 1937 — '
      + 'KEEP THE LIGHT." The year the tower was raised. Keepers remember years.',
  },
  {
    id: 'logSymbols',
    title: 'Doodles in the Margin',
    text: 'In the logbook margin, drawn again and again in pencil: a sun, a '
      + 'moon, a wave, a star. SUN — MOON — WAVE — STAR, always in that order.',
  },
  {
    id: 'logBell',
    title: 'The Bell Signal',
    text: 'The logbook is underlined twice: "In fog, ring the great bell nine '
      + 'times. Nine. No more, no less — the ships count, and so must we."',
  },
  {
    id: 'keeperNote',
    title: "The Keeper's Note",
    text: 'A note pinned inside the wardrobe: "Fuse box is down in the cellar '
      + 'if the lights go. Spare fuse lives in the clock case. Mind the dark."',
  },
  {
    id: 'tideChart',
    title: 'The Tide Chart',
    text: 'Tonight the tide turns at midnight and the reef shows its teeth. '
      + 'Any ship still out there has perhaps an hour before the rocks decide.',
  },
  {
    id: 'gullCount',
    title: 'Carved Gulls',
    text: 'Seven gulls are carved along the beam, each with its beak open. '
      + 'Idle work for idle watches — or a number someone wanted remembered.',
  },
  {
    id: 'drainKey',
    title: 'Something in the Drain',
    text: 'In the cellar puddle, under the drain grate, something small and '
      + 'tinny glints in the black water. Too deep for fingers. Iron, though — '
      + 'iron can be fished for, with a magnet on a rope.',
  },
  {
    id: 'radioFreq',
    title: 'The Coast Station',
    text: 'Pinned above the chart table, in the keeper\'s hand: "COAST STATION '
      + 'LISTENS ON 121.5 — CALL BEFORE YOU RING, IF THE SET HAS POWER."',
  },
  {
    id: 'morseCard',
    title: 'The Morse Card',
    text: 'A card wired to the Morse key, brown with age: SOS — three short, '
      + 'three long, three short. ··· −−− ··· The one word every keeper knows.',
  },
  {
    id: 'coastReply',
    title: 'The Coast Station Answers',
    text: 'Through the static, a calm voice: "Light, we hear you. Ship warned, '
      + 'lifeboat standing by. Keeper\'s safe combination, for the record: '
      + 'seven, one, nine. Ring your nine, keeper. We are listening."',
  },
  {
    id: 'logPages',
    title: 'Torn-Out Pages',
    text: 'Six pages are torn from the back of the logbook and hidden around '
      + 'the tower — desk, pillow, gallery, barrels, cabinet, chart table. '
      + 'The keeper scattered his last week where only a searcher would look.',
  },
];

// ------------------------------------------------------------ objectives
// The chain, in order. Hints escalate: nudge, direction, explicit.
export const OBJECTIVES = [
  {
    id: 'rugKey',
    text: 'Search the keeper\'s quarters',
    hint1: 'The room looks tidy, but one corner of it is worn from use.',
    hint2: 'Look at the rug by the bed. Its corner is scuffed and curling.',
    hint3: 'Click the curled corner of the rug to lift it — a brass key hides beneath.',
  },
  {
    id: 'deskDrawer',
    text: 'Open the locked desk drawer',
    hint1: 'You have a key now. What in this room is locked?',
    hint2: 'The desk drawer has a small brass lock, wave-stamped like your key.',
    hint3: 'Select the Brass Key, then click the desk drawer to unlock it.',
  },
  {
    id: 'clockFuse',
    text: 'Find what the keeper hid in the clock',
    hint1: 'The keeper left instructions somewhere. Have you read everything?',
    hint2: 'His note says a spare fuse lives in the clock case — but the case is screwed shut.',
    hint3: 'Use the Screwdriver on the wall clock to open its case and take the fuse.',
  },
  {
    id: 'wardrobe',
    text: 'Open the wardrobe dial lock',
    hint1: 'Three dials want three numbers. The room has been keeping time badly.',
    hint2: 'The wall clock stopped at a particular minute. Keepers reuse numbers.',
    hint3: 'Set the wardrobe dials to 7-4-2, the time on the stopped clock.',
  },
  {
    id: 'cellarKeyUse',
    text: 'Unlock the cellar grate',
    hint1: 'The wardrobe held a long iron key. Iron keys open iron things.',
    hint2: 'The grate in the floor is padlocked, and the dark below is total.',
    hint3: 'Select the Cellar Key and click the floor grate to unlock it.',
  },
  {
    id: 'lanternLight',
    text: 'Light the storm lantern',
    hint1: 'You will not feel your way down those steps blind.',
    hint2: 'A lantern and a way to light it — both should be within reach now.',
    hint3: 'Use the Matches on the Storm Lantern, then descend into the cellar.',
  },
  {
    id: 'fuseBox',
    text: 'Restore power at the fuse box',
    hint1: 'The cellar hums with dead wires. Something here is missing a part.',
    hint2: 'The fuse box has an empty socket, and you are carrying its match.',
    hint3: 'Open the fuse box and fit the Ceramic Fuse to bring the lights back.',
  },
  {
    id: 'cratePry',
    text: 'Pry open the nailed crate',
    hint1: 'That crate was nailed shut by someone in a hurry.',
    hint2: 'Nails yield to leverage. A flat tool would do nicely.',
    hint3: 'Use the Screwdriver on the crate to lever the lid off.',
  },
  {
    id: 'valveFill',
    text: 'Fill the oil can from the drum',
    hint1: 'The great lamp will need oil, and the drum down here is full of it.',
    hint2: 'The drum\'s tap has no wheel — but a wheel turned up in the crate.',
    hint3: 'Fit the Valve Wheel to the oil drum, then use the Oil Can to fill it.',
  },
  {
    id: 'keypadDoor',
    text: 'Open the lamp-room door',
    hint1: 'Four digits guard the lamp room. The tower announces its own age.',
    hint2: 'Read the brass plaque beside the door. Keepers remember years.',
    hint3: 'Enter 1-9-3-7 on the keypad — the year on the plaque, EST. 1937.',
  },
  {
    id: 'toolboxSymbols',
    text: 'Open the symbol-locked toolbox',
    hint1: 'Four dials, four little pictures. Someone doodled the answer.',
    hint2: 'Check the logbook margins — the same four symbols, always in order.',
    hint3: 'Set the toolbox dials to SUN, MOON, WAVE, STAR.',
  },
  {
    id: 'lensClean',
    text: 'Clean the great lens',
    hint1: 'A dirty lens scatters the light. Ships need a beam, not a smudge.',
    hint2: 'Salt and soot film the glass. Something soft was kept for this.',
    hint3: 'Use the Lens Cloth on the great lens until it shines clear.',
  },
  {
    id: 'lampAssemble',
    text: 'Rebuild the lamp mechanism',
    hint1: 'The lamp is in pieces: no fuel, no wick, nothing to turn it.',
    hint2: 'Oil, wick, gear and crank — four parts, one machine. Check your pockets.',
    hint3: 'Fit the Gear and Crank, seat the Wick, and pour in the full Oil Can.',
  },
  {
    id: 'lightLamp',
    text: 'Light the great lamp',
    hint1: 'Everything is ready. It only wants fire.',
    hint2: 'Your storm matches have lit one lamp tonight already.',
    hint3: 'Use the Matches on the assembled lamp to light it.',
  },
  {
    id: 'signalKey',
    text: 'Fish the tin key from the cellar drain',
    hint1: 'Something glints in the cellar puddle, under the drain grate.',
    hint2: 'Too deep for fingers — but iron can be fished for. Magnet, rope.',
    hint3: 'Take the magnet from the cellar workbench, keep your rope, then click the puddle.',
  },
  {
    id: 'signalRoom',
    text: 'Open the signal room hatch',
    hint1: 'The lamp room has a second door, and it is not for the lamp.',
    hint2: 'A riveted hatch marked SIGNAL, locked with a small tin lock.',
    hint3: 'Use the Tin Key on the signal hatch in the lamp room.',
  },
  {
    id: 'radioPower',
    text: 'Power the wireless set',
    hint1: 'The wireless set is dead, and the coast station cannot hear a dead set.',
    hint2: 'It wants its accumulator battery. The workbench drawer kept one.',
    hint3: 'Fit the Wireless Battery into the wireless set in the signal room.',
  },
  {
    id: 'morseSOS',
    text: 'Call the coast station: tune, then send SOS',
    hint1: 'Power is not enough — the set must find the coast station first.',
    hint2: 'The pinned note gives the frequency. The card by the key gives the word.',
    hint3: 'Tune the wireless to 121.5, lock on, then tap SOS: ··· −−− ···',
  },
  {
    id: 'safeOpen',
    text: "Open the keeper's safe",
    hint1: 'The coast station knew the keeper well — well enough to keep his numbers.',
    hint2: 'Their reply named the safe combination. Check your notebook.',
    hint3: 'Set the safe dials to 7-1-9 and take what he locked away.',
  },
  {
    id: 'bellNine',
    text: 'Ring the fog bell — nine times',
    hint1: 'Light alone may not reach her through this fog. The keeper had a signal.',
    hint2: 'The logbook underlined it twice. The ships count the strokes.',
    hint3: 'Ring the fog bell exactly nine times. No more, no less.',
  },
];

// ------------------------------------------------------------- intro/outro
export const INTRO = [
  'The storm took the causeway at dusk.',
  'You came up the tower steps to warn the keeper —',
  'and found his door barred by wreckage, his lamp dark,',
  'and no sign of the man himself.',
  '',
  'Out beyond the reef, a ship is feeling her way in,',
  'blind in the rain, counting on a light that is not there.',
  '',
  'Relight the great lamp. Ring the fog bell nine times.',
  'Bring her home.',
];

export const ENDING = {
  title: 'The Ninth Bell',
  lines: [
    'The beam sweeps out over black water,',
    'and on the ninth stroke of the bell,',
    'an answering horn sounds through the rain —',
    'long, low, and turning away from the reef.',
    '',
    'You stand in the lamplight, soaked and shaking,',
    'watching her lights slide safe past the rocks.',
    '',
    'Somewhere below, the keeper\'s clock ticks again.',
    'The light is lit. The count was true.',
    'Nine. No more, no less.',
  ],
};

// The fuller ending: lamp lit, SOS heard, bell counted true.
export const ENDING_RADIO = {
  title: 'Heard, and Seen',
  lines: [
    'The beam sweeps out over black water,',
    'the wireless crackles — "Light, we have her,',
    'she is turning, she is safe" —',
    'and on the ninth stroke of the bell,',
    'her horn answers through the rain.',
    '',
    'Light, voice and bell: the whole liturgy,',
    'the way the keeper would have done it.',
    'His medal is heavy in your pocket.',
    'You will give it back to him yourself —',
    'the lifeboat is already launching.',
  ],
};

// --------------------------------------------------------------- examine
// Flavour text for clicking a hotspot with nothing selected.
export const EXAMINE = {
  bed: 'A narrow iron bed, blankets folded with naval precision. The keeper '
    + 'made it this morning, expecting to sleep in it tonight.',
  painting: 'A painting of this very tower in fair weather, gulls wheeling. '
    + 'The artist never had to climb it in a storm.',
  window: 'Rain hammers the glass. Between gusts you can see the sea standing '
    + 'up in white ridges, and nothing else at all.',
  stove: 'The little stove is cold, its ash grey and undisturbed. No tea was '
    + 'made tonight. Whatever happened, happened before supper.',
  desk: 'Charts, a dividers, a mug gone cold. The drawer is locked — the '
    + 'keeper kept his small valuables out of idle hands.',
  wardrobe: 'A tall wardrobe with a three-dial combination lock where the '
    + 'handle should be. The keeper trusted numbers more than keys.',
  clock: 'The wall clock stopped at 7:42. Its case is screwed shut, and '
    + 'something small rattles inside when you tap the wood.',
  rug: 'A braided rug, faded to the colour of old rope. One corner is worn '
    + 'pale and curls away from the boards.',
  plaque: '"EST. 1937 — KEEP THE LIGHT." The brass is green with salt, but '
    + 'someone still polishes the letters.',
  washstand: 'An enamel basin, a razor, a towel stiff with salt air. Ordinary '
    + 'things, waiting for an ordinary evening that never came.',
  shelf: 'Jars of lampblack, spare mantles, a tin of tea. Everything labelled '
    + 'in the same careful hand.',
  stairsUp: 'Stone steps spiral up toward the lamp room. The draught coming '
    + 'down them smells of oil and cold iron.',
  grate: 'An iron grate set into the floor, padlocked. Below it, cellar dark '
    + 'breathes up, damp and absolute.',
  drum: 'A riveted oil drum, near full by the sound of it. Its tap is missing '
    + 'the handwheel — someone removed it on purpose.',
  fusebox: 'The fuse box hangs open, one socket empty and blackened. The '
    + 'storm took the fuse, and the lights with it.',
  crate: 'A shipping crate, nailed shut in a hurry, stencilled FRAGILE. '
    + 'Whatever is inside, it was not meant for tonight.',
  shelves: 'Cellar shelves of preserved everything: pickles, paint, paraffin, '
    + 'a row of bottles with no labels at all.',
  workbench: 'A workbench scarred by forty years of repairs. Every tool has '
    + 'its outline painted on the board — and one outline is empty.',
  lens: 'The great Fresnel lens, taller than you, ring upon ring of glass. '
    + 'Tonight it is filmed with salt and soot, and dark as a held breath.',
  mechanism: 'The lamp mechanism: reservoir, burner, and the clockwork that '
    + 'turns the lens. Pieces are missing. The keeper was mid-repair.',
  toolbox: 'A steel toolbox with four symbol dials instead of a keyhole — '
    + 'sun, moon, wave, star, and a dozen other little pictures.',
  bell: 'The fog bell, green-bronze and massive, its rope worn smooth. '
    + 'Ships count its strokes the way you would count a heartbeat.',
  gallery: 'The gallery rail, slick with rain. Beyond it, the whole storm — '
    + 'and somewhere in it, a ship that cannot see the rocks.',
  doorLamp: 'The lamp-room door is steel, with a four-digit keypad glowing '
    + 'faintly. Even locked out, the tower keeps its secrets politely.',
  reservoir: 'The lamp\'s oil reservoir, dry as a bone and smelling of old '
    + 'paraffin. It wants filling before anything burns.',
  chart: 'Tonight\'s tide chart, pinned and annotated. Midnight: the tide '
    + 'turns, the reef bares its teeth, and time runs out.',
  signalHatch: 'A riveted iron hatch stencilled SIGNAL, padlocked with a '
    + 'small tin lock. Behind it, the keeper\'s wireless room — his voice '
    + 'to the shore, when the sea allowed one.',
  hatchBack: 'The hatch back to the lamp room, where the great lens turns '
    + 'its slow, bright argument with the dark.',
  radio: 'A valve wireless set, brass and bakelite, its dial marked 100 to '
    + '140. Dead without its accumulator battery; with power, it could '
    + 'raise the coast station through any storm God makes.',
  morseKey: 'The Morse key, its knob polished by a thumb that sent weather '
    + 'reports for thirty years. A card wired beside it: SOS, ··· −−− ···',
  safe: 'The keeper\'s safe, three dial wheels and a handle like a ship\'s '
    + 'wheel in miniature. Whatever he loved most, he locked in here.',
  chartTable: 'Sea charts weighted with a brass rule, the reef inked red. '
    + 'A pinned note: "COAST STATION LISTENS ON 121.5."',
  cabinet: 'A supply cabinet: signal cartridges, spare valves, tins of '
    + 'everything a keeper might need at 3 a.m. in a gale.',
  porthole: 'Through the porthole, the sea stands up in white ridges and '
    + 'falls back, over and over, like something breathing in its sleep.',
  signalFlags: 'Signal flags strung to dry, bright even in lamplight. '
    + 'By day they could spell a sentence to a passing ship. Tonight, '
    + 'the wireless and the bell must do the talking.',
};
