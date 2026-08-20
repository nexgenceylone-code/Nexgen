import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Linkedin, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export const GlobalFooter: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/10 py-16">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12">
        <div>
          <h4 className="font-bold text-white mb-6 uppercase">Company</h4>
          <ul className="space-y-3 text-white/60 text-sm">
            <li><Link to="/about" className="hover:text-cyan-500">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-cyan-500">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-6 uppercase">Platform</h4>
          <ul className="space-y-3 text-white/60 text-sm">
            <li><Link to="/b2b" className="hover:text-cyan-500">Marketplace</Link></li>
            <li><Link to="/dashboard" className="hover:text-cyan-500">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-6 uppercase">Legal</h4>
          <ul className="space-y-3 text-white/60 text-sm">
            <li><Link to="/privacy" className="hover:text-cyan-500">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-cyan-500">Terms & Conditions</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-6 uppercase">Social</h4>
          <div className="flex gap-4">
            <a href="#" className="text-white/60 hover:text-cyan-500"><Facebook /></a>
            <a href="#" className="text-white/60 hover:text-cyan-500"><Linkedin /></a>
            <a href="#" className="text-white/60 hover:text-cyan-500"><Youtube /></a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-white/10 text-center text-white/40 text-xs">
        &copy; 2026 NEXGEN Global B2B Suite. All rights reserved.
      </div>
    </footer>
  );
};
