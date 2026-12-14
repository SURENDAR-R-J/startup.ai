import type { CabinClass, FlightOption } from '../data/startupData.ts';

export interface EvaluatedFlight {
  flight: FlightOption;
  seatsAvailable: number;
  price: number;
  departureFormatted: string;
  arrivalFormatted: string;
  durationFormatted: string;
  arrivesNextDay: boolean;
  minutesUntilDeparture: number;
  minutesUntilCutoff: number;
  isBookableToday: boolean;
  isTomorrowRollover: boolean;
  status: 'Available Now' | 'Limited Seats' | 'Sold Out' | 'Next-Day Departure';
  timeRemainingLabel: string;
}

export interface FlightSearchAnalysis {
  bookableToday: EvaluatedFlight[];
  allEvaluated: EvaluatedFlight[];
  currentBestFlight: EvaluatedFlight | null;
  nextAvailableFlight: EvaluatedFlight | null;
  nextFlightWaitLabel: string;
}

export function formatMinutesToClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function formatWaitInterval(minutes: number): string {
  if (minutes <= 0) return 'Departing now';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function evaluateRouteFlights(
  flights: FlightOption[],
  referenceMinutes: number,
  cabin: CabinClass
): FlightSearchAnalysis {
  const sorted = [...flights].sort((a, b) => a.departureMinutes - b.departureMinutes);

  const evaluated: EvaluatedFlight[] = sorted.map((flight) => {
    const seats = flight.seatsByCabin[cabin];
    const price = flight.priceByCabin[cabin];
    const arrivalTotal = flight.departureMinutes + flight.durationMinutes;
    const arrivesNextDay = arrivalTotal >= 1440;

    const rawDelta = flight.departureMinutes - referenceMinutes;
    const cutoffDelta = rawDelta - flight.cutoffMinutesBefore;
    const isBookableToday = cutoffDelta >= 10; // at least 10 min before booking cutoff
    const isTomorrowRollover = !isBookableToday;
    const effectiveWaitMinutes = isBookableToday ? rawDelta : rawDelta + 1440;

    let status: EvaluatedFlight['status'] = 'Available Now';
    if (seats === 0) {
      status = 'Sold Out';
    } else if (isTomorrowRollover) {
      status = 'Next-Day Departure';
    } else if (seats <= 4) {
      status = 'Limited Seats';
    }

    const timeRemainingLabel = isBookableToday
      ? `Departs in ${formatWaitInterval(effectiveWaitMinutes)}`
      : `Tomorrow · in ${formatWaitInterval(effectiveWaitMinutes)}`;

    return {
      flight,
      seatsAvailable: seats,
      price,
      departureFormatted: formatMinutesToClock(flight.departureMinutes),
      arrivalFormatted: formatMinutesToClock(arrivalTotal),
      durationFormatted: formatDuration(flight.durationMinutes),
      arrivesNextDay,
      minutesUntilDeparture: effectiveWaitMinutes,
      minutesUntilCutoff: isBookableToday ? cutoffDelta : cutoffDelta + 1440,
      isBookableToday,
      isTomorrowRollover,
      status,
      timeRemainingLabel,
    };
  });

  // Sort by soonest departure relative to referenceMinutes (today's upcoming flights first, then tomorrow's rollover)
  const chronologicalFromNow = [...evaluated].sort(
    (a, b) => a.minutesUntilDeparture - b.minutesUntilDeparture
  );

  const availableChronological = chronologicalFromNow.filter(
    (item) => item.seatsAvailable > 0
  );

  const currentBestFlight = availableChronological[0] ?? null;
  const nextAvailableFlight = availableChronological[1] ?? null;

  let nextFlightWaitLabel = '';
  if (currentBestFlight && nextAvailableFlight) {
    const diff =
      nextAvailableFlight.minutesUntilDeparture - currentBestFlight.minutesUntilDeparture;
    nextFlightWaitLabel = `+${formatWaitInterval(diff)} after ${currentBestFlight.flight.flightNumber}`;
  } else if (nextAvailableFlight) {
    nextFlightWaitLabel = nextAvailableFlight.timeRemainingLabel;
  }

  return {
    bookableToday: chronologicalFromNow.filter((f) => f.isBookableToday),
    allEvaluated: chronologicalFromNow,
    currentBestFlight,
    nextAvailableFlight,
    nextFlightWaitLabel,
  };
}
