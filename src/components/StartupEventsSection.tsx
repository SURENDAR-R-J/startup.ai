import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Globe2,
  Loader2,
  MapPin,
  Plane,
  Search,
} from 'lucide-react';
import {
  CabinClass,
  FLIGHT_SCHEDULES,
  STARTUP_EVENTS,
  StartupEvent,
} from '../data/startupData';
import { evaluateRouteFlights } from '../utils/flightSchedule';

interface LiveDiscoveredEvent {
  title: string;
  city: string;
  country: string;
  dateLabel: string;
  summary: string;
  recommendedOriginCode: string;
  recommendedDestCode: string;
  sourceUrl?: string;
  sourceTitle?: string;
}

interface StartupEventsSectionProps {
  referenceMinutes: number;
  cabin: CabinClass;
  activeCorridor: { origin: string; destination: string };
  onSelectEventCorridor: (originCode: string, destinationCode: string) => void;
}

const REGIONS = ['All Regions', 'North America', 'Europe', 'Asia-Pacific', 'Middle East'] as const;

export const StartupEventsSection: React.FC<StartupEventsSectionProps> = ({
  referenceMinutes,
  cabin,
  activeCorridor,
  onSelectEventCorridor,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<(typeof REGIONS)[number]>('All Regions');
  const [searchTerm, setSearchTerm] = useState('');
  const [isScanningLive, setIsScanningLive] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [liveEvents, setLiveEvents] = useState<LiveDiscoveredEvent[]>([]);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return STARTUP_EVENTS.filter((evt) => {
      const regionMatch = selectedRegion === 'All Regions' || evt.region === selectedRegion;
      if (!regionMatch) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.city.toLowerCase().includes(q) ||
        evt.country.toLowerCase().includes(q) ||
        evt.track.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q)
      );
    });
  }, [selectedRegion, searchTerm]);

  const computeCorridorSnapshot = (originCode: string, destCode: string) => {
    const flights = FLIGHT_SCHEDULES.filter(
      (f) => f.originCode === originCode && f.destinationCode === destCode
    );
    return evaluateRouteFlights(flights, referenceMinutes, cabin);
  };

  const handleScanWebEvents = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchTerm.trim() || 'Washington DC United States';
    setIsScanningLive(true);
    setLiveError('');
    try {
      const res = await fetch('/api/events/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const raw = await res.text();
      let data: { events?: LiveDiscoveredEvent[]; error?: string } = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        throw new Error(data.error || 'Unable to fetch live web startup events.');
      }
      setLiveEvents(Array.isArray(data.events) ? data.events : []);
    } catch (err: unknown) {
      setLiveError(
        err instanceof Error ? err.message : 'Unable to scan live startup events right now.'
      );
    } finally {
      setIsScanningLive(false);
    }
  };

  const renderEventFlightSummary = (originCode: string, destCode: string) => {
    const analysis = computeCorridorSnapshot(originCode, destCode);
    const soonest = analysis.currentBestFlight;
    const next = analysis.nextAvailableFlight;
    return { soonest, next, waitLabel: analysis.nextFlightWaitLabel };
  };

  return (
    <section id="events" className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#D99B1C] mb-2">
              Worldwide Startup Events &amp; Flight Pairing
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C2340] text-balance">
              Global Startup Summits Linked to Live Flight Tickets
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Select any startup event worldwide—such as Washington, D.C. in the United States,
              London, Singapore, Dubai, Frankfurt, or Tokyo—to inspect the soonest available flight
              ticket and immediate next-flight departure.
            </p>
          </div>

          {/* Search & Live Event Discovery Bar */}
          <form
            onSubmit={handleScanWebEvents}
            className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0"
          >
            <div className="relative min-w-[250px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter city or event (e.g. Washington, AI)..."
                aria-label="Filter worldwide startup events by city or topic"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-[#0C2340] focus:outline-2 focus:outline-[#E09F1F]"
              />
            </div>
            <button
              type="submit"
              disabled={isScanningLive}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0C2340] hover:bg-[#133258] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isScanningLive ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E09F1F]" />
                  <span>Checking Web...</span>
                </>
              ) : (
                <>
                  <Globe2 className="w-3.5 h-3.5 text-[#E09F1F]" />
                  <span>Check Live Web Events</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Region Filter Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedRegion === region
                    ? 'bg-[#0C2340] text-white font-semibold'
                    : 'text-slate-600 hover:text-[#0C2340]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Showing {filteredEvents.length} global startup {filteredEvents.length === 1 ? 'event' : 'events'} · {cabin} fares
          </span>
        </div>

        {/* Optional Live Web Search Results */}
        {liveError && (
          <div className="mb-6 bg-rose-50 border border-rose-200 rounded-lg px-4 py-3 text-xs text-rose-800">
            {liveError}
          </div>
        )}

        {liveEvents.length > 0 && (
          <div className="mb-8 bg-white border border-[#E09F1F]/50 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#D99B1C]">
                  Live Web Startup Event Results
                </p>
                <h3 className="font-display text-base font-bold text-[#0C2340]">
                  Matched Events &amp; Closest Flight Dispatch Corridors
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLiveEvents([])}
                className="text-xs font-medium text-slate-500 hover:text-[#0C2340] cursor-pointer"
              >
                Clear Web Results
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {liveEvents.map((evt, idx) => {
                const { soonest, next, waitLabel } = renderEventFlightSummary(
                  evt.recommendedOriginCode,
                  evt.recommendedDestCode
                );
                return (
                  <div
                    key={`${evt.title}-${idx}`}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        {evt.city}, {evt.country} · {evt.dateLabel}
                      </p>
                      <h4 className="mt-1 font-display text-sm font-bold text-[#0C2340]">
                        {evt.title}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {evt.summary}
                      </p>
                      {evt.sourceUrl && (
                        <a
                          href={evt.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-[11px] font-medium text-[#D99B1C] hover:underline"
                        >
                          Source: {evt.sourceTitle || 'Event Listing'}
                        </a>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <div className="text-xs font-mono text-[#0C2340] tabular-nums">
                        {soonest ? (
                          <p>
                            Flight: <strong>{soonest.flight.flightNumber}</strong> ({soonest.departureFormatted}) · ${soonest.price.toLocaleString()}
                          </p>
                        ) : (
                          <p>Route: {evt.recommendedOriginCode} → {evt.recommendedDestCode}</p>
                        )}
                        {next && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Next flight: {next.flight.flightNumber} ({next.departureFormatted} · {waitLabel})
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectEventCorridor(
                            evt.recommendedOriginCode,
                            evt.recommendedDestCode
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md transition-colors cursor-pointer"
                      >
                        <span>View Flight &amp; Next Flight</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Worldwide Startup Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0C2340]">
              No matching events in the standing directory for &ldquo;{searchTerm}&rdquo;.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Check Live Web Events&rdquo; above to search global startup conferences live and pair the nearest flight corridor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((evt: StartupEvent) => {
              const { soonest, next, waitLabel } = renderEventFlightSummary(
                evt.recommendedOriginCode,
                evt.recommendedDestCode
              );
              const isSelectedCorridor =
                activeCorridor.origin === evt.recommendedOriginCode &&
                activeCorridor.destination === evt.recommendedDestCode;

              return (
                <article
                  key={evt.id}
                  className={`bg-white rounded-xl border p-6 flex flex-col justify-between transition-colors ${
                    isSelectedCorridor
                      ? 'border-[#E09F1F] ring-1 ring-[#E09F1F]/30'
                      : 'border-slate-200 hover:border-[#0C2340]/40'
                  }`}
                >
                  <div>
                    {/* Quiet unboxed metadata line */}
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                      <span className="font-medium text-[#0C2340]">
                        {evt.city}, {evt.country}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.hubCode} Hub</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-lg font-bold text-[#0C2340] leading-snug">
                      {evt.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{evt.dateLabel}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.expectedFounders}</span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {evt.summary}
                    </p>

                    <p className="mt-3 text-xs text-slate-500">
                      Venue: <span className="text-[#0C2340] font-medium">{evt.venue}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Focus: <span className="text-[#0C2340]">{evt.track}</span>
                    </p>
                  </div>

                  {/* Paired Live Flight Ticket + Next Flight Dispatch */}
                  <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0C2340]">
                        <Plane className="w-3.5 h-3.5 text-[#D99B1C]" />
                        <span>
                          Corridor {evt.recommendedOriginCode} → {evt.recommendedDestCode}
                        </span>
                      </span>
                      {soonest && (
                        <span className="font-mono font-bold text-[#0C2340] tabular-nums">
                          ${soonest.price.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {soonest ? (
                      <div className="text-xs font-mono tabular-nums space-y-1">
                        <div className="flex items-center justify-between text-[#0C2340]">
                          <span>
                            Soonest: <strong>{soonest.flight.flightNumber}</strong> ({soonest.departureFormatted})
                          </span>
                          <span className="text-slate-500">
                            {soonest.seatsAvailable} seats
                          </span>
                        </div>
                        {next ? (
                          <div className="flex items-center justify-between text-slate-600">
                            <span>
                              Next flight: <strong>{next.flight.flightNumber}</strong> ({next.departureFormatted})
                            </span>
                            <span className="text-[#B47A0C]">{waitLabel}</span>
                          </div>
                        ) : (
                          <div className="text-slate-500">Single slot open in {cabin}</div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Check alternative cabins on flight desk.
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onSelectEventCorridor(
                          evt.recommendedOriginCode,
                          evt.recommendedDestCode
                        )
                      }
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        isSelectedCorridor
                          ? 'bg-[#E09F1F] text-[#0C2340] hover:bg-[#f0b63d]'
                          : 'bg-[#0C2340] text-white hover:bg-[#133258]'
                      }`}
                    >
                      <span>
                        {isSelectedCorridor
                          ? `Viewing ${evt.recommendedOriginCode} → ${evt.recommendedDestCode} Flights`
                          : 'View Flight Ticket & Next Flight'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
