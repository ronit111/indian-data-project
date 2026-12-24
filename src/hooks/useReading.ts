import { useRef, useState } from 'react';

/**
 * One reading of a chart over time, picked by mouse, tap or arrow keys. A mouse reading ends when the
 * pointer leaves. A tapped or keyed one stays until the reader picks another.
 */
export function useReading(xs: number[], describe: (i: number) => string) {
  const [index, setIndex] = useState<number | null>(null);
  const held = useRef(false);
  const last = xs.length - 1;
  const active = index !== null && index <= last ? index : null;

  const pick = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    // Embeds can scale the chart down, so measure in the chart's own pixels
    const px = ((e.clientX - box.left) * e.currentTarget.offsetWidth) / (box.width || 1);
    let best = 0;
    xs.forEach((v, i) => { if (Math.abs(v - px) < Math.abs(xs[best] - px)) best = i; });
    held.current = e.pointerType === 'touch';
    setIndex(best);
  };

  const move = (e: React.KeyboardEvent) => {
    const from = active ?? last;
    const to = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: last }[e.key];
    if (e.key === 'Escape') setIndex(null);
    if (to === undefined) return;
    e.preventDefault();
    held.current = true;
    setIndex(Math.min(last, Math.max(0, to)));
  };

  return {
    active,
    /** Spread on an element laid exactly over the plot */
    slider: {
      role: 'slider',
      tabIndex: 0,
      'aria-valuemin': 0,
      'aria-valuemax': Math.max(0, last),
      'aria-valuenow': active ?? Math.max(0, last),
      'aria-valuetext': last >= 0 ? describe(active ?? last) : undefined,
      onPointerMove: pick,
      onPointerDown: pick,
      onPointerLeave: () => { if (!held.current) setIndex(null); },
      onKeyDown: move,
      onBlur: () => setIndex(null),
    },
  };
}
