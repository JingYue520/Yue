// Unified room-interaction registry & orchestrator for Whale House.
// Standardizes walk -> turn -> cinematic camera -> prop animation -> character gesture -> UI -> smooth exit.
window.HouseInteractionManager = (() => {
  const handlers = new Map(); // `${roomId}:${key}` -> handler

  function register(roomId, key, handler) {
    handlers.set(`${roomId}:${key}`, handler);
  }

  function get(roomId, key) {
    return handlers.get(`${roomId}:${key}`) || null;
  }

  function has(roomId, key) {
    return handlers.has(`${roomId}:${key}`);
  }

  return { register, get, has };
})();
