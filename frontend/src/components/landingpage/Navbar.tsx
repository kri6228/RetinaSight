import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import logoImg from '../../assets/logo.png';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Technology', href: '#tech' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Testimonials', href: '#testimonials' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-6 transition-all duration-300">
        <motion.nav
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`flex items-center justify-between w-full max-w-6xl rounded-full px-6 transition-all duration-500 border ${
            scrolled
              ? 'py-1.5 bg-brand-navy/60 border-brand-blue/20 shadow-[0_0_20px_rgba(37,99,235,0.15)] backdrop-blur-md'
              : 'py-2 bg-transparent border-brand-textSecondary/10 backdrop-blur-sm'
          }`}
        >
          {/* Logo */}
          <a href="#" className="flex items-center gap-3 group">
            <div className="relative flex items-center h-14 transition-transform duration-300 group-hover:scale-105">
              <img src={logoImg} className="h-full w-auto object-contain drop-shadow-[0_0_8px_rgba(6,182,212,0.3)]" alt="RetinaSight logo" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-brand-textPrimary bg-gradient-to-r from-brand-textPrimary to-brand-textPrimary group-hover:from-brand-blue group-hover:to-brand-cyan bg-clip-text transition-all duration-300">
              Retina<span className="text-brand-cyan">Sight</span>
            </span>
          </a>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-brand-textSecondary hover:text-brand-textPrimary transition-colors duration-200 relative group"
              >
                {link.name}
                <span className="absolute bottom-[-4px] left-0 w-0 h-[2px] bg-brand-cyan group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </div>

          {/* Get Started Button */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/authentication"
              className="relative px-6 py-2 rounded-full overflow-hidden group bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-sm font-medium shadow-[0_4px_15px_rgba(37,99,235,0.3)] hover:shadow-[0_4px_25px_rgba(6,182,212,0.5)] transition-all duration-300"
            >
              <span className="relative z-10">Get Started</span>
              <div className="absolute inset-0 bg-gradient-to-r from-brand-cyan to-brand-blue opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex items-center justify-center p-2 text-brand-textSecondary hover:text-brand-textPrimary rounded-full border border-brand-textSecondary/15 bg-brand-secondaryBg/40 hover:bg-brand-secondaryBg/85 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </motion.nav>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 md:hidden bg-brand-navy/95 backdrop-blur-lg flex flex-col justify-center px-8 py-20"
          >
            <div className="flex flex-col gap-6 text-center">
              {navLinks.map((link, index) => (
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display text-2xl font-bold text-brand-textSecondary hover:text-brand-textPrimary transition-colors"
                >
                  {link.name}
                </motion.a>
              ))}
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navLinks.length * 0.05 }}
                className="mt-8 flex justify-center"
              >
                <Link
                  to="/authentication"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-8 py-3 rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan text-white font-semibold text-lg shadow-lg hover:shadow-cyan-500/20"
                >
                  Get Started
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
