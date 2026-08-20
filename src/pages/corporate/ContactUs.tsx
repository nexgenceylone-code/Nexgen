import React from 'react';
import { GlobalFooter } from '../../components/GlobalFooter';
import { Navbar } from '../../components/Navbar';
import { Mail, Phone, MapPin, MessageSquare } from 'lucide-react';

export const ContactUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-5xl font-black mb-10 uppercase">Contact Us</h1>
        <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
                <div className="flex items-center gap-4"><Mail className="text-cyan-500" /> info@nexgenceylon.com</div>
                <div className="flex items-center gap-4"><Phone className="text-cyan-500" /> +94 11 234 5678</div>
                <div className="flex items-center gap-4"><MapPin className="text-cyan-500" /> 123 Trade Center, Colombo, Sri Lanka</div>
            </div>
            <form className="space-y-4">
                <input type="text" placeholder="Name" className="w-full bg-white/5 p-3 rounded" />
                <input type="email" placeholder="Email" className="w-full bg-white/5 p-3 rounded" />
                <textarea placeholder="Message" className="w-full bg-white/5 p-3 rounded" />
                <button className="bg-cyan-600 px-6 py-3 rounded text-sm font-bold uppercase">Send Message</button>
            </form>
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};
