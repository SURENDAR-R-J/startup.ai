import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  Landmark,
  Layers,
  Plane,
  Users,
  X,
  CheckCircle2,
} from 'lucide-react';
import { STARTUP_FUNCTIONS, StartupFunction } from '../data/startupData';

interface StartupFunctionsSectionProps {
  onJumpToFlights: () => void;
  onOpenConsultation: (topic?: string) => void;
}

const functionIconMap: Record<StartupFunction['iconName'], React.ReactNode> = {
  compass: <Compass className="w-6 h-6 text-[#0C2340]" />,
  cpu: <Cpu className="w-6 h-6 text-[#0C2340]" />,
  layers: <Layers className="w-6 h-6 text-[#0C2340]" />,
  users: <Users className="w-6 h-6 text-[#0C2340]" />,
  landmark: <Landmark className="w-6 h-6 text-[#0C2340]" />,
  plane: <Plane className="w-6 h-6 text-[#0C2340]" />,
};

export const StartupFunctionsSection: React.FC<StartupFunctionsSectionProps> = ({
  onJumpToFlights,
  onOpenConsultation,
}) => {
  const [selectedFunction, setSelectedFunction] = useState<StartupFunction | null>(null);

  return (
    <section id="functions" className="bg-white py-16 lg:py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-[#D99B1C] mb-2">
            Global Startup Functions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C2340] text-balance">
            Functions to Scale Your Worldwide Operations
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every core operational pillar required to run a multi-continent startup from one coordinated architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STARTUP_FUNCTIONS.map((fn, index) => (
            <article
              key={fn.id}
              className="flex flex-col justify-between bg-white border border-slate-200 rounded-lg p-6 hover:border-[#0C2340]/40 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center">
                    {functionIconMap[fn.iconName]}
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0C2340]">
                  {fn.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {fn.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 truncate">
                  {fn.slaMetric}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    fn.id === 'executive-aviation' ? onJumpToFlights() : setSelectedFunction(fn)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C2340] hover:text-[#D99B1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{fn.id === 'executive-aviation' ? 'Open Flight Desk' : 'Learn More'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Function Detail Modal */}
      {selectedFunction && (
        <div
          className="fixed inset-0 z-50 bg-[#08182D]/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fn-modal-title"
        >
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0C2340] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#E09F1F]">
                  {selectedFunction.regionCoverage}
                </p>
                <h3 id="fn-modal-title" className="mt-1 font-display text-xl font-bold text-white">
                  {selectedFunction.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFunction(null)}
                className="text-slate-300 hover:text-white p-1.5 rounded-md cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedFunction.summary}
              </p>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  Core Operational Deliverables
                </p>
                <ul className="space-y-2.5">
                  {selectedFunction.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#0C2340]">
                      <CheckCircle2 className="w-4 h-4 text-[#D99B1C] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-slate-500">
                  Target Benchmark: <strong className="text-[#0C2340]">{selectedFunction.slaMetric}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedFunction.title;
                    setSelectedFunction(null);
                    onOpenConsultation(title);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#c48412] hover:text-white rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Request Deployment Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
