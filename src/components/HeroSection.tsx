import React from 'react';
import { ArrowRight, Clock, Globe, ShieldCheck, TrendingUp } from 'lucide-react';
import { VALUE_PILLARS, ValuePillar } from '../data/startupData';
import { HeroVisual } from './CaseVisuals';

interface HeroSectionProps {
  onJumpToFlights: () => void;
  onJumpToFunctions: () => void;
}

const pillarIcons: Record<ValuePillar['iconName'], React.ReactNode> = {
  globe: <Globe className="w-6 h-6 text-[#E09F1F] shrink-0" />,
  trending: <TrendingUp className="w-6 h-6 text-[#E09F1F] shrink-0" />,
  shield: <ShieldCheck className="w-6 h-6 text-[#E09F1F] shrink-0" />,
  clock: <Clock className="w-6 h-6 text-[#E09F1F] shrink-0" />,
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onJumpToFlights,
  onJumpToFunctions,
}) => {
  return (
    <section id="top" className="bg-[#F8FAFC] border-b border-slate-200">
      {/* Main Split Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-3">
              Worldwide Startup Infrastructure · 24 Global Hubs · Live Flight Desk
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.1] text-[#0C2340] text-balance">
              Global Operations.{' '}
              <span className="block text-[#D99B1C] mt-1">Real Momentum.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              We enable high-growth startups to launch cross-border entities, synchronize distributed
              engineering teams, and manage real-time flight ticket schedules with immediate
              next-flight availability across every innovation corridor.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpToFlights}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#0C2340] hover:bg-[#133258] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E09F1F]"
              >
                <span>Check Flight Availability</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onJumpToFunctions}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#0C2340] bg-white border border-slate-300 hover:border-[#0C2340] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Functions
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <HeroVisual />
          </div>
        </div>
      </div>

      {/* 4-Column Deep Navy Value Strip (Full-Width Row Below Hero Split) */}
      <div className="bg-[#0C2340] text-white border-t border-[#1D4576]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {VALUE_PILLARS.map((pillar) => (
              <div key={pillar.id} className="flex items-start gap-3.5">
                <div className="mt-0.5 p-2 rounded-lg bg-[#133258] border border-[#1D4576]">
                  {pillarIcons[pillar.iconName]}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">
                    {pillar.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
