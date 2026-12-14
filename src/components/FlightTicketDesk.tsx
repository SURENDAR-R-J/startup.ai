import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plane,
  PlaneTakeoff,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import {
  AIRPORT_HUBS,
  CabinClass,
  CORRIDORS,
  FLIGHT_SCHEDULES,
} from '../data/startupData';
export { CORRIDORS };
import {
  EvaluatedFlight,
  evaluateRouteFlights,
  formatMinutesToClock,
} from '../utils/flightSchedule';

export interface BookedTicket {
  id: string;
  flightNumber: string;
  airline: string;
  originCode: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  cabin: CabinClass;
  passengerName: string;
  companyName: string;
  email: string;
  passengers: number;
  totalPrice: number;
  bookedAt: string;
}

interface FlightTicketDeskProps {
  selectedOriginFromHub?: string | null;
  savedTickets: BookedTicket[];
  onAddTicket: (ticket: BookedTicket) => void;
  onRemoveTicket: (id: string) => void;
  selectedCorridorIdx: number;
  onSelectCorridorIdx: (idx: number) => void;
  cabin: CabinClass;
  onSelectCabin: (cabin: CabinClass) => void;
  useLiveTime: boolean;
  onChangeUseLiveTime: (useLive: boolean) => void;
  customTimeStr: string;
  onChangeCustomTimeStr: (val: string) => void;
  nowMinutes: number;
  referenceMinutes: number;
  voiceRequestedFlight?: { flightNumber: string; cabin?: CabinClass } | null;
  onClearVoiceRequestedFlight?: () => void;
}

const CABINS: CabinClass[] = ['Business', 'Premium Economy', 'Economy'];

export const FlightTicketDesk: React.FC<FlightTicketDeskProps> = ({
  selectedOriginFromHub,
  savedTickets,
  onAddTicket,
  onRemoveTicket,
  selectedCorridorIdx,
  onSelectCorridorIdx,
  cabin,
  onSelectCabin,
  useLiveTime,
  onChangeUseLiveTime,
  customTimeStr,
  onChangeCustomTimeStr,
  nowMinutes,
  referenceMinutes,
  voiceRequestedFlight,
  onClearVoiceRequestedFlight,
}) => {
  const [availableOnly, setAvailableOnly] = useState(false);

  // Booking modal state
  const [bookingTarget, setBookingTarget] = useState<EvaluatedFlight | null>(null);
  const [passengerName, setPassengerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [passengerCount, setPassengerCount] = useState(1);
  const [formError, setFormError] = useState('');
  const [justBooked, setJustBooked] = useState<BookedTicket | null>(null);

  // Sync corridor if user clicked a regional hub below
  useEffect(() => {
    if (!selectedOriginFromHub || selectedOriginFromHub === 'ALL') return;
    const matchIdx = CORRIDORS.findIndex(
      (c) => c.origin === selectedOriginFromHub || c.destination === selectedOriginFromHub
    );
    if (matchIdx !== -1) {
      onSelectCorridorIdx(matchIdx);
    }
  }, [selectedOriginFromHub, onSelectCorridorIdx]);

  const activeCorridor = CORRIDORS[selectedCorridorIdx] ?? CORRIDORS[0];
  const originHub = AIRPORT_HUBS.find((h) => h.code === activeCorridor.origin);
  const destHub = AIRPORT_HUBS.find((h) => h.code === activeCorridor.destination);

  const routeFlights = useMemo(() => {
    return FLIGHT_SCHEDULES.filter(
      (f) =>
        f.originCode === activeCorridor.origin &&
        f.destinationCode === activeCorridor.destination
    );
  }, [activeCorridor]);

  const analysis = useMemo(
    () => evaluateRouteFlights(routeFlights, referenceMinutes, cabin),
    [routeFlights, referenceMinutes, cabin]
  );

  // Open booking modal automatically when triggered by Voice Assistant
  useEffect(() => {
    if (!voiceRequestedFlight) return;
    const target = analysis.allEvaluated.find(
      (item) =>
        item.flight.flightNumber.toLowerCase() ===
          voiceRequestedFlight.flightNumber.toLowerCase() && item.seatsAvailable > 0
    );
    if (target) {
      setBookingTarget(target);
      setPassengerCount(1);
      setFormError('');
      setJustBooked(null);
    }
    onClearVoiceRequestedFlight?.();
  }, [voiceRequestedFlight, analysis.allEvaluated, onClearVoiceRequestedFlight]);

  const displayedFlights = useMemo(() => {
    if (!availableOnly) return analysis.allEvaluated;
    return analysis.allEvaluated.filter((item) => item.seatsAvailable > 0);
  }, [analysis.allEvaluated, availableOnly]);

  const handleOpenBooking = (item: EvaluatedFlight) => {
    setBookingTarget(item);
    setPassengerCount(1);
    setFormError('');
    setJustBooked(null);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;

    const trimmedName = passengerName.trim();
    const trimmedCompany = companyName.trim();
    const trimmedEmail = workEmail.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter the primary traveler full name.');
      return;
    }
    if (trimmedCompany.length < 2) {
      setFormError('Please enter your startup or organization name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    const newTicket: BookedTicket = {
      id: `TKT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      flightNumber: bookingTarget.flight.flightNumber,
      airline: bookingTarget.flight.airline,
      originCode: bookingTarget.flight.originCode,
      destinationCode: bookingTarget.flight.destinationCode,
      departureTime: bookingTarget.departureFormatted,
      arrivalTime: bookingTarget.arrivalFormatted,
      cabin,
      passengerName: trimmedName,
      companyName: trimmedCompany,
      email: trimmedEmail,
      passengers: passengerCount,
      totalPrice: bookingTarget.price * passengerCount,
      bookedAt: formatMinutesToClock(referenceMinutes),
    };

    onAddTicket(newTicket);
    setJustBooked(newTicket);
    setFormError('');
  };

  const handleRemoveTicket = (id: string) => {
    onRemoveTicket(id);
  };

  return (
    <section id="flight-desk" className="bg-[#F8FAFC] py-16 lg:py-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#D99B1C] mb-2">
              Global Flight Ticket Desk
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C2340] text-balance">
              Live Flight Availability &amp; Next-Flight Dispatch
            </h2>
            <p className="mt-3 text-base text-slate-600">
              View real-time departure windows, remaining booking cutoff times, and the immediate next
              available flight across every global startup corridor.
            </p>
          </div>

          {/* Departure Time Reference Control */}
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0C2340]">
              <Clock className="w-4 h-4 text-[#D99B1C]" />
              <span>Check Time:</span>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => onChangeUseLiveTime(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  useLiveTime
                    ? 'bg-[#0C2340] text-white'
                    : 'text-slate-600 hover:text-[#0C2340]'
                }`}
              >
                Live ({formatMinutesToClock(nowMinutes)})
              </button>
              <button
                type="button"
                onClick={() => onChangeUseLiveTime(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  !useLiveTime
                    ? 'bg-[#0C2340] text-white'
                    : 'text-slate-600 hover:text-[#0C2340]'
                }`}
              >
                Custom Time
              </button>
            </div>
            {!useLiveTime && (
              <input
                type="time"
                value={customTimeStr}
                onChange={(e) => onChangeCustomTimeStr(e.target.value)}
                aria-label="Select departure check time"
                className="px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-md text-[#0C2340] bg-white focus:outline-2 focus:outline-[#E09F1F]"
              />
            )}
          </div>
        </div>

        {/* Corridor + Cabin Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Route Corridor Tabs */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Flight Corridors">
              {CORRIDORS.map((corridor, idx) => (
                <button
                  key={corridor.label}
                  type="button"
                  role="tab"
                  aria-selected={selectedCorridorIdx === idx}
                  onClick={() => onSelectCorridorIdx(idx)}
                  className={`px-3.5 py-2 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCorridorIdx === idx
                      ? 'bg-[#0C2340] text-white'
                      : 'bg-slate-100 text-[#0C2340] hover:bg-slate-200'
                  }`}
                >
                  {corridor.label}
                </button>
              ))}
            </div>

            {/* Cabin & Available Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                {CABINS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onSelectCabin(c)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      cabin === c
                        ? 'bg-white text-[#0C2340] shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-[#0C2340]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAvailableOnly((prev) => !prev)}
                className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  availableOnly
                    ? 'bg-[#FDF4DF] border-[#E09F1F] text-[#0C2340] font-semibold'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {availableOnly ? 'Showing Available Only' : 'All Schedules'}
              </button>
            </div>
          </div>

          {/* Active Corridor Sub-strip */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <PlaneTakeoff className="w-4 h-4 text-[#D99B1C]" />
              <span>
                <strong className="text-[#0C2340]">{originHub?.city} ({originHub?.code})</strong>
                {' '}to{' '}
                <strong className="text-[#0C2340]">{destHub?.city} ({destHub?.code})</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{originHub?.hubName} to {destHub?.hubName}</span>
            </div>
            <span className="font-mono tabular-nums text-slate-500">
              Reference Time: {formatMinutesToClock(referenceMinutes)} (Local Origin)
            </span>
          </div>
        </div>

        {/* Two-Card Highlight: Current Available Flight vs Next Flight Available */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Card 1: Immediate / Soonest Available Flight */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="text-xs font-semibold text-[#D99B1C]">
                  Soonest Available Departure
                </span>
                {analysis.currentBestFlight && (
                  <span className="font-mono text-xs font-semibold text-[#0C2340] tabular-nums">
                    {analysis.currentBestFlight.timeRemainingLabel}
                  </span>
                )}
              </div>

              {analysis.currentBestFlight ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-[#0C2340] tabular-nums">
                          {analysis.currentBestFlight.departureFormatted}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-[#0C2340] tabular-nums">
                          {analysis.currentBestFlight.arrivalFormatted}
                        </span>
                        {analysis.currentBestFlight.arrivesNextDay && (
                          <span className="text-xs font-mono font-semibold text-slate-500">+1d</span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600">
                        <strong className="text-[#0C2340]">{analysis.currentBestFlight.flight.airline}</strong>
                        {' · '}
                        <span className="font-mono">{analysis.currentBestFlight.flight.flightNumber}</span>
                        {' · '}
                        {analysis.currentBestFlight.durationFormatted}
                        {' · '}
                        {analysis.currentBestFlight.flight.stops === 0 ? 'Direct' : '1 Stop'}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-mono text-2xl font-bold text-[#0C2340] tabular-nums">
                        ${analysis.currentBestFlight.price.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">
                        {cabin} · {analysis.currentBestFlight.seatsAvailable} seats left
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-600 py-4">
                  No seats remaining in {cabin} for this corridor. Select another cabin class above.
                </p>
              )}
            </div>

            {analysis.currentBestFlight && (
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  {analysis.currentBestFlight.flight.terminal} · Gate {analysis.currentBestFlight.flight.gate} ·{' '}
                  {analysis.currentBestFlight.flight.aircraft}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenBooking(analysis.currentBestFlight!)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0C2340] hover:bg-[#133258] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reserve Current Flight
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Next Flight Available Spotlight (Deep Navy + Gold) */}
          <div className="bg-[#0C2340] text-white border border-[#1D4576] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="text-xs font-semibold text-[#E09F1F]">
                  Next Flight Available
                </span>
                {analysis.nextAvailableFlight && (
                  <span className="font-mono text-xs font-semibold text-[#F0B63D] tabular-nums">
                    {analysis.nextFlightWaitLabel}
                  </span>
                )}
              </div>

              {analysis.nextAvailableFlight ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                          {analysis.nextAvailableFlight.departureFormatted}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                          {analysis.nextAvailableFlight.arrivalFormatted}
                        </span>
                        {analysis.nextAvailableFlight.arrivesNextDay && (
                          <span className="text-xs font-mono font-semibold text-slate-300">+1d</span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-slate-300">
                        <strong className="text-white">{analysis.nextAvailableFlight.flight.airline}</strong>
                        {' · '}
                        <span className="font-mono">{analysis.nextAvailableFlight.flight.flightNumber}</span>
                        {' · '}
                        {analysis.nextAvailableFlight.timeRemainingLabel}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-mono text-2xl font-bold text-[#F0B63D] tabular-nums">
                        ${analysis.nextAvailableFlight.price.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-300">
                        {cabin} · {analysis.nextAvailableFlight.seatsAvailable} seats left
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-300 py-4">
                  Only one flight slot currently open in {cabin} on this route.
                </p>
              )}
            </div>

            {analysis.nextAvailableFlight && (
              <div className="mt-6 pt-4 border-t border-[#1D4576] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-300 font-mono tabular-nums">
                  {analysis.nextAvailableFlight.flight.terminal} · Gate {analysis.nextAvailableFlight.flight.gate} ·{' '}
                  {analysis.nextAvailableFlight.flight.stops === 0 ? 'Direct' : '1 Stop'}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenBooking(analysis.nextAvailableFlight!)}
                  className="px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#f0b63d] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Hold Next Flight
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Full Corridor Schedule Table / Ticket Cards */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#0C2340]" />
              <h3 className="font-display text-sm font-bold text-[#0C2340]">
                Full Daily Flight Tickets &amp; Departure Windows ({displayedFlights.length})
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Sorted chronologically from {formatMinutesToClock(referenceMinutes)}
            </span>
          </div>

          {displayedFlights.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-[#0C2340]">
                No flights match the current filter in {cabin}.
              </p>
              <button
                type="button"
                onClick={() => setAvailableOnly(false)}
                className="mt-3 px-4 py-2 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] rounded-md cursor-pointer"
              >
                Show All Daily Departures
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {displayedFlights.map((item, idx) => {
                const isSoldOut = item.seatsAvailable === 0;
                const nextAvailableAfterThis = analysis.allEvaluated
                  .slice(idx + 1)
                  .find((candidate) => candidate.seatsAvailable > 0);

                return (
                  <div
                    key={item.flight.id}
                    className={`p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-colors ${
                      isSoldOut ? 'bg-slate-50/80' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    {/* Airline & Flight ID */}
                    <div className="min-w-[190px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#0C2340]">
                          {item.flight.flightNumber}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-sm font-semibold text-[#0C2340]">
                          {item.flight.airline}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.flight.aircraft} · {item.flight.stops === 0 ? 'Non-stop' : '1 Stop'} · {item.flight.terminal} Gate {item.flight.gate}
                      </p>
                    </div>

                    {/* Departure -> Arrival & Duration */}
                    <div className="flex items-center gap-5 min-w-[230px]">
                      <div>
                        <p className="font-mono text-lg font-bold text-[#0C2340] tabular-nums">
                          {item.departureFormatted}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">{item.flight.originCode}</p>
                      </div>

                      <div className="flex-1 min-w-[80px] flex flex-col items-center">
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {item.durationFormatted}
                        </span>
                        <div className="w-full h-px bg-slate-300 relative my-1.5">
                          <Plane className="w-3.5 h-3.5 text-[#D99B1C] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-0.5" />
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {item.isTomorrowRollover ? 'Tomorrow' : 'Today'}
                        </span>
                      </div>

                      <div>
                        <p className="font-mono text-lg font-bold text-[#0C2340] tabular-nums">
                          {item.arrivalFormatted}
                          {item.arrivesNextDay && (
                            <span className="ml-1 text-xs font-normal text-slate-500">+1d</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">{item.flight.destinationCode}</p>
                      </div>
                    </div>

                    {/* Time Window & Seat Status */}
                    <div className="min-w-[200px]">
                      <p className="font-mono text-xs font-semibold text-[#0C2340] tabular-nums">
                        {item.timeRemainingLabel}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs">
                        {isSoldOut ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span className="font-semibold text-rose-700">
                              Sold Out in {cabin}
                            </span>
                          </>
                        ) : item.seatsAvailable <= 4 ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                            <span className="font-semibold text-[#B47A0C]">
                              Limited · {item.seatsAvailable} seats remaining
                            </span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span className="font-medium text-emerald-800">
                              Available · {item.seatsAvailable} seats open
                            </span>
                          </>
                        )}
                      </div>
                      {isSoldOut && nextAvailableAfterThis && (
                        <p className="mt-1 text-[11px] text-[#0C2340] font-medium">
                          Next flight: <span className="font-mono">{nextAvailableAfterThis.departureFormatted}</span> ({nextAvailableAfterThis.flight.flightNumber})
                        </p>
                      )}
                    </div>

                    {/* Fare & Action */}
                    <div className="flex items-center justify-between lg:justify-end gap-4 min-w-[185px]">
                      <div className="text-left lg:text-right">
                        <p className="font-mono text-lg font-bold text-[#0C2340] tabular-nums">
                          ${item.price.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-500">{cabin}</p>
                      </div>

                      {isSoldOut ? (
                        nextAvailableAfterThis ? (
                          <button
                            type="button"
                            onClick={() => handleOpenBooking(nextAvailableAfterThis)}
                            className="px-3.5 py-2 text-xs font-semibold text-[#0C2340] bg-[#FDF4DF] border border-[#E09F1F] hover:bg-[#E09F1F] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Book Next ({nextAvailableAfterThis.departureFormatted})
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium px-3 py-2">
                            Waitlist Closed
                          </span>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenBooking(item)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#0C2340] hover:bg-[#133258] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Book Ticket
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved Flight Reservations Strip */}
        {savedTickets.length > 0 && (
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#D99B1C]" />
                <h3 className="font-display text-sm font-bold text-[#0C2340]">
                  Confirmed Team Flight Passes ({savedTickets.length})
                </h3>
              </div>
              <span className="text-xs text-slate-500">Saved locally to your itinerary</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="border border-slate-200 rounded-lg p-4 bg-[#F8FAFC] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#D99B1C]">
                        {ticket.id} · {ticket.flightNumber}
                      </p>
                      <p className="font-display text-base font-bold text-[#0C2340] mt-0.5">
                        {ticket.originCode} → {ticket.destinationCode}
                      </p>
                      <p className="font-mono text-xs text-slate-600 tabular-nums mt-0.5">
                        {ticket.departureTime} → {ticket.arrivalTime} · {ticket.cabin}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTicket(ticket.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      aria-label={`Cancel ticket ${ticket.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span className="truncate">
                      {ticket.passengerName} ({ticket.companyName})
                    </span>
                    <span className="font-mono font-semibold text-[#0C2340] tabular-nums shrink-0">
                      ${ticket.totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ticket Booking Modal */}
      {bookingTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#08182D]/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-modal-title"
        >
          <div className="bg-white rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0C2340] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#E09F1F]">
                  {bookingTarget.flight.flightNumber} · {bookingTarget.flight.airline}
                </p>
                <h3 id="ticket-modal-title" className="mt-1 font-display text-xl font-bold text-white">
                  {bookingTarget.flight.originCode} → {bookingTarget.flight.destinationCode} Ticket Hold
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-300 tabular-nums">
                  Departs {bookingTarget.departureFormatted} · {bookingTarget.timeRemainingLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className="text-slate-300 hover:text-white p-1.5 rounded-md cursor-pointer"
                aria-label="Close ticket booking modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {justBooked ? (
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      Flight Ticket Confirmed ({justBooked.id})
                    </h4>
                    <p className="mt-1 text-xs text-emerald-800">
                      Issued for {justBooked.passengerName} ({justBooked.companyName}) on{' '}
                      {justBooked.flightNumber} departing at {justBooked.departureTime}.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setBookingTarget(null)}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0C2340] rounded-md cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
                {formError && (
                  <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ticket-name" className="block text-xs font-semibold text-[#0C2340] mb-1">
                      Traveler Full Name
                    </label>
                    <input
                      id="ticket-name"
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ticket-company" className="block text-xs font-semibold text-[#0C2340] mb-1">
                      Startup / Organization
                    </label>
                    <input
                      id="ticket-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Northstar Robotics"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ticket-email" className="block text-xs font-semibold text-[#0C2340] mb-1">
                      Work Email
                    </label>
                    <input
                      id="ticket-email"
                      type="email"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="alex@northstar.io"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ticket-count" className="block text-xs font-semibold text-[#0C2340] mb-1">
                      Seats ({bookingTarget.seatsAvailable} available)
                    </label>
                    <select
                      id="ticket-count"
                      value={passengerCount}
                      onChange={(e) => setPassengerCount(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-2 focus:outline-[#E09F1F]"
                    >
                      {Array.from(
                        { length: Math.min(4, bookingTarget.seatsAvailable) },
                        (_, idx) => idx + 1
                      ).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Traveler' : 'Travelers'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 flex items-center justify-between">
                  <div className="text-xs text-slate-600">
                    Total Dispatch Fare ({cabin})
                  </div>
                  <div className="font-mono text-xl font-bold text-[#0C2340] tabular-nums">
                    ${(bookingTarget.price * passengerCount).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingTarget(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0C2340] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-[#0C2340] bg-[#E09F1F] hover:bg-[#c48412] hover:text-white rounded-md transition-colors cursor-pointer"
                  >
                    Confirm Ticket Pass
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
