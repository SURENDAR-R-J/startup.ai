import React from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle,
  Compass,
  Globe2,
  Landmark,
  MapPin,
  MoreHorizontal,
  Plane,
  Users,
} from 'lucide-react';
import { REGION_SECTORS, RegionSector } from '../data/startupData';
import { AboutOperationsVisual } from './CaseVisuals';

interface AboutAndHubsSectionProps {
  onSelectHubRegion: (airportCode: string) => void;
  onOpenConsultation: () => void;
}

const regionIcons: Record<RegionSector['iconName'], React.ReactNode> = {
  'north-america': <Building2 className="w-5 h-5 text-[#0C2340]" />,
  europe: <Landmark className="w-5 h-5 text-[#0C2340]" />,
  apac: <Globe2 className="w-5 h-5 text-[#0C2340]" />,
  mena: <Compass className="w-5 h-5 text-[#0C2340]" />,
  latam: <MapPin className="w-5 h-5 text-[#0C2340]" />,
  africa: <Plane className="w-5 h-5 text-[#0C2340]" />,
  nordics: <Award className="w-5 h-5 text-[#0C2340]" />,
  more: <MoreHorizontal className="w-5 h-5 text-[#0C2340]" />,
};

export const AboutAndHubsSection: React.FC<AboutAndHubsSectionProps> = ({
  onSelectHubRegion,
  onOpenConsultation,
}) => {
  return (
    <>
      {/* Who We Are / Global Footprint Split */}
      <section id="about" className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex items-stretch">
              <AboutOperationsVisual />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#D99B1C] mb-2">
                Who We Are
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C2340] text-balance">
                Your Trusted Partner in Global Startup Scale
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Meridian Global connects startup infrastructure with cross-border execution. From
                incorporating international subsidiaries to coordinating live founder and engineering
                flight corridors, we keep global operations moving on schedule.
              </p>

              {/* 3 Quantitative Proof Blocks */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-slate-200">
                <div className="flex items-start gap-3">
                  <Award className="w-7 h-7 text-[#D99B1C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-2xl font-extrabold text-[#0C2340] tabular-nums">
                      24+
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Global Innovation Hubs
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-7 h-7 text-[#D99B1C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-2xl font-extrabold text-[#0C2340] tabular-nums">
                      500+
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Startups Expanded
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-7 h-7 text-[#D99B1C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-2xl font-extrabold text-[#0C2340] tabular-nums">
                      98%
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      On-Time Dispatch
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onOpenConsultation}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0C2340] bg-white border border-[#0C2340] hover:bg-[#0C2340] hover:text-white rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Speak With Global Ops Desk</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Regions & Hubs We Serve Strip */}
      <section id="hubs" className="bg-[#F8FAFC] py-14 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-9">
            <p className="text-sm font-semibold text-[#D99B1C] mb-1.5">
              Regions We Serve
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0C2340]">
              Operational Presence Across Worldwide Hubs
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {REGION_SECTORS.map((region) => (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectHubRegion(region.airportCode)}
                className="group bg-white border border-slate-200 hover:border-[#E09F1F] rounded-lg p-4 flex flex-col items-center text-center transition-all hover:shadow-sm cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#F8FAFC] border border-slate-200 group-hover:bg-[#FDF4DF] flex items-center justify-center mb-2.5 transition-colors">
                  {regionIcons[region.iconName]}
                </div>
                <span className="text-xs font-bold text-[#0C2340] leading-snug">
                  {region.name}
                </span>
                <span className="mt-1 text-[11px] font-mono text-slate-500">
                  {region.hubsCount}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
