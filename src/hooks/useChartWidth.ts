import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Width of a chart's container, in real pixels.
 *
 * Charts set their viewBox to this, so one SVG unit is one screen pixel and 13px text
 * stays 13px on a phone. Measured before first paint, so the chart never jumps in size.
 */
export function useChartWidth<T extends HTMLElement = HTMLDivElement>(initial = 720) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = (w: number) => { if (w > 0) setWidth(Math.round(w)); };
    read(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => read(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}
