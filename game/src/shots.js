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
    'cellarKey', 'lensCloth', 'oilCanFull', 'gear', 'wick']) give(S, id);
  Object.assign(S.flags, {
    rugSeen: true, rugDone: true, drawerOpen: true, fuseTaken: true,
    wardrobeOpen: true, coatSearched: true, grateOpen: true,
    lanternLit: true, cellarLit: true, crateOpen: true, valveOn: true,
    lampDoorOpen: true,
  });
  for (const id of ['scuffedRug', 'clock742', 'plaque1937', 'logSymbols', 'logBell']) addClue(S, id);
  S.objective = 10; // toolbox symbols
  S.selected = 'logbook';
  return S;
}

export function stageShot(name) {
  const S = midGame();
  if (name === 'cover') {
    // Lamp room: the great lens, mechanism, symbol toolbox, fog bell,
    // storm gallery and a full inventory — the whole game in one frame.
    S.room = 'lamp';
    S.flags.lensClean = true;
    S.flags.gearIn = true;
    S.message = 'The lens is clean and the gear is seated. The toolbox still holds the crank.';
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
  if (name === 'cellar') {
    S.room = 'cellar';
    S.objective = 8;
    S.message = 'Fuse in, bulb lit, valve wheel turning: lamp oil, at last.';
    S.messageAt = Date.now();
    return S;
  }
  return null;
}
