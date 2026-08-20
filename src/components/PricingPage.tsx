import React from 'react';
import { motion } from 'motion/react';
import { Check, Shield, Zap, Globe, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from './Navbar';

export const PricingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const plans = [
    {
      id: 'STARTER',
      name: 'Starter',
      price: 'Free',
      description: 'Ideal for new trade explorers.',
      features: [
        'Limited Market Discovery',
        'Basic AI Matching (3/mo)',
        'Standard Email Support',
        'B2B Registry Access'
      ],
      buttonText: 'Current Plan',
      highlight: false
    },
    {
      id: 'PRO',
      name: 'Pro',
      price: '$49',
      period: '/month',
      description: 'For active global traders.',
      features: [
        'Unlimited Market Discovery',
        'Advanced AI Matching (50/mo)',
        'Priority Support',
        'Real-time Logistics Tracking',
        'Sovereign Wallet Access'
      ],
      buttonText: 'Upgrade to Pro',
      highlight: true
    },
    {
      id: 'BUSINESS',
      name: 'Business',
      price: '$199',
      period: '/month',
      description: 'Enterprise-grade trade engine.',
      features: [
        'Everything in Pro',
        'Dedicated Account Manager',
        'Custom AI Strategy Agents',
        'White-label API Access',
        'Bulk Matchmaking Matrix'
      ],
      buttonText: 'Go Business',
      highlight: false
    }
  ];

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (planId === user.subscriptionPlan) {
      navigate('/dashboard');
      return;
    }
    navigate(`/checkout?plan=${planId}`);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-black mb-4 uppercase tracking-tight">Select Your Trade Tier</h1>
            <p className="text-white/40 text-lg uppercase tracking-widest font-bold">Empower your global business with NEXGEN Intelligence</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                whileHover={{ y: -10 }}
                className={`relative p-10 rounded-[2.5rem] border ${
                  plan.highlight 
                    ? 'border-cyan-500 bg-cyan-500/5 shadow-[0_0_50px_rgba(0,240,255,0.1)]' 
                    : 'border-white/10 bg-white/[0.02]'
                } flex flex-col`}
              >
                {plan.highlight && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-cyan-500 text-black text-[10px] font-black uppercase rounded-full tracking-widest">
                    Recommended
                  </div>
                )}

                <div className="mb-8">
                  <h3 className="text-2xl font-black mb-2 uppercase">{plan.name}</h3>
                  <p className="text-white/40 text-sm">{plan.description}</p>
                </div>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-black">{plan.price}</span>
                  {plan.period && <span className="text-white/40 font-bold uppercase text-sm">{plan.period}</span>}
                </div>

                <ul className="space-y-4 mb-10 flex-grow">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-white/70 text-sm">
                      <div className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center">
                        <Check className="w-3 h-3 text-cyan-500" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={user?.subscriptionPlan === plan.id}
                  className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 ${
                    user?.subscriptionPlan === plan.id
                      ? 'bg-white/10 text-white/40 cursor-default'
                      : plan.highlight
                      ? 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_10px_30px_rgba(0,240,255,0.3)]'
                      : 'bg-white text-black hover:bg-gray-200'
                  }`}
                >
                  {plan.buttonText}
                  {user?.subscriptionPlan !== plan.id && <ArrowRight className="w-4 h-4" />}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
