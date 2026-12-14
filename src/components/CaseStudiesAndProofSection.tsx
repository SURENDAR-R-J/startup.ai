import React, { useState } from 'react';
import { ArrowRight, CalendarCheck, Quote, X } from 'lucide-react';
import { CASE_STUDIES, CaseStudy, TESTIMONIALS } from '../data/startupData';
import { CaseStudyHeaderVisual } from './CaseVisuals';

interface CaseStudiesAndProofSectionProps {
  onOpenConsultation: (topic?: string) => void;
}

export const CaseStudiesAndProofSection: React.FC<CaseStudiesAndProofSectionProps> = ({
  onOpenConsultation,
}) => {
  const [activeCase, setActiveCase] = useState<CaseStudy | null>(null);

  return (
    <>
      {/* Case Studies Section */}
      <section id="case-studies" className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Intro Column */}
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-[#D99B1C] mb-2">
                Case Studies
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C2340] leading-tight">
                Real Challenges.{' '}
                <span className="block text-[#D99B1C] mt-0.5">Real Results.</span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                Explore how global startups eliminated supply bottlenecks, launched international
                entities, and synchronized executive flight routing across time zones.
              </p>
              <button
                type="button"
                onClick={() => setActiveCase(CASE_STUDIES[0])}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0C2340] bg-white border border-[#0C2340] hover:bg-[#0C2340] hover:text-white rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Inspect Featured Case</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right 3 Case Study Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {CASE_STUDIES.map((cs) => (
                <article
                  key={cs.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <CaseStudyHeaderVisual theme={cs.visualTheme} />
                    <div className="p-5">
                      <p className="text-[11px] font-semibold text-[#D99B1C] tracking-wide">
                        {cs.sector}
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#0C2340] leading-snug">
                        {cs.headline}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                        {cs.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100">
                    <span className="text-[11px] font-mono text-slate-500">
                      {cs.region}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveCase(cs)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C2340] hover:text-[#D99B1C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>View Case</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-sm font-semibold text-[#D99B1C] mb-1.5">
              What Founders Say
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0C2340]">
              Trusted by High-Growth Startups Worldwide
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-6 h-6 text-[#D99B1C] mb-3" />
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0C2340] text-[#E09F1F] font-display text-xs font-bold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0C2340]">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.role} · {item.company}
                    </p>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-Footer Deep Navy CTA Banner */}
      <section className="bg-[#0C2340] text-white border-b border-[#1D4576]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-[#133258] border border-[#1D4576] shrink-0">
              <CalendarCheck className="w-7 h-7 text-[#E09F1F]" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Ready to Scale Your Startup Globally?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Schedule an expansion briefing or configure standing executive flight corridors for your team.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenConsultation()}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Book a Free Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Case Study Detail Modal */}
      {activeCase && (
        <div
          className="fixed inset-0 z-50 bg-[#08182D]/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
        >
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0C2340] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E09F1F]">
                  {activeCase.sector} · {activeCase.region}
                </p>
                <h3 id="case-modal-title" className="mt-1 font-display text-xl font-bold text-white">
                  {activeCase.headline}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCase(null)}
                className="text-slate-300 hover:text-white p-1.5 rounded-md cursor-pointer"
                aria-label="Close case study"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-[#0C2340]">Operational Challenge</h4>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{activeCase.challenge}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#0C2340]">Meridian Execution</h4>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{activeCase.execution}</p>
              </div>
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4">
                <h4 className="text-xs font-bold text-[#D99B1C]">Measured Outcome</h4>
                <p className="mt-1 text-sm font-medium text-[#0C2340] leading-relaxed">
                  {activeCase.outcome}
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveCase(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0C2340] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const headline = activeCase.headline;
                    setActiveCase(null);
                    onOpenConsultation(headline);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md cursor-pointer"
                >
                  Discuss Similar Rollout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
