'use client';

import Logo from './Logo';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'Services', href: '/#services' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Coverage', href: '/#coverage' },
  { label: 'Pricing', href: '/#pricing' },
];

export default function Navbar() {
  const isLandingPage = usePathname() === '/';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);

  // Hide navbar on scroll down
  useEffect(() => {
    let lastScroll = window.scrollY;

    const handleScroll = () => {
      const currentScroll = window.scrollY;

      if (currentScroll <= 20) {
        setShowNavbar(true);
      } else if (currentScroll > lastScroll) {
        setShowNavbar(false);
        setMobileMenuOpen(false);
      } else {
        setShowNavbar(true);
      }

      lastScroll = currentScroll;
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scrolling while menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : 'auto';

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Navbar */}
      <nav
        className={`
          fixed top-0 left-0 w-full z-50
          flex items-center justify-between
          px-6 md:px-12 py-5
          ${isLandingPage ? 'bg-white/95 shadow-sm' : 'bg-bg/20'} backdrop-blur-2xl
          transition-transform duration-300 ease-in-out
          ${showNavbar ? 'translate-y-0' : '-translate-y-full'}
        `}
      >
        <Logo />

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium text-text transition-colors ${isLandingPage ? 'hover:text-primary' : 'hover:text-white'}`}
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className={`text-sm font-semibold transition-colors px-3 py-2 rounded-lg ${
                isLandingPage
                  ? 'text-text hover:text-primary'
                  : 'text-text hover:text-primary'
              }`}
            >
              Log in
            </Link>

            <Link
              href="/register"
              className={`inline-flex items-center justify-center font-semibold text-sm h-9 px-4 rounded-xl transition-all shadow-[0_2px_10px_rgba(23,76,60,0.18)] hover:shadow-[0_4px_18px_rgba(23,76,60,0.24)] ${
                isLandingPage
                  ? 'bg-[#174C3C] text-white hover:bg-[#113B2E]'
                  : 'bg-primary text-primary-foreground hover:bg-primary-hover'
              }`}
            >
              Get Started
            </Link>
          </div>

          {/* Hamburger */}
          <button
            type="button"
            className="md:hidden p-1.5 rounded-lg text-text hover:bg-surface-raised transition-colors"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X size={26} className="text-text" />
            ) : (
              <Menu size={26} className="text-text" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className={`fixed top-[72px] left-0 w-full z-40 md:hidden backdrop-blur-xl border-t ${
              isLandingPage ? 'bg-white/95 border-border shadow-lg' : 'bg-surface/95 border-border shadow-lg'
            }`}
          >
            <div className="flex flex-col gap-5 px-6 py-8">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-base font-medium text-text transition-colors hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}

              <div className="border-t border-border pt-4 flex flex-col gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-border text-sm font-semibold text-text hover:bg-surface-raised transition-colors"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
