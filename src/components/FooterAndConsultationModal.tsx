import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone, X } from 'lucide-react';
import { STARTUP_FUNCTIONS } from '../data/startupData';

interface FooterProps {
  onOpenConsultation: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenConsultation }) => {
  return (
    <footer className="bg-[#08182D] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" stroke="#FFFFFF" strokeWidth="2.2" fill="#0C2340" />
                <polygon points="16,7 23,11 23,21 16,25 9,21 9,11" stroke="#E09F1F" strokeWidth="2" fill="none" />
                <circle cx="16" cy="16" r="2.5" fill="#E09F1F" />
              </svg>
              <span>Meridian Global</span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xs">
              Helping startups expand across continents with coordinated entity operations,
              distributed engineering hubs, and real-time executive flight dispatch.
            </p>
            <button
              type="button"
              onClick={onOpenConsultation}
              className="mt-5 px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md transition-colors cursor-pointer"
            >
              Schedule Briefing
            </button>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold text-white tracking-wide mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#top" className="hover:text-[#E09F1F] transition-colors">Home</a></li>
              <li><a href="#functions" className="hover:text-[#E09F1F] transition-colors">Startup Functions</a></li>
              <li><a href="#flight-desk" className="hover:text-[#E09F1F] transition-colors">Flight Tickets</a></li>
              <li><a href="#about" className="hover:text-[#E09F1F] transition-colors">About Us</a></li>
              <li><a href="#hubs" className="hover:text-[#E09F1F] transition-colors">Global Hubs</a></li>
              <li><a href="#case-studies" className="hover:text-[#E09F1F] transition-colors">Case Studies</a></li>
            </ul>
          </div>

          {/* Global Functions */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold text-white tracking-wide mb-4">Startup Functions</h3>
            <ul className="space-y-2.5 text-xs">
              {STARTUP_FUNCTIONS.map((fn) => (
                <li key={fn.id}>
                  <a href="#functions" className="hover:text-[#E09F1F] transition-colors">
                    {fn.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Global Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold text-white tracking-wide mb-4">Global Operations Desk</h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E09F1F] shrink-0 mt-0.5" />
                <span>548 Market Street, San Francisco &amp; 30 St Mary Axe, London</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E09F1F] shrink-0" />
                <span className="font-mono tabular-nums">+1 (415) 555-0198</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E09F1F] shrink-0" />
                <span>desk@meridianglobal.io</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#E09F1F] shrink-0" />
                <span>Mon – Sun: 24/7 Flight &amp; Ops Dispatch</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[#133258] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Meridian Global Operations. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#flight-desk" className="hover:text-white transition-colors">Flight Dispatch Terms</a>
            <span aria-hidden="true">|</span>
            <a href="#functions" className="hover:text-white transition-colors">Global Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

interface ConsultationModalProps {
  isOpen: boolean;
  initialTopic?: string;
  onClose: () => void;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  initialTopic,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [focusArea, setFocusArea] = useState(initialTopic || STARTUP_FUNCTIONS[0].title);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please provide your full name.');
      return;
    }
    if (company.trim().length < 2) {
      setError('Please provide your startup or organization name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#08182D]/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
    >
      <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-[#0C2340] px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#E09F1F]">
              Meridian Global Advisory
            </p>
            <h3 id="consult-modal-title" className="mt-1 font-display text-xl font-bold text-white">
              Book an Operations &amp; Mobility Consultation
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-300 hover:text-white p-1.5 rounded-md cursor-pointer"
            aria-label="Close consultation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-emerald-950">Consultation Request Received</h4>
                <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                  Thank you, {fullName}. A regional director for <strong>{focusArea}</strong> will contact{' '}
                  {email} within one business hour.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0C2340] rounded-md cursor-pointer"
              >
                Return to Site
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-xs font-semibold text-[#0C2340] mb-1">
                  Full Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Nair"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                  required
                />
              </div>
              <div>
                <label htmlFor="c-company" className="block text-xs font-semibold text-[#0C2340] mb-1">
                  Startup Name
                </label>
                <input
                  id="c-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Helios Compute"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-email" className="block text-xs font-semibold text-[#0C2340] mb-1">
                  Work Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@helios.ai"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                  required
                />
              </div>
              <div>
                <label htmlFor="c-focus" className="block text-xs font-semibold text-[#0C2340] mb-1">
                  Primary Function
                </label>
                <select
                  id="c-focus"
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-2 focus:outline-[#E09F1F]"
                >
                  {STARTUP_FUNCTIONS.map((fn) => (
                    <option key={fn.id} value={fn.title}>
                      {fn.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="c-notes" className="block text-xs font-semibold text-[#0C2340] mb-1">
                Target Hubs &amp; Travel Corridors (Optional)
              </label>
              <textarea
                id="c-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Expanding engineering to London and Singapore; weekly SFO-LHR travel desk setup..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0C2340] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md transition-colors cursor-pointer"
              >
                Submit Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
