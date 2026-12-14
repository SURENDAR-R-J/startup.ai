import React, { useState } from 'react';
import { Menu, Mic, X } from 'lucide-react';

interface NavbarProps {
  onOpenConsultation: () => void;
  onOpenChitti: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenConsultation,
  onOpenChitti,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Events', href: '#events' },
    { label: 'Flight Tickets', href: '#flight-desk' },
    { label: 'Functions', href: '#functions' },
    { label: 'Global Hubs', href: '#hubs' },
    { label: 'Case Studies', href: '#case-studies' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#0C2340] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E09F1F]"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" stroke="#0C2340" strokeWidth="2.2" fill="#FFFFFF" />
            <polygon points="16,7 23,11 23,21 16,25 9,21 9,11" stroke="#E09F1F" strokeWidth="2" fill="none" />
            <circle cx="16" cy="16" r="2.5" fill="#0C2340" />
          </svg>
          <span>Meridian Global</span>
        </a>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-[#0C2340] transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent hover:border-[#E09F1F] py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Chitti MCP Trigger + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenChitti}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0C2340] bg-white border border-slate-300 hover:border-[#0C2340] hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E09F1F]"
            title='Wake Chitti MCP Voice Agent (or say "Chitti" / press Alt+C)'
            aria-label="Open Chitti Voice Dispatch Agent"
          >
            <Mic className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
            <span>Chitti MCP</span>
          </button>

          <button
            type="button"
            onClick={onOpenConsultation}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#c48412] hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C2340]"
          >
            Book Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#0C2340] hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-[#0C2340] hover:bg-slate-50 rounded-md"
            >
              {link.label}
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenChitti();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-[#0C2340] bg-white border border-slate-300 rounded-md cursor-pointer"
            >
              <Mic className="w-4 h-4 text-[#D99B1C]" />
              <span>Chitti MCP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenConsultation();
              }}
              className="px-3 py-2.5 text-sm font-semibold text-[#0C2340] bg-[#E09F1F] rounded-md cursor-pointer"
            >
              Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
