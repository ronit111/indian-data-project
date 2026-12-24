import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useScrollingDown } from '../../hooks/useScrollingDown.ts';

/**
 * Subtle back-to-top button that appears when scrolling back up, so it never sits on a chart being read.
 * Positioned bottom-left on desktop, above the mobile nav on mobile.
 * On-brand: dark surface, muted icon, no chrome.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reading = useScrollingDown();

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(window.scrollY > 400);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && !reading && (
        <div className="hidden md:block fixed right-6 bottom-6 z-40">
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          onClick={scrollToTop}
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors duration-150"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid color-mix(in srgb, var(--ink) 12%, transparent)',
            color: 'var(--text-muted)',
          }}
          aria-label="Back to top"
          title="Back to top"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </motion.button>
        </div>
      )}
    </AnimatePresence>
  );
}
