import React from 'react';
import { GlobalFooter } from '../../components/GlobalFooter';
import { Navbar } from '../../components/Navbar';

export const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-5xl font-black mb-10 uppercase">About Us</h1>
        <div className="text-white/70 space-y-6">
          <p>NEXGEN Global B2B Suite is the premier international marketplace connecting trusted suppliers with verified enterprise buyers.</p>
          <p>Our platform leverages advanced AI to streamline trade, ensure secure transactions, and facilitate global logistics.</p>
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};
