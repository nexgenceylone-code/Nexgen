import React from 'react';
import { GlobalFooter } from '../../components/GlobalFooter';
import { Navbar } from '../../components/Navbar';

interface LegalTemplateProps {
  title: string;
  content: React.ReactNode;
}

export const LegalTemplate: React.FC<LegalTemplateProps> = ({ title, content }) => {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-4xl font-black mb-10 uppercase text-cyan-500">{title}</h1>
        <div className="text-white/70 space-y-6 prose prose-invert prose-cyan">
          {content}
        </div>
        <p className="mt-12 text-xs text-white/40">Last Updated: {new Date().toLocaleDateString()}</p>
      </main>
      <GlobalFooter />
    </div>
  );
};
