// Cinematic interaction camera director for Whale House.
// Smoothly frames close-up interaction shots (approach -> close-up -> gentle restore)
// while always allowing user cancel via drag, movement, or ESC to avoid motion discomfort.
window.HouseCameraDirector = (() => {
  const T = THREE;

  function create() {
    let activeShot = null;
    let savedView = null;
    let returning = null;

    function wrapAngle(a) {
      return Math.atan2(Math.sin(a), Math.cos(a));
    }

    function focus(shot, currentView) {
      if (!savedView && currentView) {
        savedView = { yaw: currentView.yaw, pitch: currentView.pitch, boom: currentView.boom };
      }
      returning = null;
      activeShot = {
        yaw: shot.yaw,
        pitch: shot.pitch ?? 0.22,
        boom: shot.boom ?? 2.35,
        pivotOffset: shot.pivotOffset ? new T.Vector3(...shot.pivotOffset) : new T.Vector3(0, 0, 0),
        speed: shot.speed ?? 4.2,
      };
    }

    function restore() {
      if (!savedView) { activeShot = null; return; }
      returning = { ...savedView, speed: 4.5 };
      activeShot = null;
      savedView = null;
    }

    function cancel() {
      activeShot = null;
      returning = null;
      savedView = null;
    }

    function step(dt, viewState) {
      if (!activeShot && !returning) return null;
      const target = activeShot || returning;
      const k = 1 - Math.exp(-Math.max(dt, 0.016) * (target.speed || 4.2));
      viewState.yaw += wrapAngle(target.yaw - viewState.yaw) * k;
      viewState.pitch += (target.pitch - viewState.pitch) * k;
      if (returning) {
        if (Math.abs(wrapAngle(target.yaw - viewState.yaw)) < 0.012 && Math.abs(target.pitch - viewState.pitch) < 0.012) {
          returning = null;
        }
        return { boom: target.boom, pivotOffset: null, returning: true };
      }
      return { boom: target.boom, pivotOffset: activeShot.pivotOffset, returning: false };
    }

    return {
      focus,
      restore,
      cancel,
      step,
      get isActive() { return Boolean(activeShot); },
    };
  }

  return { create };
})();
