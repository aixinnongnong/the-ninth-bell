// state.js — core game state and puzzle logic for "The Ninth Bell".
//
// You are the relief keeper, locked inside a lighthouse while a storm
// tears at the rock. The lamp is cold, the fog bell is silent, and a ship
// is feeling its way toward the reef. Relight the lamp. Ring the bell
// nine times. Bring her home.
//
// This module owns everything about *what happens*: flags, inventory,
// clues, objectives, overlays and the full puzzle chain across the three
// rooms (keeper's quarters, cellar, lamp room). Rendering and input live
// elsewhere; they call interact()/useItem()/solveOverlay() and read S.

import { ITEMS, CLUES, OBJECTIVES, EXAMINE } from './story.js';

// ---------------------------------------------------------------------------
// Small lookup helpers (tolerant of story.js data shapes)
// ---------------------------------------------------------------------------

function prettify(id) {
  return String(id)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function itemName(id) {
  if (Array.isArray(ITEMS)) {
    const found = ITEMS.find((it) => it && (it.id === id || it === id));
    if (found) return found.name || found.title || prettify(id);
  } else if (ITEMS && typeof ITEMS === 'object') {
    const entry = ITEMS[id];
    if (typeof entry === 'string') return entry;
    if (entry) return entry.name || entry.title || prettify(id);
  }
  return prettify(id);
}

function objectiveIdAt(index) {
  const obj = OBJECTIVES && OBJECTIVES[index];
  if (!obj) return null;
  return typeof obj === 'string' ? obj : obj.id || null;
}

function examineText(hotspotId, count) {
  if (!EXAMINE) return null;
  const entry = EXAMINE[hotspotId];
  if (!entry) return null;
  if (typeof entry === 'string') return entry;
  if (Array.isArray(entry) && entry.length) {
    return entry[Math.min(count - 1, entry.length - 1)];
  }
  if (typeof entry === 'object') return entry.text || entry.desc || null;
  return null;
}

// ---------------------------------------------------------------------------
// State creation and primitive operations
// ---------------------------------------------------------------------------

export function createState() {
  return {
    room: 'quarters',
    flags: {},
    items: [],
    selected: null,
    clues: [],
    objective: 0,
    hintsUsed: 0,
    hintLevel: 0,
    startedAt: Date.now(),
    elapsed: 0,
    message: '',
    messageAt: 0,
    overlay: null,
    bellRung: 0,
    crankTurns: 0,
    ended: false,
    moves: 0,
    examined: {},
  };
}

export function has(S, id) {
  return S.items.includes(id);
}

export function say(S, text) {
  S.message = text;
  S.messageAt = Date.now();
  return text;
}

export function give(S, id) {
  if (has(S, id)) return false;
  S.items.push(id);
  say(S, `Taken: ${itemName(id)}`);
  return true;
}

export function remove(S, id) {
  const i = S.items.indexOf(id);
  if (i === -1) return false;
  S.items.splice(i, 1);
  if (S.selected === id) S.selected = null;
  return true;
}

export function addClue(S, id) {
  if (!id || S.clues.includes(id)) return false;
  // CLUES is referenced so a missing id in story.js is easy to spot in
  // development, but an unknown clue is still recorded rather than lost.
  void CLUES;
  S.clues.push(id);
  return true;
}

export function advance(S, objectiveId) {
  // Players solve out of order (lighting the lantern before opening the
  // grate, say), so completing any objective at or ahead of the current
  // one moves the marker past it instead of wedging on a step already done.
  let idx = -1;
  for (let i = 0; i < (OBJECTIVES ? OBJECTIVES.length : 0); i++) {
    if (objectiveIdAt(i) === objectiveId) { idx = i; break; }
  }
  if (idx < S.objective) return false;
  S.objective = idx + 1;
  S.hintLevel = 0;
  return true;
}

export function currentObjective(S) {
  if (!OBJECTIVES || S.objective >= OBJECTIVES.length) return null;
  return OBJECTIVES[S.objective];
}

// Fallback hints, used when story.js does not carry its own hint ladder
// for an objective. Three rungs each: nudge, direction, answer.
const FALLBACK_HINTS = {
  rugKey: [
    'Something in this room has been dragged, again and again.',
    'Look low. The rug by the bed has a corner that will not lie flat.',
    'Click the rug twice: once to notice the scuffs, once to lift it and take the brass key.',
  ],
  deskDrawer: [
    'The keeper wrote everything down. Where would he lock it away?',
    'The desk drawer is locked — and you are carrying a small brass key.',
    'Use the brass key on the desk drawer to get the screwdriver and the logbook.',
  ],
  clockFuse: [
    'The clock stopped at a very particular time. Read it, then think like an electrician.',
    '7:42. And behind that screwed-down clock case, something the cellar needs.',
    'With the screwdriver, open the clock case and take the fuse. Remember 7-4-2.',
  ],
  wardrobe: [
    'Three brass dials on the wardrobe. Three numbers you have already seen.',
    'The clock stopped at 7:42. The wardrobe is listening for exactly that.',
    'Set the wardrobe dials to 7, 4, 2 — then search the keeper\'s coat inside.',
  ],
  lanternLight: [
    'The cellar below the grate is pitch black. You need a light you can carry.',
    'A lantern from the shelf, and matches from somewhere warm and ashy.',
    'Take the lantern from the shelf and the matches from the stove, then use the matches on the lantern.',
  ],
  cellarKeyUse: [
    'The grate in the floor is padlocked, but coats have pockets.',
    'The cellar key from the wardrobe coat fits the grate padlock.',
    'Unlock the grate with the cellar key, light the lantern, and climb down.',
  ],
  cratePry: [
    'Down in the cellar, something is nailed shut and heavy with iron.',
    'A pry bar would do. A sturdy screwdriver might, in a pinch.',
    'Pry the crate open with the screwdriver: a valve wheel and a gear are inside.',
  ],
  fuseBox: [
    'The cellar lights died for a reason, and the reason has a glass tube.',
    'The fuse box by the stairs is missing exactly what the clock was hiding.',
    'Fit the fuse from the clock into the cellar fuse box to bring the lights back.',
  ],
  valveFill: [
    'The lamp drinks oil. The oil lives in that great drum, behind a valve with no wheel.',
    'Fit the valve wheel from the crate onto the drum, then you will need something to fill.',
    'Install the valve wheel on the drum, take the oil can, and fill it at the drum.',
  ],
  keypadDoor: [
    'The lamp-room door wants four numbers. The building itself remembers them.',
    'A plaque on the quarters wall carries a year. Doors love years.',
    'Enter 1937 — the year on the plaque — into the lamp-room door keypad.',
  ],
  toolboxSymbols: [
    'Four symbols on the toolbox lid. The keeper\'s logbook speaks that language.',
    'Sun, moon, wave, star — the logbook\'s order for lighting the lamp.',
    'Press sun, moon, wave, star on the toolbox, then take the crank inside.',
  ],
  lensClean: [
    'A lamp behind a filthy lens is just a candle in a jar.',
    'Something soft in the wardrobe coat was made for exactly this glass.',
    'Clean the lens with the lens cloth from the wardrobe.',
  ],
  lampAssemble: [
    'The lamp wants four things before it will burn: fuel, a wick, and its turning gear.',
    'Oil and a fresh wick for the reservoir; the gear and crank for the mechanism.',
    'Pour the full oil can and fit the wick at the reservoir; install the gear and crank in the mechanism.',
  ],
  lightLamp: [
    'Everything is ready but the flame itself.',
    'You have carried matches since the stove. The lamp is waiting.',
    'With oil, wick, gear, crank and a clean lens in place, use the mechanism to light the lamp with your matches.',
  ],
  bellNine: [
    'Light alone will not turn her. She needs a voice to steer by.',
    'The fog bell hangs by the gallery. The logbook says nine strokes.',
    'Ring the fog bell nine times, now that the lamp is lit.',
  ],
  signalKey: [
    'Something small and tinny glints in the cellar puddle, under the drain grate.',
    'Too deep for fingers — but iron can be fished for. A magnet, on a rope.',
    'Take the magnet and battery from the cellar workbench drawer, keep your rope, then click the puddle to fish up the tin key.',
  ],
  signalRoom: [
    'The lamp room has a second door, and it is not for the lamp.',
    'A riveted hatch stencilled SIGNAL, locked with a small tin lock.',
    'Use the Tin Key on the signal hatch in the lamp room.',
  ],
  radioPower: [
    'The wireless set is dead, and the coast station cannot hear a dead set.',
    'It wants its accumulator battery — the cellar workbench drawer kept one.',
    'Fit the Wireless Battery into the wireless set in the signal room.',
  ],
  morseSOS: [
    'Power is not enough — the set must find the coast station first.',
    'The pinned note gives the frequency; the card by the key gives the word.',
    'Tune the wireless to 121.5 and lock on, then tap SOS on the Morse key: three short, three long, three short.',
  ],
  safeOpen: [
    'The coast station knew the keeper well — well enough to keep his numbers.',
    'Their reply named the safe combination. It is in your notebook.',
    'Set the safe dials to 7-1-9 and take what he locked away.',
  ],
};

export function requestHint(S) {
  const obj = currentObjective(S);
  if (!obj) return 'The bell has spoken. There is nothing left to solve.';
  const id = objectiveIdAt(S.objective);
  if (S.hintLevel < 3) {
    S.hintLevel += 1;
    S.hintsUsed += 1;
  }
  const level = Math.max(1, Math.min(3, S.hintLevel));
  const own = (typeof obj === 'object' && (obj.hints || obj.hint)) || null;
  if (Array.isArray(own) && own[level - 1]) return own[level - 1];
  if (typeof own === 'string' && level === 1) return own;
  const ladder = FALLBACK_HINTS[id];
  if (ladder) return ladder[level - 1];
  const text = typeof obj === 'string' ? obj : obj.text || obj.title || '';
  return text
    ? `Think about this: ${text}`
    : 'Look carefully at everything in the room, and read the logbook again.';
}

export function pageCount(S) {
  let n = 0;
  for (let i = 1; i <= 6; i++) if (S.flags['page' + i]) n += 1;
  return n;
}

// Six torn-out log pages hide around the tower; each is a small story beat
// and shaves the final grade penalty.
function collectPage(S, n, where) {
  const key = 'page' + n;
  if (S.flags[key]) return false;
  S.flags[key] = true;
  addClue(S, 'logPages');
  say(S, `${where} A torn-out log page, in the keeper's hand — page ${pageCount(S)} of six. You smooth it into the logbook where it belongs.`);
  return true;
}

export function score(S) {
  const time = S.elapsed > 0 ? S.elapsed : Date.now() - S.startedAt;
  const minutes = time / 60000;
  const penalty = minutes + S.hintsUsed * 2
    - pageCount(S) - (S.flags.morseSent ? 2 : 0) - (has(S, 'medal') ? 1 : 0);
  let grade = 'C';
  if (penalty <= 14) grade = 'S';
  else if (penalty <= 22) grade = 'A';
  else if (penalty <= 35) grade = 'B';
  return { time, hints: S.hintsUsed, moves: S.moves, grade };
}

// ---------------------------------------------------------------------------
// Shared puzzle helpers
// ---------------------------------------------------------------------------

function flavor(S, hotspotId, fallback) {
  const text = examineText(hotspotId, S.examined[hotspotId] || 1);
  say(S, text || fallback);
  return { sound: null };
}

function lightLantern(S) {
  if (!has(S, 'lantern')) {
    say(S, 'Matches, yes — but nothing to light that you can carry. A lantern would help.');
    return { sound: null };
  }
  if (!has(S, 'matches')) {
    say(S, 'The lantern is full of oil and empty of flame. You need matches.');
    return { sound: null };
  }
  if (S.flags.lanternLit) {
    say(S, 'The lantern already burns steady and bright, swaying a little with the storm.');
    return { sound: null };
  }
  S.flags.lanternLit = true;
  advance(S, 'lanternLight');
  say(S, 'The match flares, the wick catches, and the lantern throws a brave circle of light. Now the dark below the grate has somewhere to retreat to.');
  return { sound: 'match' };
}

function checkAssemble(S) {
  const f = S.flags;
  if (f.oilIn && f.wickIn && f.gearIn && f.crankIn) {
    advance(S, 'lampAssemble');
    return true;
  }
  return false;
}

function missingLampParts(S) {
  const f = S.flags;
  const missing = [];
  if (!f.gearIn) missing.push('the drive gear');
  if (!f.crankIn) missing.push('the winding crank');
  if (!f.oilIn) missing.push('oil in the reservoir');
  if (!f.wickIn) missing.push('a fresh wick');
  if (!f.lensClean) missing.push('a clean lens');
  return missing;
}

// ---------------------------------------------------------------------------
// The core puzzle logic
// ---------------------------------------------------------------------------

export function interact(S, hotspotId) {
  const f = S.flags;
  S.moves += 1;
  S.examined[hotspotId] = (S.examined[hotspotId] || 0) + 1;

  // The cellar swallows all detail until you bring light with you.
  const cellarHotspots = [
    'fusebox', 'drum', 'crate', 'shelves', 'workbench', 'puddle', 'barrels',
  ];
  if (
    S.room === 'cellar' &&
    cellarHotspots.includes(hotspotId) &&
    !f.lanternLit &&
    !f.cellarLit
  ) {
    say(S, 'Too dark. The cellar is a held breath of black air, and your hands find only cold stone. Bring a lit lantern.');
    return { sound: null };
  }

  switch (hotspotId) {
    // ------------------------------------------------------------- quarters
    case 'rug': {
      if (f.rugDone) {
        return flavor(S, 'rug', 'The rug lies flat now, its secret given up. The floorboards beneath are worn pale where the keeper knelt.');
      }
      if (!f.rugSeen) {
        f.rugSeen = true;
        addClue(S, 'scuffedRug');
        say(S, 'The rug\'s corner is scuffed raw, as if lifted a hundred times by a hurried hand. Something is hidden under there.');
        return { sound: 'rustle' };
      }
      f.rugDone = true;
      give(S, 'brassKey');
      advance(S, 'rugKey');
      say(S, 'Under the rug, taped to the floorboard: a small brass key, still warm from nobody\'s hand. Taken: Brass Key.');
      return { sound: 'pickup' };
    }

    case 'desk': {
      if (!f.drawerOpen) {
        if (S.selected === 'brassKey' || has(S, 'brassKey')) {
          f.drawerOpen = true;
          give(S, 'screwdriver');
          give(S, 'logbook');
          addClue(S, 'logSymbols');
          addClue(S, 'logBell');
          advance(S, 'deskDrawer');
          say(S, 'The brass key turns with a sigh. Inside: a screwdriver, and the keeper\'s logbook — its last page a liturgy of symbols, sun-moon-wave-star, and a note: "When the lamp burns, ring nine." Taken: Screwdriver, Logbook.');
          return { sound: 'unlock' };
        }
        say(S, 'The desk drawer is locked fast. Whatever the keeper valued, he locked it in here — a small brass key would fit.');
        return { sound: 'locked' };
      }
      if (collectPage(S, 1, 'Under the tide tables, weighted by the photograph:')) {
        return { sound: 'page' };
      }
      return flavor(S, 'desk', 'Pencils, tide tables, a photograph of a woman laughing into the wind. Nothing else the storm can use.');
    }

    case 'clock': {
      addClue(S, 'clock742');
      addClue(S, 'keeperNote');
      if (has(S, 'screwdriver') && !f.fuseTaken) {
        f.fuseTaken = true;
        give(S, 'fuse');
        advance(S, 'clockFuse');
        say(S, 'The clock stopped at 7:42, hands frozen mid-tick. Behind its screwed-down case, wrapped in oilcloth: a spare fuse. The keeper hid his spares where only he would think to look. Taken: Fuse.');
        return { sound: 'creak' };
      }
      if (f.fuseTaken) {
        return flavor(S, 'clock', '7:42 forever, until someone winds it. The empty case gapes where the fuse slept.');
      }
      say(S, 'The wall clock stopped at 7:42 — the minute the light died, perhaps. Its case is screwed shut, and something rattles faintly inside when you tap it.');
      return { sound: 'tick' };
    }

    case 'wardrobe': {
      if (!f.wardrobeOpen) {
        S.overlay = { type: 'dial', code: [7, 4, 2], dials: [0, 0, 0] };
        say(S, 'The wardrobe is locked with three brass dials. Three numbers, and the room has been whispering numbers all night.');
        return { sound: 'dial' };
      }
      if (!f.coatSearched) {
        f.coatSearched = true;
        give(S, 'cellarKey');
        give(S, 'lensCloth');
        advance(S, 'wardrobe');
        say(S, 'The keeper\'s oilskin coat hangs heavy and salt-stiff. In its pockets: a cellar key, and a soft lens cloth folded with a priest\'s care. Taken: Cellar Key, Lens Cloth.');
        return { sound: 'rustle' };
      }
      return flavor(S, 'wardrobe', 'Boots, oilskins, a scarf that smells of pipe smoke. The coat has given up its secrets.');
    }

    case 'painting': {
      addClue(S, 'gullCount');
      return flavor(S, 'painting', 'A watercolour of this very rock, painted in kinder weather. Seven gulls wheel over the lamp — you count them twice. Seven.');
    }

    case 'bed': {
      if (collectPage(S, 2, 'Under the pillow, folded once, where a man keeps what he reads last:')) {
        return { sound: 'page' };
      }
      return flavor(S, 'bed', 'A narrow bunk, blankets squared with naval spite. No sleep tonight; the storm is keeping your watch for you.');
    }

    case 'window': {
      return flavor(S, 'window', 'Rain needling the glass, and beyond it the black shoulder of the sea. Somewhere out there a ship is counting on a light that is not burning.');
    }

    case 'stove': {
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        give(S, 'matches');
        say(S, 'In the stove\'s ash, kept dry in a tin: a box of matches. The keeper\'s first rule — fire, kept ready. Taken: Matches.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'stove', 'Cold ash and the ghost of a hundred kettles. The stove has nothing left to give.');
    }

    case 'plaque': {
      addClue(S, 'plaque1937');
      return flavor(S, 'plaque', 'A brass plaque, polished by generations of thumbs: "THIS LIGHT RAISED 1937. KEEP HER BURNING." 1937. The building remembers its birthday.');
    }

    case 'washstand': {
      if (!f.ropeTaken) {
        f.ropeTaken = true;
        give(S, 'rope');
        say(S, 'Coiled under the washstand, tarred and trustworthy: a length of rope. Taken: Rope.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'washstand', 'A chipped basin, a razor, water gone still as glass. The keeper\'s small, orderly life.');
    }

    case 'shelf': {
      let took = false;
      if (!f.lanternTaken) {
        f.lanternTaken = true;
        give(S, 'lantern');
        took = true;
      }
      if (!f.flareTaken) {
        f.flareTaken = true;
        give(S, 'flare');
        took = true;
      }
      if (took) {
        say(S, 'On the shelf: a storm lantern, full of oil, and a signal flare in waxed paper. Taken: Lantern, Flare.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'shelf', 'Jars of screws, a ball of twine, spare wicks gone yellow. The shelf has given what it had.');
    }

    case 'chart': {
      addClue(S, 'tideChart');
      return flavor(S, 'chart', 'The tide chart is pinned crooked, tonight\'s high water circled in red. At this tide the reef lies a fathom under the swell — invisible, and hungry.');
    }

    case 'grate': {
      if (!f.grateOpen) {
        if (has(S, 'cellarKey')) {
          f.grateOpen = true;
          advance(S, 'cellarKeyUse');
          say(S, 'The cellar key grinds in the padlock and the iron grate swings up, breathing cold, oil-smelling air. Stone steps descend into the dark.');
          return { sound: 'unlock' };
        }
        say(S, 'An iron grate in the floor, padlocked. Below it, the cellar — where the oil and the fuse box live. You need the cellar key.');
        return { sound: 'locked' };
      }
      if (!f.lanternLit && !f.cellarLit) {
        say(S, 'You put a foot on the first step and the dark pushes back. Without a lit lantern, those steps are a broken neck waiting. Light the lantern first.');
        return { sound: null };
      }
      S.room = 'cellar';
      say(S, 'Lantern raised, you descend into the cellar. The storm becomes a distant argument overhead.');
      return { sound: 'steps' };
    }

    case 'stairsUp': {
      if (!f.lampDoorOpen) {
        S.overlay = { type: 'keypad', code: '1937', entry: '' };
        say(S, 'The iron stairs climb to the lamp room, but its door is shut with a four-digit keypad. The keeper trusted numbers more than keys.');
        return { sound: 'keypad' };
      }
      S.room = 'lamp';
      say(S, 'Up the iron stairs, into the glass crown of the tower. The great lens waits, dark as a closed eye.');
      return { sound: 'steps' };
    }

    // --------------------------------------------------------------- cellar
    case 'stairsUpCellar': {
      S.room = 'quarters';
      say(S, 'Back up into the keeper\'s quarters, where the stove ticks as it cools.');
      return { sound: 'steps' };
    }

    case 'fusebox': {
      if (f.cellarLit) {
        return flavor(S, 'fusebox', 'The new fuse glows faintly with honest work. The cellar lights hum their one-note hymn.');
      }
      if (has(S, 'fuse')) {
        remove(S, 'fuse');
        f.cellarLit = true;
        advance(S, 'fuseBox');
        say(S, 'The fuse seats with a click — and the cellar blooms with light. Cages of shadow flee to the corners. Now you can see what the keeper stored down here.');
        return { sound: 'power' };
      }
      addClue(S, 'keeperNote');
      say(S, 'The fuse box hangs open, one socket empty and blackened. A pencilled note inside the lid: "Spare where time stops." You need a fuse.');
      return { sound: 'locked' };
    }

    case 'drum': {
      if (!f.valveOn) {
        if (has(S, 'valveWheel')) {
          remove(S, 'valveWheel');
          f.valveOn = true;
          say(S, 'The valve wheel spins onto the drum\'s stem and turns, stiff, then willing. Deep inside, oil shifts and sighs. Now you need a can to fill.');
          return { sound: 'valve' };
        }
        say(S, 'A great oil drum, its valve stem bare — the wheel is missing. No wheel, no oil; no oil, no lamp.');
        return { sound: 'locked' };
      }
      if (has(S, 'oilCan') && !has(S, 'oilCanFull')) {
        remove(S, 'oilCan');
        give(S, 'oilCanFull');
        advance(S, 'valveFill');
        say(S, 'You crack the valve and the can fills with a thick, amber glug-glug. Enough oil to wake the lamp. Taken: Full Oil Can.');
        return { sound: 'valve' };
      }
      if (has(S, 'oilCanFull')) {
        return flavor(S, 'drum', 'The drum ticks as it settles. Your can is full; the lamp is thirsty. Upstairs with it.');
      }
      say(S, 'The valve turns freely now, but you have nothing to catch the oil in. Find an oil can.');
      return { sound: null };
    }

    case 'crate': {
      if (!f.crateOpen) {
        if (has(S, 'screwdriver')) {
          f.crateOpen = true;
          give(S, 'valveWheel');
          give(S, 'gear');
          advance(S, 'cratePry');
          say(S, 'The screwdriver bites under the lid and the nails scream out one by one. Inside, nested in straw: a valve wheel and a heavy brass gear. Taken: Valve Wheel, Gear.');
          return { sound: 'creak' };
        }
        say(S, 'A stout crate, nailed shut, stencilled FRAGILE in lying letters. You need something to pry with.');
        return { sound: 'locked' };
      }
      return flavor(S, 'crate', 'Straw, splinters, and the smell of machine oil. The crate has surrendered its iron.');
    }

    case 'shelves': {
      if (!f.wickTaken) {
        f.wickTaken = true;
        give(S, 'wick');
        if (!has(S, 'oilCan') && !has(S, 'oilCanFull') && !f.oilCanTaken) {
          f.oilCanTaken = true;
          give(S, 'oilCan');
          say(S, 'Cellar shelves: tins, twine, and — wrapped in paper — a fresh lamp wick. Beside it, an empty oil can. Taken: Wick, Oil Can.');
        } else {
          say(S, 'Among the tins, wrapped in paper against the damp: a fresh lamp wick, white as a communion cloth. Taken: Wick.');
        }
        return { sound: 'pickup' };
      }
      if (!has(S, 'oilCan') && !has(S, 'oilCanFull') && !f.oilCanTaken) {
        f.oilCanTaken = true;
        give(S, 'oilCan');
        say(S, 'Behind a jar of nails: an empty oil can, dented but sound. Taken: Oil Can.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'shelves', 'Preserves, paraffin, a decade of labelled tins. The keeper feared hunger less than darkness.');
    }

    case 'workbench': {
      if (!f.workbenchSearched) {
        f.workbenchSearched = true;
        give(S, 'magnet');
        give(S, 'battery');
        say(S, 'The workbench drawer sticks, then surrenders: a red horseshoe magnet, strong as a grudge, and the wireless set\'s accumulator battery, charged and heavy. Taken: Horseshoe Magnet, Wireless Battery.');
        return { sound: 'creak' };
      }
      return flavor(S, 'workbench', 'A workbench scarred by a thousand small repairs, tools hung in painted outlines — every one accounted for, except the ones you are carrying.');
    }

    case 'puddle': {
      if (!f.drainFished) {
        if (has(S, 'magnet') && has(S, 'rope')) {
          f.drainFished = true;
          give(S, 'tinKey');
          advance(S, 'signalKey');
          say(S, 'Magnet tied to rope, lowered into the black water under the drain grate. It clicks against something small and tinny — and up comes a flat tin key, dripping. Taken: Tin Key.');
          return { sound: 'pickup' };
        }
        addClue(S, 'drainKey');
        say(S, has(S, 'magnet')
          ? 'Something tinny glints under the drain grate, too deep for fingers. The magnet could fish it — if you had a rope to lower it on. The washstand kept one.'
          : 'Seawater pools black and still — and under the drain grate, something small and tinny glints. Too deep for fingers. Iron can be fished for, though: a magnet on a rope.');
        return { sound: null };
      }
      return flavor(S, 'puddle', 'Seawater seeps through the rock and pools here, black and still. Your lantern doubles itself in it, two small suns in the cellar dark.');
    }

    case 'barrels': {
      if (collectPage(S, 4, 'Tucked under a barrel hoop, dry as a secret:')) {
        return { sound: 'page' };
      }
      return flavor(S, 'barrels', 'Rain barrels, full to the brim, drumming softly as the storm finds the downpipe. Water is the one thing this rock never lacks.');
    }

    // ------------------------------------------------------------ lamp room
    case 'stairsDown': {
      S.room = 'quarters';
      say(S, 'Down the iron stairs to the keeper\'s quarters, the storm shouldering the tower as you go.');
      return { sound: 'steps' };
    }

    case 'lens': {
      if (!f.lensClean) {
        if (has(S, 'lensCloth')) {
          f.lensClean = true;
          advance(S, 'lensClean');
          say(S, 'Round and round with the lens cloth, and the great Fresnel lens clears — prism upon prism, suddenly hungry for light. Whatever burns in there will be seen for miles.');
          return { sound: 'polish' };
        }
        say(S, 'The great lens is filmed with salt and soot, blind as a cataract. Light it like this and the beam would die in its own glass. You need something soft to clean it.');
        return { sound: null };
      }
      return flavor(S, 'lens', 'The lens gleams, a cathedral of glass. It only wants a flame at its heart.');
    }

    case 'reservoir': {
      if (has(S, 'oilCanFull') && !f.oilIn) {
        remove(S, 'oilCanFull');
        f.oilIn = true;
        checkAssemble(S);
        say(S, has(S, 'wick') && !f.wickIn
          ? 'The oil pours thick and golden into the reservoir. Now fit the fresh wick, and the lamp can drink.'
          : 'The oil pours thick and golden into the reservoir, up to the keeper\'s scratch-mark. The lamp can drink again.');
        return { sound: 'pour' };
      }
      if (has(S, 'wick') && !f.wickIn) {
        remove(S, 'wick');
        f.wickIn = true;
        checkAssemble(S);
        say(S, f.oilIn
          ? 'You thread the fresh wick and trim it square, the way the logbook insists. The lamp is ready to burn.'
          : 'You thread the fresh wick and trim it square. A dry wick burns once and dies — it wants oil from the reservoir first.');
        return { sound: 'pickup' };
      }
      if (f.oilIn && f.wickIn) {
        return flavor(S, 'reservoir', 'Oil at the mark, wick trimmed and waiting. The reservoir is ready; the rest is machinery and flame.');
      }
      say(S, !f.oilIn && !f.wickIn
        ? 'The reservoir is dry and its wick is a charred stub. It needs oil — a full can from the cellar drum — and a fresh wick.'
        : !f.oilIn
          ? 'The wick is fresh, but the reservoir is dry. Bring a full oil can up from the cellar drum.'
          : 'The reservoir brims with oil, but the wick is a charred stub. Find a fresh one — the cellar shelves, perhaps.');
      return { sound: null };
    }

    case 'mechanism': {
      if (f.lampLit) {
        S.crankTurns += 1;
        say(S, 'The mechanism turns, stately and sure, sweeping the beam across the storm. The light is doing its ancient work.');
        return { sound: 'clunk' };
      }
      const installed = [];
      if (has(S, 'gear') && !f.gearIn) {
        remove(S, 'gear');
        f.gearIn = true;
        installed.push('the brass gear meshes home');
      }
      if (has(S, 'crank') && !f.crankIn) {
        remove(S, 'crank');
        f.crankIn = true;
        installed.push('the crank seats on its spindle');
      }
      if (installed.length) {
        checkAssemble(S);
        const missing = missingLampParts(S);
        say(S, missing.length
          ? `With a clunk and a sigh, ${installed.join(' and ')}. Still wanting: ${missing.join(', ')}.`
          : `With a clunk and a sigh, ${installed.join(' and ')}. Everything is in place. One match, and the tower remembers its purpose.`);
        return { sound: 'clunk' };
      }
      const missing = missingLampParts(S);
      if (missing.length === 0) {
        if (!has(S, 'matches')) {
          say(S, 'Gear, crank, oil, wick, clean lens — all ready, and not a flame to start it. You need matches; the stove in the quarters keeps them.');
          return { sound: null };
        }
        f.lampLit = true;
        advance(S, 'lampAssemble');
        advance(S, 'lightLamp');
        say(S, 'You strike the match, touch it to the wick — and the lamp BLOOMS. The lens seizes the flame and throws it out over the storm in a great white sword. The light is lit. Now: the bell, nine times.');
        return { sound: 'lamp' };
      }
      say(S, `The turning mechanism stands incomplete. Still wanting: ${missing.join(', ')}. The logbook\'s order was sun, moon, wave, star — patience, keeper.`);
      return { sound: null };
    }

    case 'toolbox': {
      if (!f.toolboxOpen) {
        S.overlay = {
          type: 'symbols',
          seq: ['sun', 'moon', 'wave', 'star'],
          entry: [],
        };
        say(S, 'The toolbox lid is sealed with four symbol buttons: sun, moon, wave, star. The keeper\'s logbook knew the order of these things.');
        return { sound: 'keypad' };
      }
      if (!f.crankTaken) {
        f.crankTaken = true;
        give(S, 'crank');
        advance(S, 'toolboxSymbols');
        say(S, 'Inside, oiled and wrapped: the winding crank for the lamp mechanism. Taken: Crank.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'toolbox', 'Spanners, a file, a tin of grease. The crank was the treasure here.');
    }

    case 'bell': {
      if (!f.lampLit) {
        say(S, 'You haul the rope and the fog bell booms out over the water — but without the light, a voice in the dark only tells the ship where the rocks sing. Light the lamp first, then ring her home.');
        return { sound: 'bell' };
      }
      if (S.ended) {
        return flavor(S, 'bell', 'The bell swings gently, its work done, humming the last of its note into the wind.');
      }
      S.bellRung += 1;
      if (S.bellRung >= 9) {
        S.bellRung = 9;
        S.ended = true;
        S.overlay = { type: 'ending' };
        advance(S, 'bellNine');
        say(S, f.morseSent
          ? 'NINE. The ninth stroke rolls out over the reef — and the wireless crackles: "Light, we have her, she is turning." Below, her horn answers, swinging away from the rocks. Light, voice and bell. She is coming home.'
          : 'NINE. The ninth stroke rolls out over the reef — and far below, answering, a ship\'s horn sounds, turning away from the rocks. She has seen the light. She has heard the bell. She is coming home.');
        return { sound: 'bell' };
      }
      say(S, `The bell booms — ${S.bellRung} of nine. Out in the murk, something vast is listening. Keep ringing.`);
      return { sound: 'bell' };
    }

    case 'gallery': {
      if (collectPage(S, 3, 'Wedged behind the gallery rail stanchion, salt-spotted but legible:')) {
        return { sound: 'page' };
      }
      return flavor(S, 'gallery', f.lampLit
        ? 'From the gallery the beam sweeps past you, out and out over a sea made of hammered iron. Somewhere in it, a ship is turning toward safety.'
        : 'The gallery rail is slick with rain and the drop beyond it is all storm. No view tonight but the inside of a cloud.');
    }

    case 'shutter': {
      if (f.lampLit) {
        f.shutterOpen = !f.shutterOpen;
        say(S, f.shutterOpen
          ? 'You throw the shutter open and the beam spills free, raking the waves.'
          : 'You ease the shutter half-closed; the beam narrows to a bright, deliberate blade.');
        return { sound: 'creak' };
      }
      return flavor(S, 'shutter', 'The storm shutter rattles in its frame, guarding a dark lamp from a darker sky.');
    }

    case 'signalHatch': {
      if (!f.signalOpen) {
        if (has(S, 'tinKey')) {
          f.signalOpen = true;
          advance(S, 'signalRoom');
          say(S, 'The tin key turns in the little lock and the SIGNAL hatch swings inward on warm, valve-smelling air. The keeper\'s wireless room. In you go.');
          S.room = 'signal';
          return { sound: 'unlock' };
        }
        say(S, 'A riveted iron hatch stencilled SIGNAL, padlocked with a small tin lock. Behind it, the keeper\'s wireless room. You need a small tin key — and something tinny glints in the cellar drain.');
        return { sound: 'locked' };
      }
      S.room = 'signal';
      say(S, 'Through the hatch into the signal room, where the wireless set waits in the warm dark.');
      return { sound: 'creak' };
    }

    // ----------------------------------------------------------- signal room
    case 'hatchBack': {
      S.room = 'lamp';
      say(S, 'Back through the hatch to the lamp room and its great turning eye.');
      return { sound: 'creak' };
    }

    case 'radio': {
      if (!f.batteryIn) {
        if (has(S, 'battery')) {
          remove(S, 'battery');
          f.batteryIn = true;
          advance(S, 'radioPower');
          say(S, 'The accumulator seats with a heavy clunk. Valves warm from grey to amber, the dial lamp wakes, and static breathes out of the speaker like the sea itself. Now: find the coast station.');
          return { sound: 'power' };
        }
        say(S, 'A valve wireless set, brass and bakelite — dead. Its accumulator battery is missing. The cellar workbench drawer kept heavy, charged things.');
        return { sound: 'locked' };
      }
      if (f.morseSent) {
        return flavor(S, 'radio', 'The set murmurs with the coast station\'s traffic: a ship warned, a lifeboat launching, a keeper to find. Your SOS is still echoing in their log.');
      }
      if (!f.radioTuned) {
        S.overlay = { type: 'tune', freq: 118.0, target: 121.5 };
        addClue(S, 'radioFreq');
        say(S, 'Static, and under it, voices. The pinned note said the coast station listens on 121.5. Turn the dial until the static thins and the signal stands up.');
        return { sound: 'dial' };
      }
      say(S, 'The coast station\'s carrier hums steady on 121.5, waiting. The Morse key is wired and ready — send the word every keeper knows.');
      return { sound: null };
    }

    case 'morseKey': {
      addClue(S, 'morseCard');
      if (!f.batteryIn) {
        say(S, 'The Morse key clicks under your finger, polished by thirty years of thumbs — but the set has no power, and a key without a voice is just a toy. Battery first.');
        return { sound: 'click' };
      }
      if (!f.radioTuned) {
        say(S, 'You could tap all night into static. Tune the wireless to the coast station first — 121.5, says the pinned note.');
        return { sound: 'click' };
      }
      if (f.morseSent) {
        return flavor(S, 'morseKey', 'The key rests, its work done. Somewhere ashore, your SOS is written in a logbook in a calm hand.');
      }
      S.overlay = { type: 'morse', entry: '' };
      say(S, 'The card wired to the key: SOS — three short, three long, three short. Your hand is steady enough. Send it.');
      return { sound: 'click' };
    }

    case 'safe': {
      if (!f.safeOpen) {
        S.overlay = {
          type: 'dial', kind: 'safe', code: [7, 1, 9], dials: [0, 0, 0],
          title: "KEEPER'S SAFE", subtitle: 'three dial wheels · what did the shore remember?',
        };
        say(S, f.morseSent
          ? 'Three dial wheels. The coast station kept the keeper\'s numbers for the record: seven, one, nine.'
          : 'The keeper\'s safe, three dial wheels and a handle like a ship\'s wheel in miniature. The combination lives somewhere — perhaps with whoever he trusted ashore.');
        return { sound: 'dial' };
      }
      if (!f.medalTaken) {
        f.medalTaken = true;
        give(S, 'medal');
        advance(S, 'safeOpen');
        say(S, 'Inside, on a folded cloth: a bronze lifesaving medal, 1911, for four men pulled off this reef in an open boat. He never wore it. You will give it back to him yourself. Taken: Keeper\'s Medal.');
        return { sound: 'pickup' };
      }
      return flavor(S, 'safe', 'The safe stands open and empty but for the folded cloth. Its treasure is in your pocket now.');
    }

    case 'chartTable': {
      addClue(S, 'radioFreq');
      if (collectPage(S, 6, 'Under the brass rule, beneath the reef chart:')) {
        return { sound: 'page' };
      }
      return flavor(S, 'chartTable', 'Sea charts weighted with a brass rule, the reef inked red. The pinned note, in the keeper\'s hand: "COAST STATION LISTENS ON 121.5 — CALL BEFORE YOU RING, IF THE SET HAS POWER."');
    }

    case 'cabinet': {
      if (!f.cabinetSearched) {
        f.cabinetSearched = true;
        if (collectPage(S, 5, 'The supply cabinet: signal cartridges, spare valves — and taped inside the door:')) {
          return { sound: 'page' };
        }
        say(S, 'Signal cartridges, spare valves, tins of everything a keeper might need at 3 a.m. in a gale.');
        return { sound: 'creak' };
      }
      return flavor(S, 'cabinet', 'Signal cartridges, spare valves, a tin of tea gone to dust. The cabinet has given what it had.');
    }

    case 'porthole': {
      return flavor(S, 'porthole', f.lampLit
        ? 'Through the porthole the beam rakes past, and in its sweep the sea stands up in white ridges — and far off, a ship\'s lights, holding their course for home.'
        : 'Through the porthole, the sea stands up in white ridges and falls back, over and over, like something breathing in its sleep. No ship\'s lights. Not yet.');
    }

    case 'signalFlags': {
      return flavor(S, 'signalFlags', 'Signal flags strung to dry, bright even in lamplight. By day they could spell a sentence to a passing ship. Tonight, the wireless and the bell do the talking.');
    }

    default: {
      return flavor(S, hotspotId, 'Nothing here but salt, shadow, and the storm pressing its face to the glass.');
    }
  }
}

// ---------------------------------------------------------------------------
// Using inventory items
// ---------------------------------------------------------------------------

export function useItem(S, itemId, hotspotId) {
  const f = S.flags;

  // The logbook can be read anywhere.
  if (itemId === 'logbook' && !hotspotId) {
    S.overlay = { type: 'logbook' };
    addClue(S, 'logSymbols');
    addClue(S, 'logBell');
    say(S, 'You open the keeper\'s logbook. The last entries are terse, then urgent, then — symbols.');
    return { sound: 'page' };
  }

  // Lighting the lantern: matches on the lantern, or the lantern itself
  // once you carry matches.
  if (
    (itemId === 'matches' && hotspotId === 'lantern') ||
    (itemId === 'lantern' && (!hotspotId || hotspotId === 'lantern')) ||
    (itemId === 'matches' && !hotspotId && has(S, 'lantern') && !f.lanternLit)
  ) {
    return lightLantern(S);
  }

  // The flare: a last, red argument with the dark.
  if (itemId === 'flare' && !hotspotId) {
    if (f.lampLit && S.room === 'lamp') {
      f.flareFired = true;
      say(S, 'You fire the flare from the gallery and it arcs out, hissing red over the waves — an exclamation mark under the lamp\'s steady sentence. Below, the ship\'s horn answers, grateful.');
      return { sound: 'flare' };
    }
    say(S, 'Best save the flare. Fired now, it would only tell the storm where you are — and the storm already knows.');
    return { sound: null };
  }

  // Everything else: select the item and let the hotspot logic judge it.
  if (hotspotId) {
    S.selected = itemId;
    const result = interact(S, hotspotId);
    if (S.selected === itemId && !has(S, itemId)) S.selected = null;
    return result;
  }

  S.selected = itemId;
  say(S, `${itemName(itemId)} — now choose where to use it.`);
  return { sound: null };
}

// ---------------------------------------------------------------------------
// Overlay resolution (called by the UI when a puzzle overlay is solved)
// ---------------------------------------------------------------------------

export function solveOverlay(S, kind) {
  const f = S.flags;
  S.overlay = null;

  switch (kind) {
    case 'dial': {
      f.wardrobeOpen = true;
      say(S, '7-4-2. The dials settle, something inside the wardrobe relents, and the door swings open on the keeper\'s hanging coat.');
      return { sound: 'unlock' };
    }
    case 'keypad': {
      f.lampDoorOpen = true;
      advance(S, 'keypadDoor');
      S.room = 'lamp';
      S.moves += 1;
      say(S, '1-9-3-7. The keypad chirps its approval and the lamp-room door unseals. You climb into the glass crown of the tower.');
      return { sound: 'unlock' };
    }
    case 'symbols': {
      f.toolboxOpen = true;
      say(S, 'Sun, moon, wave, star. The toolbox lid springs open with a tinny cheer.');
      return { sound: 'unlock' };
    }
    case 'safe': {
      f.safeOpen = true;
      say(S, '7-1-9. The dials settle, the handle turns like a small ship\'s wheel, and the safe door swings open on a folded cloth — and something bronze glinting on it.');
      return { sound: 'unlock' };
    }
    case 'tune': {
      f.radioTuned = true;
      say(S, '121.5 — the static thins, the tuning eye opens green, and a calm carrier hum fills the little room. The coast station is listening. Now the Morse key: SOS.');
      return { sound: 'power' };
    }
    case 'morse': {
      f.morseSent = true;
      addClue(S, 'coastReply');
      advance(S, 'morseSOS');
      say(S, '··· −−− ··· — and through the static, a calm voice: "Light, we hear you. Ship warned, lifeboat standing by. Keeper\'s safe combination, for the record: seven, one, nine. Ring your nine, keeper. We are listening."');
      return { sound: 'bell' };
    }
    default: {
      return { sound: null };
    }
  }
}
