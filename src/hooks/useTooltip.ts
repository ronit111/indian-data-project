import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * The value shown for whatever the reader points at. A mouse shows it while it is over a mark. A tap
 * has no "over", so a tapped value stays until the next tap or a scroll.
 */
export function useTooltip<T = unknown>() {
  const [data, setData] = useState<T | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const scrollingRef = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tapped = useRef(false);

  const show = useCallback((item: T, e: React.MouseEvent) => {
    if (scrollingRef.current) return;
    tapped.current = (e.nativeEvent as PointerEvent).pointerType === 'touch';
    setData(item);
    setPosition({ x: e.clientX, y: e.clientY });
  }, []);

  const move = useCallback((e: React.MouseEvent) => {
    if (scrollingRef.current) return;
    setPosition({ x: e.clientX, y: e.clientY });
  }, []);

  /** The pointer left the mark. After a tap that only means the finger lifted, so the value stays. */
  const hide = useCallback(() => {
    if (!tapped.current) setData(null);
  }, []);

  const clear = useCallback(() => setData(null), []);

  // Auto-hide on scroll and prevent re-show while scrolling.
  // SVG hover rects fire onMouseEnter as they pass under the cursor
  // during scroll, so we debounce to avoid tooltip flicker.
  useEffect(() => {
    const dismiss = () => {
      setData(null);
      scrollingRef.current = true;
      clearTimeout(scrollTimer.current);
      scrollTimer.current = setTimeout(() => {
        scrollingRef.current = false;
      }, 150);
    };
    // A touch fires pointerover first, and the window hears it before the tapped mark does. On pointerdown
    // this ran after the mark had shown its value, and wiped it.
    const tapElsewhere = (e: PointerEvent) => {
      if (tapped.current && e.pointerType === 'touch') setData(null);
    };
    window.addEventListener('scroll', dismiss, { passive: true, capture: true });
    window.addEventListener('pointerover', tapElsewhere, { capture: true });
    return () => {
      window.removeEventListener('pointerover', tapElsewhere, { capture: true });
      window.removeEventListener('scroll', dismiss, { capture: true });
      clearTimeout(scrollTimer.current);
    };
  }, []);

  return {
    data,
    position,
    visible: data !== null,
    show,
    move,
    hide,
    clear,
  };
}
