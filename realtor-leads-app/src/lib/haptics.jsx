import React, { useEffect, useRef } from 'react';

const HAPTIC_LABEL_ID = 'alias-ios-haptic-label';

export function triggerHaptic() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const ok = navigator.vibrate([40]);
      if (ok) return;
    }
  } catch {
    // ignore
  }

  try {
    const label = document.getElementById(HAPTIC_LABEL_ID);
    label?.click();
  } catch {
    // ignore
  }
}

export function IosHapticBridge() {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.setAttribute('switch', '');
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        width: '1px',
        height: '1px',
        opacity: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        top: '-100px',
        left: '-100px',
      }}
    >
      <input ref={inputRef} id="alias-ios-haptic-input" type="checkbox" tabIndex={-1} />
      <label id={HAPTIC_LABEL_ID} htmlFor="alias-ios-haptic-input" />
    </div>
  );
}
