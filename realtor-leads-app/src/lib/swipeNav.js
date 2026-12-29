function isInsideHorizontalScrollable(el) {
  let node = el;
  while (node && node !== document.body) {
    const tag = node.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') {
      return true;
    }
    const style = window.getComputedStyle(node);
    const ox = style.overflowX;
    if ((ox === 'auto' || ox === 'scroll') && node.scrollWidth > node.clientWidth + 6) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function createSwipeHandlers({ onPrev, onNext, isBlocked }) {
  let startX = null;
  let startY = null;
  let startTime = 0;

  return {
    onTouchStart(e) {
      if (isBlocked?.() || e.touches.length !== 1) {
        startX = null;
        return;
      }
      if (isInsideHorizontalScrollable(e.target)) {
        startX = null;
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = Date.now();
    },
    onTouchEnd(e) {
      if (startX === null || !e.changedTouches?.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const dt = Date.now() - startTime;
      startX = null;
      startY = null;

      if (dt > 700) return;
      if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
        if (dx < 0) onNext?.();
        else onPrev?.();
      }
    },
  };
}
