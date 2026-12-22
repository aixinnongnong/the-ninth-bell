// Screenshot staging for The Ninth Bell. Each ?shot=<name> pose is a real,
// reachable game state built by setting the same flags and inventory the
// puzzle chain produces, so the cover shows exactly what a player sees
// mid-escape: a room in one frame, its locks, a clue in plain sight, the
// keypad, and the inventory of found things. No art is faked here; the
// scenes draw themselves from this state.
import { createState, give, addClue } from './state.js';

function midGame() {
  const S = createState();
  S.startedAt = Date.now() - 11 * 60 * 1000 - 24000;
  S.elapsed = 684;
  S.moves = 47;
  S.hintsUsed = 1;
  for (const id of ['brassKey', 'screwdriver', 'logbook', 'matches', 'lantern',
    'cellarKey', 'lensCloth', 'rope', 'flare', 'magnet', 'tinKey', 'battery']) give(S, id);
  Object.assign(S.flags, {
    rugSeen: true, rugDone: true, drawerOpen: true, fuseTaken: true,
    wardrobeOpen: true, coatSearched: true, grateOpen: true,
    lanternLit: true, cellarLit: true, crateOpen: true, valveOn: true,
    lampDoorOpen: true, workbenchSearched: true, drainFished: true,
    page1: true, page2: true, page4: true,
  });
  for (const id of ['scuffedRug', 'clock742', 'plaque1937', 'logSymbols', 'logBell']) addClue(S, id);
  S.objective = 15; // open the signal room
  S.selected = 'tinKey';
  return S;
}

export function stageShot(name) {
  const S = midGame();
  if (name === 'cover') {
    // Lamp room at the climax: the great lens lit and turning, fog bell
    // mid-count, signal hatch open, toolbox below, full inventory — the
    // whole game in one frame.
    S.room = 'lamp';
    Object.assign(S.flags, {
      lensClean: true, gearIn: true, crankIn: true, oilIn: true,
      wickIn: true, lampLit: true, toolboxOpen: true, crankTaken: true,
      signalOpen: true, batteryIn: true, radioTuned: true,
    });
    S.bellRung = 4;
    S.objective = 19; // ring the bell nine times
    S.selected = null;
    S.message = 'The lamp is lit and the coast station has heard your SOS. Now: the bell, nine times.';
    S.messageAt = Date.now();
    return S;
  }
  if (name === 'signal') {
    // The signal room: wireless set powered and tuned, Morse key, the
    // keeper's safe with its three dials, the 121.5 note in plain sight.
    S.room = 'signal';
    Object.assign(S.flags, {
      signalOpen: true, batteryIn: true, radioTuned: true,
    });
    S.objective = 17; // send SOS
    S.selected = null;
    S.message = 'Valves warm, dial locked on 121.5. The Morse key waits: SOS.';
    S.messageAt = Date.now();
    return S;
  }
  if (name === 'quarters') {
    S.room = 'quarters';
    S.objective = 9;
    S.message = 'Wardrobe open, grate open, plaque read: EST. 1937. The lamp-room door wants four digits.';
    S.messageAt = Date.now();
    return S;
  }
  if (name === 'keypad') {
    S.room = 'quarters';
    S.flags.lampDoorOpen = false;
    S.objective = 9;
    S.overlay = { type: 'keypad', code: '1937', entry: '193' };
    S.message = 'Four brass digits. The plaque by the stair has been saying them all along.';
    S.messageAt = Date.now();
    return S;
  }
  return null;
}
