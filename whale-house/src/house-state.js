// Unified persistent state store for Whale House (offline file:// & http:// safe).
// Centralizes lighting mode, whole-house weather, collectibles, achievements, and interaction progress.
window.HouseState = (() => {
  const STORAGE_KEY = 'whale_house_state_v1';
  const listeners = new Map();

  const defaults = {
    language: 'zh',
    outfit: 'default',
    visitorNickname: '',
    guideLabels: true,
    guideIntroSeen: false,
    indoorLight: 'on',          // 'on' | 'ambient' | 'off'
    mahjongLight: 'on',
    gamesLight: 'on',
    bedroomLight: 'on',
    bathLight: 'on',
    hallBathLight: 'on',
    bathCandle: true,
    studyLight: 'on',
    studioLight: 'on',
    resumeLight: 'on',
    memoryLight: 'on',
    aquariumLight: 'on',
    vinylTrack: '',
    driftWishes: [],
    studyLamp: true,
    articleReading: {},
    bookReading: {},
    bookShelf: [],
    bookClips: [],
    bookDisplay: 'cover',
    bookStyle: '',
    bookLeading: '1.95',
    bookNotes: {},
    articleNotes: {},
    bookFont: 17,
    bookTheme: 'paper',
    blogDockCollapsed: false,
    bedroomCurtain: false,
    gamesMood: 'ice',
    gamesMemoryBest: null,
    weather: 'auto',            // 'auto' | 'day' | 'sunset' | 'starry' | 'rain'
    plantWaters: 0,
    stickers: [],               // collected whale sticker ids (0..5)
    achievements: {},           // e.g. { kitchenChef: true, mahjongWin: true }
    visitedRooms: ['living'],
    mahjongCoins: {},
    mealHistory: [],            // recent draws from kitchen breakfast bar
    openedItems: {},
  };

  const messageCapacity = 200;

  function appendFifoMessage(list, newItem, maxCount = messageCapacity) {
    const ordered = Array.isArray(list) ? list.filter(item => item && typeof item.text === 'string') : [];
    if (newItem) ordered.push(newItem);
    const pinned = ordered.filter(item => item.pinned === true);
    const visitors = ordered.filter(item => item.pinned !== true);
    return pinned.concat(visitors.slice(Math.max(0, visitors.length - maxCount)));
  }

  function migrateMessages(saved, merged) {
    if (!saved.messageQueues) {
      let guestbook = [];
      try { guestbook = JSON.parse(localStorage.getItem('whale_house_guestbook_v1') || '[]'); } catch {}
      merged.guestbook = appendFifoMessage(Array.isArray(guestbook) ? guestbook.reverse() : []);
      merged.driftWishes = appendFifoMessage(Array.isArray(saved.driftWishes) ? [...saved.driftWishes].reverse() : []);
    }
    merged.messageQueues = true;
    merged.guestbook = appendFifoMessage(merged.guestbook);
    merged.driftWishes = appendFifoMessage(merged.driftWishes);
    const previousBook='cs-books/01-ddia', currentBook='distributed-systems/01-ddia';
    for(const key of ['bookNotes','bookReading']){
      const entries=merged[key]||{};
      if(entries[previousBook]!==undefined&&entries[currentBook]===undefined){
        merged[key]={...entries,[currentBook]:entries[previousBook]};
        delete merged[key][previousBook];
      }
    }
    merged.bookNotes = Object.fromEntries(Object.entries(merged.bookNotes || {}).map(([id,value]) =>
      [id,appendFifoMessage(typeof value === 'string' ? [{text:value}] : value)]));
  }

  function load() {
    let saved = {}, legacyWaters = 0;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) || {};
      legacyWaters = Number(localStorage.getItem('whale_plant_waters') || 0);
    } catch (_) {}
    // Migrate legacy plant water counter smoothly
    const merged = {
      ...defaults,
      ...saved,
      outfit: ['school','denim','winter'].includes(saved.outfit) ? saved.outfit : 'default',
      plantWaters: Math.max(Number(saved.plantWaters || 0), legacyWaters),
      stickers: Array.isArray(saved.stickers) ? saved.stickers : [],
      visitedRooms: Array.isArray(saved.visitedRooms) ? saved.visitedRooms : ['living'],
      mealHistory: Array.isArray(saved.mealHistory) ? saved.mealHistory : [],
      achievements: saved.achievements && typeof saved.achievements === 'object' ? saved.achievements : {},
      openedItems: saved.openedItems && typeof saved.openedItems === 'object' ? saved.openedItems : {},
    };
    migrateMessages(saved, merged);
    return merged;
  }

  let state = load();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem('whale_plant_waters', String(state.plantWaters));
    } catch (_) {}
  }

  function emit(key, val) {
    const subs = listeners.get(key);
    if (subs) subs.forEach(fn => { try { fn(val, state); } catch (_) {} });
    const all = listeners.get('*');
    if (all) all.forEach(fn => { try { fn(key, val, state); } catch (_) {} });
  }

  function get(key) {
    return key ? state[key] : { ...state };
  }

  function set(key, val) {
    if (state[key] === val) return val;
    state[key] = val;
    persist();
    emit(key, val);
    return val;
  }

  // Commit private messages only when the browser can persist them.
  function saveMessages(key, value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({...state,[key]:value}));
    } catch { return false; }
    state[key]=value;
    emit(key,value);
    return true;
  }

  function markRoomVisited(roomId) {
    if (!roomId || state.visitedRooms.includes(roomId)) return;
    state.visitedRooms = [...state.visitedRooms, roomId];
    persist();
    emit('visitedRooms', state.visitedRooms);
  }

  function incrementPlantWaters() {
    state.plantWaters = (Number(state.plantWaters) || 0) + 1;
    persist();
    emit('plantWaters', state.plantWaters);
    return state.plantWaters;
  }

  function recordMealDraw(dishName) {
    const list = [dishName, ...state.mealHistory.filter(x => x !== dishName)].slice(0, 6);
    state.mealHistory = list;
    persist();
    emit('mealHistory', list);
    return list;
  }

  function collectSticker(id) {
    if (!id || state.stickers.includes(id)) return false;
    state.stickers = [...state.stickers, id];
    persist();
    emit('stickers', state.stickers);
    return true;
  }

  function unlockAchievement(id, meta = true) {
    if (!id || state.achievements[id]) return false;
    state.achievements = { ...state.achievements, [id]: meta };
    persist();
    emit('achievements', state.achievements);
    return true;
  }

  function on(key, fn) {
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key).add(fn);
    return () => listeners.get(key)?.delete(fn);
  }

  return {
    get, set, on, saveMessages, appendFifoMessage, messageCapacity,
    markRoomVisited,
    incrementPlantWaters,
    recordMealDraw,
    collectSticker,
    unlockAchievement,
  };
})();
