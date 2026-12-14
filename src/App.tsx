import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StartupFunctionsSection } from './components/StartupFunctionsSection';
import {
  BookedTicket,
  CORRIDORS,
  FlightTicketDesk,
} from './components/FlightTicketDesk';
import { AboutAndHubsSection } from './components/AboutAndHubsSection';
import { CaseStudiesAndProofSection } from './components/CaseStudiesAndProofSection';
import { Footer, ConsultationModal } from './components/FooterAndConsultationModal';
import { StartupEventsSection } from './components/StartupEventsSection';
import {
  VoiceAction,
  VoiceAssistantAgent,
} from './components/VoiceAssistantAgent';
import { CabinClass } from './data/startupData';

const STORAGE_KEY = 'meridian_saved_tickets_v1';

export default function App() {
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultTopic, setConsultTopic] = useState<string | undefined>(undefined);
  const [selectedHubAirport, setSelectedHubAirport] = useState<string | null>(null);
  const [isVoiceAwake, setIsVoiceAwake] = useState(false);
  const [voiceWakeSignal, setVoiceWakeSignal] = useState(0);

  // Lifted Flight Desk & Orders state so the Voice Assistant has live access
  const [selectedCorridorIdx, setSelectedCorridorIdx] = useState(0);
  const [cabin, setCabin] = useState<CabinClass>('Business');
  const [useLiveTime, setUseLiveTime] = useState(true);
  const [customTimeStr, setCustomTimeStr] = useState('09:30');
  const [nowMinutes, setNowMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  const [voiceRequestedFlight, setVoiceRequestedFlight] = useState<{
    flightNumber: string;
    cabin?: CabinClass;
  } | null>(null);

  const [savedTickets, setSavedTickets] = useState<BookedTicket[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BookedTicket[]) : [];
    } catch {
      return [];
    }
  });

  // Update live clock every 30s
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Persist locally & sync to server order ledger
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTickets));
    } catch {
      // ignore storage quota errors
    }
    fetch('/api/orders/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tickets: savedTickets }),
    }).catch(() => {});
  }, [savedTickets]);

  const referenceMinutes = useMemo(() => {
    if (useLiveTime) return nowMinutes;
    const [hh, mm] = customTimeStr.split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return nowMinutes;
    return hh * 60 + mm;
  }, [useLiveTime, nowMinutes, customTimeStr]);

  const handleAddTicket = useCallback((ticket: BookedTicket) => {
    setSavedTickets((prev) => [ticket, ...prev]);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket }),
    }).catch(() => {});
  }, []);

  const handleRemoveTicket = useCallback((id: string) => {
    setSavedTickets((prev) => prev.filter((t) => t.id !== id));
    fetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});
  }, []);

  const handleOpenConsultation = (topic?: string) => {
    setConsultTopic(topic);
    setConsultOpen(true);
  };

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectHubRegion = (airportCode: string) => {
    setSelectedHubAirport(airportCode);
    scrollToSection('flight-desk');
  };

  const handleSyncOrdersFromMcp = useCallback((orders: BookedTicket[]) => {
    setSavedTickets(orders);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleSelectEventCorridor = useCallback(
    (originCode: string, destinationCode: string) => {
      const idx = CORRIDORS.findIndex(
        (c) =>
          c.origin === originCode.toUpperCase() &&
          c.destination === destinationCode.toUpperCase()
      );
      if (idx !== -1) {
        setSelectedCorridorIdx(idx);
      }
      scrollToSection('flight-desk');
    },
    [scrollToSection]
  );

  const handleExecuteVoiceAction = useCallback(
    (action: VoiceAction) => {
      if (action.type === 'SCROLL_TO_FUNCTIONS') {
        scrollToSection('functions');
        return;
      }

      if (action.type === 'SCROLL_TO_EVENTS') {
        scrollToSection('events');
        return;
      }

      if (action.type === 'NAVIGATE_SECTION') {
        if (
          action.cabin === 'Business' ||
          action.cabin === 'Premium Economy' ||
          action.cabin === 'Economy'
        ) {
          setCabin(action.cabin);
        }
        if (action.sectionId) {
          scrollToSection(action.sectionId);
        }
        return;
      }

      if (action.type === 'OPEN_CONSULTATION') {
        handleOpenConsultation(action.topic);
        return;
      }

      if (action.type === 'CANCEL_ORDER' && action.cancelOrderId) {
        handleRemoveTicket(action.cancelOrderId);
        return;
      }

      if (
        action.type === 'FOCUS_CORRIDOR' ||
        action.type === 'OPEN_BOOKING_MODAL'
      ) {
        if (action.originCode && action.destinationCode) {
          const idx = CORRIDORS.findIndex(
            (c) =>
              c.origin === action.originCode?.toUpperCase() &&
              c.destination === action.destinationCode?.toUpperCase()
          );
          if (idx !== -1) {
            setSelectedCorridorIdx(idx);
          }
        }
        if (
          action.cabin === 'Business' ||
          action.cabin === 'Premium Economy' ||
          action.cabin === 'Economy'
        ) {
          setCabin(action.cabin);
        }
        scrollToSection('flight-desk');

        if (action.type === 'OPEN_BOOKING_MODAL' && action.flightNumber) {
          setVoiceRequestedFlight({
            flightNumber: action.flightNumber,
            cabin:
              action.cabin === 'Business' ||
              action.cabin === 'Premium Economy' ||
              action.cabin === 'Economy'
                ? action.cabin
                : undefined,
          });
        }
      }
    },
    [handleRemoveTicket, scrollToSection]
  );

  return (
    <>
      <div
        className={`min-h-screen flex flex-col bg-white text-[#0C2340] transition-all duration-200 ${
          isVoiceAwake ? 'blur-md scale-[0.99] pointer-events-none select-none' : ''
        }`}
        aria-hidden={isVoiceAwake}
      >
        <Navbar
          onOpenConsultation={() => handleOpenConsultation()}
          onOpenChitti={() => setVoiceWakeSignal((n) => n + 1)}
        />

        <main className="flex-1">
          <HeroSection
            onJumpToFlights={() => scrollToSection('flight-desk')}
            onJumpToFunctions={() => scrollToSection('functions')}
          />

          <StartupFunctionsSection
            onJumpToFlights={() => scrollToSection('flight-desk')}
            onOpenConsultation={handleOpenConsultation}
          />

          <StartupEventsSection
            referenceMinutes={referenceMinutes}
            cabin={cabin}
            activeCorridor={CORRIDORS[selectedCorridorIdx] ?? CORRIDORS[0]}
            onSelectEventCorridor={handleSelectEventCorridor}
          />

          <FlightTicketDesk
            selectedOriginFromHub={selectedHubAirport}
            savedTickets={savedTickets}
            onAddTicket={handleAddTicket}
            onRemoveTicket={handleRemoveTicket}
            selectedCorridorIdx={selectedCorridorIdx}
            onSelectCorridorIdx={setSelectedCorridorIdx}
            cabin={cabin}
            onSelectCabin={setCabin}
            useLiveTime={useLiveTime}
            onChangeUseLiveTime={setUseLiveTime}
            customTimeStr={customTimeStr}
            onChangeCustomTimeStr={setCustomTimeStr}
            nowMinutes={nowMinutes}
            referenceMinutes={referenceMinutes}
            voiceRequestedFlight={voiceRequestedFlight}
            onClearVoiceRequestedFlight={() => setVoiceRequestedFlight(null)}
          />

          <AboutAndHubsSection
            onSelectHubRegion={handleSelectHubRegion}
            onOpenConsultation={() => handleOpenConsultation()}
          />

          <CaseStudiesAndProofSection onOpenConsultation={handleOpenConsultation} />
        </main>

        <Footer onOpenConsultation={() => handleOpenConsultation()} />
      </div>

      <VoiceAssistantAgent
        bookedTickets={savedTickets}
        referenceMinutes={referenceMinutes}
        selectedCorridor={CORRIDORS[selectedCorridorIdx] ?? CORRIDORS[0]}
        selectedCabin={cabin}
        onExecuteAction={handleExecuteVoiceAction}
        onSyncOrders={handleSyncOrdersFromMcp}
        onAwakeChange={setIsVoiceAwake}
        wakeSignal={voiceWakeSignal}
      />

      {consultOpen && (
        <ConsultationModal
          key={consultTopic ?? 'default'}
          isOpen={consultOpen}
          initialTopic={consultTopic}
          onClose={() => setConsultOpen(false)}
        />
      )}
    </>
  );
}
