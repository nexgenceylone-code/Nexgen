import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Pricing', path: '/pricing' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand Logo */}
        <Link 
          to="/" 
          onClick={closeMobileMenu}
          className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-md"
        >
          <span className="text-cyan-500">NEX</span>GEN
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`text-sm font-bold tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-md px-1.5 py-0.5 ${
                location.pathname === link.path ? 'text-cyan-400' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
          {user ? (
            <Link 
              to="/dashboard" 
              className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm rounded-lg transition-all shadow-[0_4px_12px_rgba(6,182,212,0.15)] flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <div className="flex items-center gap-6">
              <Link 
                to="/login" 
                className="text-sm font-bold text-zinc-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-md px-1.5 py-0.5"
              >
                Login
              </Link>
              <Link 
                to="/login?mode=register" 
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm rounded-lg transition-all shadow-[0_4px_12px_rgba(6,182,212,0.15)] focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={toggleMobileMenu}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="md:hidden absolute top-full left-0 right-0 bg-black border-b border-zinc-900 px-6 py-8 flex flex-col gap-6 shadow-2xl z-40"
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.path}
                  to={link.path} 
                  onClick={closeMobileMenu}
                  className={`text-lg font-bold py-1 transition-colors ${
                    location.pathname === link.path ? 'text-cyan-400' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="border-t border-zinc-900 pt-6">
              {user ? (
                <Link 
                  to="/dashboard" 
                  onClick={closeMobileMenu}
                  className="w-full justify-center px-5 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-center rounded-lg transition-all flex items-center gap-2"
                >
                  Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="flex flex-col gap-4">
                  <Link 
                    to="/login" 
                    onClick={closeMobileMenu}
                    className="w-full text-center font-bold text-zinc-300 hover:text-white py-2"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/login?mode=register" 
                    onClick={closeMobileMenu}
                    className="w-full px-5 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-center rounded-lg transition-all"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
