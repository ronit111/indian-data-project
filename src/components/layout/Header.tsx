import { Link, useLocation } from 'react-router-dom';
import { type MouseEvent } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { sectionForPath } from '../../lib/stories.ts';
import { useUIStore } from '../../store/uiStore.ts';

export function Header() {
  const location = useLocation();
  const toggleSearch = useUIStore((s) => s.toggleSearch);
  const { scrollY } = useScroll();

  // If already on the target page, scroll to top instead of navigating
  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (location.pathname === to) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const bgOpacity = useTransform(scrollY, [0, 100], [0, 1]);
  const borderOpacity = useTransform(scrollY, [0, 100], [0, 0.2]);

  const section = sectionForPath(location.pathname);
  const isHub = location.pathname === '/';
  const headerTitle = section?.title ?? 'Indian Data Project';
  const headerLink = section?.home ?? '/';
  const navLinks = section?.nav ?? [];

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50"
    >
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundColor: 'var(--ground)',
          opacity: bgOpacity,
        }}
      />
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          backgroundColor: 'var(--ink)',
          opacity: borderOpacity,
        }}
      />

      <div className="relative max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {section && (
            <Link
              to="/#stories"
              className="flex items-center no-underline p-1.5 -ml-1.5 rounded-md transition-colors hover:bg-[var(--bg-raised)]"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Back to hub"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3L5 8l5 5" />
              </svg>
            </Link>
          )}
          <Link
            to={headerLink}
            onClick={(e) => handleNavClick(e, headerLink)}
            className="flex items-center gap-2 no-underline"
          >
            <span className="site-name">
              {headerTitle}
            </span>
          </Link>
        </div>

        {/* Mobile search icon — visible only on small screens */}
        <button
          onClick={toggleSearch}
          className="md:hidden p-2 rounded-lg cursor-pointer transition-colors hover:bg-[var(--bg-raised)]"
          style={{
            color: 'var(--text-secondary)',
            background: 'transparent',
            border: 'none',
          }}
          aria-label="Search"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>

        <nav className="hidden md:flex items-center lg:gap-2">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={(e) => handleNavClick(e, link.to)}
                className="relative px-3 lg:px-4 py-2 text-sm font-medium whitespace-nowrap no-underline rounded-lg transition-colors duration-150 hover:bg-[var(--bg-raised)]"
                style={{
                  color: isActive
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)',
                }}
              >
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--mark)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          {navLinks.length > 0 && (
            <div className="w-px h-5 mx-2" style={{ background: 'color-mix(in srgb, var(--ink) 16%, transparent)' }} />
          )}

          {isHub ? (
            <button
              onClick={toggleSearch}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg cursor-pointer transition-colors hover:bg-[var(--bg-raised)]"
              style={{
                color: 'var(--text-secondary)',
                background: 'var(--bg-raised)',
                border: '1px solid color-mix(in srgb, var(--ink) 12%, transparent)',
              }}
              aria-label="Search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <span className="text-sm">Search</span>
              <kbd className="ml-2 text-xs px-1.5 py-0.5 rounded" style={{ background: 'color-mix(in srgb, var(--ink) 12%, transparent)', color: 'var(--text-secondary)' }}>/</kbd>
            </button>
          ) : (
            <button
              onClick={toggleSearch}
              className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-[var(--bg-raised)]"
              style={{
                color: 'var(--text-secondary)',
                background: 'transparent',
                border: 'none',
              }}
              aria-label="Search"
              title="Search"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
          )}
        </nav>
      </div>
    </motion.header>
  );
}
