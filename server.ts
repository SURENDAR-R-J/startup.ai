import 'dotenv/config';
import express from 'express';
import path from 'path';
import {
  type Content,
  type FunctionDeclaration,
  GoogleGenAI,
  type Part,
  ThinkingLevel,
  Type,
} from '@google/genai';
import {
  AIRPORT_HUBS,
  type CabinClass,
  CORRIDORS,
  FLIGHT_SCHEDULES,
  STARTUP_EVENTS,
  STARTUP_FUNCTIONS,
} from './src/data/startupData.ts';
import {
  evaluateRouteFlights,
  formatMinutesToClock,
} from './src/utils/flightSchedule.ts';

interface BookedTicketRecord {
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

interface VoiceTurnHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface VoiceAssistRequestBody {
  audioBase64?: string;
  mimeType?: string;
  textQuery?: string;
  currentTimeMinutes?: number;
  selectedCorridor?: { origin: string; destination: string };
  selectedCabin?: CabinClass;
  bookedTickets?: BookedTicketRecord[];
  history?: VoiceTurnHistoryItem[];
  voiceEnabled?: boolean;
}

type AgentActionType =
  | 'NONE'
  | 'FOCUS_CORRIDOR'
  | 'OPEN_BOOKING_MODAL'
  | 'CANCEL_ORDER'
  | 'SCROLL_TO_FUNCTIONS'
  | 'SCROLL_TO_EVENTS'
  | 'NAVIGATE_SECTION'
  | 'OPEN_CONSULTATION'
  | 'SLEEP';

interface AgentActionPayload {
  type: AgentActionType;
  originCode?: string;
  destinationCode?: string;
  flightNumber?: string;
  cabin?: string;
  cancelOrderId?: string;
  sectionId?: string;
  topic?: string;
}

interface McpToolTraceItem {
  toolName: string;
  detail: string;
}

const MCP_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'get_startup_events_and_flights',
    description:
      'Look up worldwide startup events (including Washington D.C. in the US, San Francisco, London, Singapore, Dubai, Frankfurt, Tokyo) and automatically return the paired live flight ticket schedule and next-flight availability.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        location: {
          type: Type.STRING,
          description: 'City, country, or region (e.g. "Washington", "US", "London", "Singapore", "Dubai", "Tokyo").',
        },
        topic: {
          type: Type.STRING,
          description: 'Optional event topic or track keyword (e.g. "AI", "Policy", "FinTech", "Robotics").',
        },
        focusFlightDesk: {
          type: Type.BOOLEAN,
          description: 'Set true to focus the live Flight Ticket Desk on the matched event corridor.',
        },
      },
    },
  },
  {
    name: 'get_flight_schedules',
    description:
      'Inspect live flight ticket schedules, departure/arrival times, open seats, ticket prices, terminals, gates, and next-flight wait intervals for a specific corridor or all 8 global corridors including Washington D.C. (IAD).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        originCode: {
          type: Type.STRING,
          description: 'Optional 3-letter origin airport code (SFO, NYC, BLR, LHR, SIN, DXB).',
        },
        destinationCode: {
          type: Type.STRING,
          description: 'Optional 3-letter destination airport code (IAD for Washington DC, LHR, SIN, DXB, FRA, NRT, SFO).',
        },
        cabin: {
          type: Type.STRING,
          description: 'Optional cabin class: Business, Premium Economy, or Economy.',
        },
        focusInUi: {
          type: Type.BOOLEAN,
          description: 'Whether to switch the live flight desk UI to this corridor.',
        },
      },
    },
  },
  {
    name: 'get_global_startup_functions',
    description:
      'Retrieve Meridian Global startup functions operating worldwide (market expansion, distributed engineering, supply chain, talent mobility, multi-currency treasury, executive flight dispatch) and international airport hubs.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topicFilter: {
          type: Type.STRING,
          description: 'Optional keyword to focus on a specific startup function or region.',
        },
        scrollToSection: {
          type: Type.BOOLEAN,
          description: 'Set true to scroll the user screen to the Global Startup Functions section.',
        },
      },
    },
  },
  {
    name: 'list_booked_orders',
    description: 'Read all confirmed flight ticket bookings currently in the user order ledger.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'book_flight_ticket',
    description:
      'Reserve and confirm a flight ticket order immediately in the dispatch ledger (or open the prefilled booking modal if openModalOnly is true). Use when Sathana instructs to book or reserve a flight.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        originCode: {
          type: Type.STRING,
          description: 'Origin code (SFO, NYC, BLR, LHR, SIN, DXB).',
        },
        destinationCode: {
          type: Type.STRING,
          description: 'Destination code (IAD for Washington DC, LHR, SIN, DXB, FRA, NRT, SFO).',
        },
        flightNumber: {
          type: Type.STRING,
          description: 'Optional exact flight number (e.g. BA-286). Defaults to soonest available.',
        },
        cabin: {
          type: Type.STRING,
          description: 'Business, Premium Economy, or Economy.',
        },
        passengers: {
          type: Type.NUMBER,
          description: 'Number of seats to book (default 1).',
        },
        passengerName: {
          type: Type.STRING,
          description: 'Passenger name if provided, otherwise defaults to Sathana.',
        },
        openModalOnly: {
          type: Type.BOOLEAN,
          description: 'Set true only if Sathana wants to review/edit the booking form manually before confirming.',
        },
      },
      required: ['originCode', 'destinationCode'],
    },
  },
  {
    name: 'cancel_flight_order',
    description: 'Cancel a confirmed flight order by its booking ID (e.g. MGD-1234).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        orderId: {
          type: Type.STRING,
          description: 'The exact booking ID to cancel.',
        },
      },
      required: ['orderId'],
    },
  },
  {
    name: 'control_workspace',
    description:
      'Navigate sections of the Meridian Global website (events, functions, flight-desk, about, hubs, case-studies), switch cabin, open the consultation dialog, or put Chitti to sleep when Sathana says goodbye, thank you, close, or sleep.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        section: {
          type: Type.STRING,
          description: 'Optional section ID: events, functions, flight-desk, about, hubs, or case-studies.',
        },
        cabin: {
          type: Type.STRING,
          description: 'Optional cabin class to select: Business, Premium Economy, or Economy.',
        },
        openConsultation: {
          type: Type.BOOLEAN,
          description: 'Set true to open the executive consultation modal.',
        },
        consultationTopic: {
          type: Type.STRING,
          description: 'Optional topic for consultation modal.',
        },
        putChittiToSleep: {
          type: Type.BOOLEAN,
          description: 'Set true when Sathana asks Chitti to sleep, close, stop, or says goodbye.',
        },
      },
    },
  },
];

function sanitizeSpeechText(text: string): string {
  return text
    .replace(/[*_`#]+/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveAirportCode(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return '';
  const exactCodes = ['IAD', 'SFO', 'NYC', 'LHR', 'FRA', 'DXB', 'BLR', 'SIN', 'NRT'];
  if (exactCodes.includes(cleaned)) return cleaned;
  const cityMap: Array<[RegExp, string]> = [
    [/WASHINGTON|\bD\.?C\.?\b|DULLES|CAPITOL|REAGAN|DCA/, 'IAD'],
    [/SAN\s*FRAN|^SF$|SILICON/, 'SFO'],
    [/NEW\s*YORK|^NY$|JFK|MANHATTAN|ATLANTIC/, 'NYC'],
    [/LONDON|HEATHROW|\bUK\b|BRITAIN/, 'LHR'],
    [/FRANKFURT|GERMANY|DACH/, 'FRA'],
    [/DUBAI|UAE|MENA/, 'DXB'],
    [/BENGALURU|BANGALORE|INDIA/, 'BLR'],
    [/SINGAPORE|ASEAN/, 'SIN'],
    [/TOKYO|NARITA|JAPAN/, 'NRT'],
  ];
  for (const [pattern, code] of cityMap) {
    if (pattern.test(cleaned)) return code;
  }
  return cleaned;
}

const PORT = Number(process.env.PORT) || 3000;

// Shared server-side Gemini clients (lazily initialized, never expose GEMINI_API_KEY to browser)
let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getTtsAiClient(): GoogleGenAI {
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

// In-memory order ledger synced with client reservations
let ordersLedger: BookedTicketRecord[] = [];
let ttsCooldownUntil = 0;
let wakeCheckCooldownUntil = 0;

function mergeOrders(clientTickets?: BookedTicketRecord[]): BookedTicketRecord[] {
  if (!Array.isArray(clientTickets)) return ordersLedger;
  const map = new Map<string, BookedTicketRecord>();
  for (const t of ordersLedger) {
    if (t && typeof t.id === 'string') map.set(t.id, t);
  }
  for (const t of clientTickets) {
    if (t && typeof t.id === 'string') map.set(t.id, t);
  }
  return Array.from(map.values());
}

function buildCompactScheduleText(referenceMinutes: number, preferredCabin: CabinClass): string {
  return CORRIDORS.map(({ origin, destination }) => {
    const flights = FLIGHT_SCHEDULES.filter(
      (f) => f.originCode === origin && f.destinationCode === destination
    );
    const analysis = evaluateRouteFlights(flights, referenceMinutes, preferredCabin);

    const soonest = analysis.currentBestFlight
      ? `${analysis.currentBestFlight.flight.flightNumber} (${analysis.currentBestFlight.flight.airline}) dep ${analysis.currentBestFlight.departureFormatted}->arr ${analysis.currentBestFlight.arrivalFormatted}${analysis.currentBestFlight.arrivesNextDay ? '+1d' : ''}, ${analysis.currentBestFlight.timeRemainingLabel}, T:${analysis.currentBestFlight.flight.terminal}/G:${analysis.currentBestFlight.flight.gate}, ${analysis.currentBestFlight.seatsAvailable} ${preferredCabin} seats @$${analysis.currentBestFlight.price}`
      : 'None left today';

    const next = analysis.nextAvailableFlight
      ? `${analysis.nextAvailableFlight.flight.flightNumber} dep ${analysis.nextAvailableFlight.departureFormatted} (wait ${analysis.nextFlightWaitLabel}, ${analysis.nextAvailableFlight.timeRemainingLabel}, ${analysis.nextAvailableFlight.seatsAvailable} seats @$${analysis.nextAvailableFlight.price})`
      : 'No later flight today';

    const allFlights = analysis.allEvaluated
      .map((f) => {
        const s = f.flight.seatsByCabin;
        const p = f.flight.priceByCabin;
        return `${f.flight.flightNumber}(${f.flight.airline}) ${f.departureFormatted}->${f.arrivalFormatted} [${f.status}; ${f.timeRemainingLabel}; T:${f.flight.terminal}/G:${f.flight.gate}; Biz:${s.Business}s/$${p.Business}, Prem:${s['Premium Economy']}s/$${p['Premium Economy']}, Eco:${s.Economy}s/$${p.Economy}]`;
      })
      .join(' | ');

    return `CORRIDOR ${origin}->${destination}: Soonest=${soonest}; Next=${next}; Today=[${allFlights}]`;
  }).join('\n');
}

function buildCompactOrdersText(orders: BookedTicketRecord[]): string {
  if (orders.length === 0) {
    return 'NONE (The user has not booked or ordered any flight tickets yet.)';
  }
  return orders
    .map(
      (o) =>
        `ID=${o.id} | ${o.flightNumber} (${o.airline}) ${o.originCode}->${o.destinationCode} ${o.departureTime}-${o.arrivalTime} | Cabin=${o.cabin} | Pax=${o.passengers} (${o.passengerName}, ${o.companyName}) | Total=$${o.totalPrice}`
    )
    .join('\n');
}

function buildCompactFunctionsText(): string {
  return STARTUP_FUNCTIONS.map(
    (f) =>
      `${f.title} [${f.regionCoverage} | SLA: ${f.slaMetric}]: ${f.summary} Deliverables: ${f.deliverables.join('; ')}.`
  ).join('\n');
}

function buildCompactHubsText(): string {
  return AIRPORT_HUBS.map(
    (h) => `${h.code} (${h.city}, ${h.country} - ${h.region}): ${h.hubName}`
  ).join(' | ');
}

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ordersCount: ordersLedger.length });
  });

  app.get('/api/orders', (_req, res) => {
    res.json({ orders: ordersLedger });
  });

  app.post('/api/orders', (req, res) => {
    const ticket = req.body?.ticket as BookedTicketRecord | undefined;
    if (!ticket || typeof ticket.id !== 'string' || typeof ticket.flightNumber !== 'string') {
      res.status(400).json({ error: 'Invalid ticket payload.' });
      return;
    }
    ordersLedger = [ticket, ...ordersLedger.filter((t) => t.id !== ticket.id)];
    res.status(201).json({ order: ticket, orders: ordersLedger });
  });

  app.post('/api/orders/sync', (req, res) => {
    const tickets = req.body?.tickets;
    if (!Array.isArray(tickets)) {
      res.status(400).json({ error: 'Expected tickets array.' });
      return;
    }
    ordersLedger = tickets.filter(
      (t): t is BookedTicketRecord => Boolean(t && typeof t.id === 'string')
    );
    res.json({ orders: ordersLedger });
  });

  app.delete('/api/orders/:id', (req, res) => {
    const id = req.params.id;
    ordersLedger = ordersLedger.filter((t) => t.id !== id);
    res.json({ ok: true, orders: ordersLedger });
  });

  app.post('/api/events/discover', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const query = rawQuery || 'Washington DC startup tech summit';

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    try {
      const prompt = [
        `Find up to 3 real upcoming or major annual startup, founder, venture, or tech conferences matching: "${query}".`,
        'Map each event to the closest Meridian Global flight corridor from this exact list:',
        '- SFO -> IAD (Washington, D.C. / US East / Capitol)',
        '- LHR -> IAD (Transatlantic to Washington, D.C.)',
        '- SFO -> LHR (London / UK / Western Europe)',
        '- NYC -> SIN (Singapore / Southeast Asia)',
        '- BLR -> DXB (Dubai / Middle East / India)',
        '- LHR -> FRA (Frankfurt / Germany / Central Europe)',
        '- SIN -> NRT (Tokyo / Japan / East Asia)',
        '- DXB -> SFO (San Francisco / US West Coast / Silicon Valley)',
        'Respond ONLY with a valid JSON array of objects, each having keys:',
        '"title", "city", "country", "dateLabel", "summary", "recommendedOriginCode", "recommendedDestCode".',
      ].join('\n');

      const ai = getAiClient();
      const searchRes = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks =
        (searchRes.candidates?.[0]?.groundingMetadata?.groundingChunks as Array<{
          web?: { uri?: string; title?: string };
        }>) || [];

      const rawText = (searchRes.text ?? '').trim();
      const jsonMatch = /\[[\s\S]*\]/.exec(rawText);
      let parsed: Array<Record<string, unknown>> = [];
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = [];
        }
      }

      const events = (Array.isArray(parsed) ? parsed : []).slice(0, 3).map((item, idx) => {
        const origin = resolveAirportCode(item.recommendedOriginCode) || 'SFO';
        const dest = resolveAirportCode(item.recommendedDestCode) || 'IAD';
        const validCorridor =
          CORRIDORS.find((c) => c.origin === origin && c.destination === dest) ||
          CORRIDORS.find((c) => c.destination === dest) ||
          CORRIDORS[0];
        const webSource = chunks[idx]?.web || chunks[0]?.web;
        return {
          title: typeof item.title === 'string' && item.title ? item.title : `${query} Startup Forum`,
          city: typeof item.city === 'string' && item.city ? item.city : 'Washington, D.C.',
          country: typeof item.country === 'string' && item.country ? item.country : 'United States',
          dateLabel: typeof item.dateLabel === 'string' && item.dateLabel ? item.dateLabel : 'Upcoming Schedule',
          summary: typeof item.summary === 'string' ? item.summary : 'Global founder & venture gathering linked to live Meridian flight dispatch.',
          recommendedOriginCode: validCorridor.origin,
          recommendedDestCode: validCorridor.destination,
          sourceUrl: webSource?.uri,
          sourceTitle: webSource?.title,
        };
      });

      res.json({ events });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.info('Live event search fallback:', msg.slice(0, 140));
      const fallback = STARTUP_EVENTS.slice(0, 3).map((evt) => ({
        title: evt.title,
        city: evt.city,
        country: evt.country,
        dateLabel: evt.dateLabel,
        summary: evt.summary,
        recommendedOriginCode: evt.recommendedOriginCode,
        recommendedDestCode: evt.recommendedDestCode,
      }));
      res.json({ events: fallback });
    }
  });

  app.post('/api/voice/wake-check', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    if (Date.now() < wakeCheckCooldownUntil) {
      res.json({ detected: false, transcript: '', command: '', rateLimited: true });
      return;
    }

    const rawAudio = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' && req.body.mimeType ? req.body.mimeType : 'audio/webm';
    if (!rawAudio) {
      res.status(400).json({ error: 'audioBase64 is required.' });
      return;
    }

    try {
      const ai = getAiClient();
      const cleanBase64 = rawAudio.includes(',') ? rawAudio.split(',')[1] : rawAudio;
      const wakeParts = [
        { inlineData: { mimeType, data: cleanBase64 } },
        {
          text: 'Listen closely to this short voice clip. Did the speaker say the wake word "Chitti" (which may sound like "Chitti", "Hey Chitti", "Chitty", "Chiti", "Chit-tee", "Chee-tee", "Chetti", "Chittu", or "Chidi")? Set heardChitti=true if they addressed Chitti, transcribe what they said, and put any command spoken after "Chitti" in commandAfterWake.',
        },
      ];
      const wakeSchema = {
        type: Type.OBJECT,
        properties: {
          heardChitti: { type: Type.BOOLEAN },
          transcript: { type: Type.STRING },
          commandAfterWake: { type: Type.STRING },
        },
        required: ['heardChitti', 'transcript', 'commandAfterWake'],
      };

      let wakeRes;
      try {
        wakeRes = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: { parts: wakeParts },
          config: {
            responseMimeType: 'application/json',
            responseSchema: wakeSchema,
          },
        });
      } catch (primaryErr) {
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        if (
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('500') ||
          msg.includes('INTERNAL')
        ) {
          wakeRes = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts: wakeParts },
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: wakeSchema,
            },
          });
        } else {
          throw primaryErr;
        }
      }

      let parsed: {
        heardChitti?: boolean;
        transcript?: string;
        commandAfterWake?: string;
      } = {};
      try {
        parsed = JSON.parse((wakeRes.text ?? '{}').trim());
      } catch {
        parsed = { transcript: (wakeRes.text ?? '').trim() };
      }

      const transcript = (parsed.transcript ?? '').trim();
      const regexMatch =
        /\b(?:hey\s+|ok\s+|hi\s+|hello\s+|yo\s+)?(chitti|chitty|chiti|chittie|chithi|cheeti|cheety|cheetah|chetti|chetty|chatty|chidi|chidee|chittu|chitt|chits|kitti|jitti|shiti)\b([\s\S]*)/i.exec(
          transcript
        );

      const detected = Boolean(parsed.heardChitti || regexMatch);
      const command = (
        parsed.commandAfterWake ||
        (regexMatch ? regexMatch[2] : '') ||
        ''
      )
        .replace(/^[,\s.:;!?-]+/, '')
        .trim();

      res.json({ detected, transcript, command });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE')
      ) {
        wakeCheckCooldownUntil = Date.now() + 30 * 1000;
        console.info('Wake check temporarily rate-limited; pausing background checks for 30s.');
        res.json({ detected: false, transcript: '', command: '', rateLimited: true });
        return;
      }
      console.info('Wake check skipped due to transient audio check error.');
      res.json({ detected: false, transcript: '', command: '' });
    }
  });

  app.post('/api/voice/assist', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to enable the voice assistant.',
      });
      return;
    }

    const body = (req.body || {}) as VoiceAssistRequestBody;
    const rawAudio = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' && body.mimeType ? body.mimeType : 'audio/webm';
    const rawText = typeof body.textQuery === 'string' ? body.textQuery.trim() : '';

    if (!rawAudio && !rawText) {
      res.status(400).json({ error: 'Provide either spoken audio or a text question.' });
      return;
    }

    const referenceMinutes =
      typeof body.currentTimeMinutes === 'number' && Number.isFinite(body.currentTimeMinutes)
        ? Math.max(0, Math.min(1439, Math.round(body.currentTimeMinutes)))
        : new Date().getHours() * 60 + new Date().getMinutes();

    const preferredCabin: CabinClass =
      body.selectedCabin === 'Economy' ||
      body.selectedCabin === 'Premium Economy' ||
      body.selectedCabin === 'Business'
        ? body.selectedCabin
        : 'Business';

    const activeOrders = mergeOrders(body.bookedTickets);
    ordersLedger = activeOrders;

    try {
      const ai = getAiClient();
      const ttsAi = getTtsAiClient();
      const callWithRetry = async <T,>(fn: () => Promise<T>): Promise<T> => {
        let lastErr: unknown;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            return await fn();
          } catch (err) {
            lastErr = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
            if (!isTransient || attempt === 2) break;
            await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt)));
          }
        }
        throw lastErr;
      };

      // 1. Transcribe audio if provided (~0.7s via gemini-3.5-transcribe, fast fallback to flash-lite)
      let userQuery = rawText;
      if (rawAudio && !userQuery) {
        const ai = getAiClient();
      const cleanBase64 = rawAudio.includes(',') ? rawAudio.split(',')[1] : rawAudio;
        const audioParts: Part[] = [
          { inlineData: { mimeType, data: cleanBase64 } },
          {
            text: 'Transcribe the spoken English words cleanly and accurately. If there is no intelligible human speech or only silence/noise, return the exact word SILENT.',
          },
        ];
        try {
          const tRes = await ttsAi.models.generateContent({
            model: 'gemini-3.5-transcribe',
            contents: { parts: audioParts },
          });
          userQuery = (tRes.text ?? '').trim();
        } catch {
          try {
            const fallbackRes = await callWithRetry(() =>
              ai.models.generateContent({
                model: 'gemini-3.5-flash-lite',
                contents: { parts: audioParts },
              })
            );
            userQuery = (fallbackRes.text ?? '').trim();
          } catch {
            const emergencyRes = await callWithRetry(() =>
              ai.models.generateContent({
                model: 'gemini-4-hydrogen',
                contents: { parts: audioParts },
                config: {
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                },
              })
            );
            userQuery = (emergencyRes.text ?? '').trim();
          }
        }

        if (
          !userQuery ||
          /^(SILENT|\[?silent\]?|\[?silence\]?|\[?inaudible\]?|no\s+speech|empty)$/i.test(userQuery)
        ) {
          userQuery = '';
        }
      }

      if (!userQuery) {
        res.json({
          transcript: '',
          replyText: 'I could not hear any words clearly, Sathana. Please speak again or type your command below.',
          action: { type: 'NONE' },
          toolTrace: [],
          orders: ordersLedger,
          audioBase64: null,
        });
        return;
      }

      // 2. Interactive MCP Tool-Calling Loop
      const recentHistory: Content[] = Array.isArray(body.history)
        ? body.history.slice(-6).map((h) => ({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }],
          }))
        : [];

      const uiCorridor = body.selectedCorridor
        ? `${body.selectedCorridor.origin}->${body.selectedCorridor.destination}`
        : 'SFO->LHR';

      const mcpSystemInstruction = [
        'You are Chitti, a proactive, intelligent MCP (Model Context Protocol) Voice Dispatch Agent for Meridian Global.',
        'PERSONA RULE (MANDATORY): ALWAYS address the user directly and respectfully as "Sathana" in EVERY response (e.g., "Right away, Sathana.", "Yes, Sathana — ...", "Got it, Sathana. Anything else you need, Sathana?"). NEVER call the user "Boss".',
        'CORE CAPABILITY: Meridian Global tracks worldwide startup events (including Washington D.C. in the United States, San Francisco, London, Singapore, Dubai, Frankfurt, and Tokyo) and pairs each event with live flight tickets and immediate next-flight departures. Always use get_startup_events_and_flights when Sathana asks about startup events in any city or country.',
        'INTERACTION STYLE: Act as a collaborative MCP partner. Use your MCP tools to look up startup events with flights, flight schedules, startup functions, or orders, or to execute bookings, cancellations, and UI navigation on Sathana’s behalf.',
        'VOICE FORMAT: Reply in 1 to 4 crisp, natural spoken plain-text sentences suitable for text-to-speech. NEVER use markdown, asterisks, bullet symbols, or emojis. When explaining event flights, state the soonest flight ticket AND the next flight option, then ask a concise follow-up question for Sathana.',
        `LIVE WORKSPACE STATE: Origin Reference Time=${formatMinutesToClock(referenceMinutes)}, Active Corridor=${uiCorridor}, Selected Cabin=${preferredCabin}, Booked Orders Count=${activeOrders.length}.`,
        'SLEEP RULE: If Sathana says goodbye, thanks/that is all, stop listening, close, or go to sleep, call control_workspace({ putChittiToSleep: true }) and give a brief polite sign-off addressing Sathana.',
      ].join('\n');

      const toolTrace: McpToolTraceItem[] = [];
      let pendingAction: AgentActionPayload = { type: 'NONE' };

      const normalizeCabin = (c?: string): CabinClass => {
        const lower = (c || '').toLowerCase();
        if (lower.includes('premium')) return 'Premium Economy';
        if (lower.includes('econ')) return 'Economy';
        if (lower.includes('bus')) return 'Business';
        return preferredCabin;
      };

      const executeMcpTool = (name: string, args: Record<string, unknown> = {}) => {
        if (name === 'get_startup_events_and_flights') {
          const location = typeof args.location === 'string' ? args.location.trim().toLowerCase() : '';
          const topic = typeof args.topic === 'string' ? args.topic.trim().toLowerCase() : '';

          const matchedEvents = STARTUP_EVENTS.filter((evt) => {
            const locOk =
              !location ||
              evt.city.toLowerCase().includes(location) ||
              evt.country.toLowerCase().includes(location) ||
              evt.region.toLowerCase().includes(location) ||
              evt.hubCode.toLowerCase() === location ||
              (location.includes('us') && evt.country.toLowerCase().includes('united states')) ||
              (location.includes('washington') && evt.hubCode === 'IAD') ||
              (location.includes('dc') && evt.hubCode === 'IAD');
            const topicOk =
              !topic ||
              evt.title.toLowerCase().includes(topic) ||
              evt.track.toLowerCase().includes(topic) ||
              evt.summary.toLowerCase().includes(topic);
            return locOk && topicOk;
          });

          const targetEvents = matchedEvents.length > 0 ? matchedEvents : STARTUP_EVENTS;
          const enriched = targetEvents.map((evt) => {
            const routeFlights = FLIGHT_SCHEDULES.filter(
              (f) =>
                f.originCode === evt.recommendedOriginCode &&
                f.destinationCode === evt.recommendedDestCode
            );
            const evalRes = evaluateRouteFlights(routeFlights, referenceMinutes, preferredCabin);
            return {
              eventTitle: evt.title,
              city: evt.city,
              country: evt.country,
              venue: evt.venue,
              dateLabel: evt.dateLabel,
              track: evt.track,
              corridor: `${evt.recommendedOriginCode} -> ${evt.recommendedDestCode}`,
              soonestFlightTicket: evalRes.currentBestFlight
                ? {
                    flightNumber: evalRes.currentBestFlight.flight.flightNumber,
                    airline: evalRes.currentBestFlight.flight.airline,
                    departure: evalRes.currentBestFlight.departureFormatted,
                    arrival: evalRes.currentBestFlight.arrivalFormatted,
                    timeRemaining: evalRes.currentBestFlight.timeRemainingLabel,
                    seatsOpen: evalRes.currentBestFlight.seatsAvailable,
                    priceUsd: evalRes.currentBestFlight.price,
                    cabin: preferredCabin,
                  }
                : null,
              nextFlightAvailable: evalRes.nextAvailableFlight
                ? {
                    flightNumber: evalRes.nextAvailableFlight.flight.flightNumber,
                    airline: evalRes.nextAvailableFlight.flight.airline,
                    departure: evalRes.nextAvailableFlight.departureFormatted,
                    waitInterval: evalRes.nextFlightWaitLabel,
                    seatsOpen: evalRes.nextAvailableFlight.seatsAvailable,
                    priceUsd: evalRes.nextAvailableFlight.price,
                  }
                : null,
            };
          });

          if (targetEvents.length === 1 || args.focusFlightDesk) {
            const lead = targetEvents[0];
            pendingAction = {
              type: 'FOCUS_CORRIDOR',
              originCode: lead.recommendedOriginCode,
              destinationCode: lead.recommendedDestCode,
              cabin: preferredCabin,
            };
          } else {
            pendingAction = { type: 'SCROLL_TO_EVENTS' };
          }

          toolTrace.push({
            toolName: 'get_startup_events_and_flights',
            detail:
              matchedEvents.length === 1
                ? `${matchedEvents[0].city} (${matchedEvents[0].recommendedOriginCode}→${matchedEvents[0].recommendedDestCode})`
                : `${enriched.length} global events`,
          });

          return {
            referenceTime: formatMinutesToClock(referenceMinutes),
            cabin: preferredCabin,
            events: enriched,
          };
        }

        if (name === 'get_flight_schedules') {
          const origin = resolveAirportCode(args.originCode);
          const dest = resolveAirportCode(args.destinationCode);
          const cabinUse = normalizeCabin(typeof args.cabin === 'string' ? args.cabin : undefined);
          const matchedCorridors =
            origin && dest
              ? CORRIDORS.filter((c) => c.origin === origin && c.destination === dest)
              : origin
                ? CORRIDORS.filter((c) => c.origin === origin)
                : CORRIDORS;

          if (matchedCorridors.length === 1 || args.focusInUi) {
            const target = matchedCorridors[0];
            if (target) {
              pendingAction = {
                type: 'FOCUS_CORRIDOR',
                originCode: target.origin,
                destinationCode: target.destination,
                cabin: cabinUse,
              };
            }
          }

          const schedules = (matchedCorridors.length > 0 ? matchedCorridors : CORRIDORS).map((c) => {
            const flights = FLIGHT_SCHEDULES.filter(
              (f) => f.originCode === c.origin && f.destinationCode === c.destination
            );
            const evalRes = evaluateRouteFlights(flights, referenceMinutes, cabinUse);
            return {
              corridor: `${c.origin} -> ${c.destination}`,
              soonestFlight: evalRes.currentBestFlight
                ? {
                    flightNumber: evalRes.currentBestFlight.flight.flightNumber,
                    airline: evalRes.currentBestFlight.flight.airline,
                    departure: evalRes.currentBestFlight.departureFormatted,
                    arrival: evalRes.currentBestFlight.arrivalFormatted,
                    timeRemaining: evalRes.currentBestFlight.timeRemainingLabel,
                    seatsOpen: evalRes.currentBestFlight.seatsAvailable,
                    priceUsd: evalRes.currentBestFlight.price,
                    terminal: evalRes.currentBestFlight.flight.terminal,
                    gate: evalRes.currentBestFlight.flight.gate,
                  }
                : null,
              nextFlight: evalRes.nextAvailableFlight
                ? {
                    flightNumber: evalRes.nextAvailableFlight.flight.flightNumber,
                    airline: evalRes.nextAvailableFlight.flight.airline,
                    departure: evalRes.nextAvailableFlight.departureFormatted,
                    waitInterval: evalRes.nextFlightWaitLabel,
                    seatsOpen: evalRes.nextAvailableFlight.seatsAvailable,
                    priceUsd: evalRes.nextAvailableFlight.price,
                  }
                : null,
              allFlightsToday: evalRes.allEvaluated.map((f) => ({
                flightNumber: f.flight.flightNumber,
                airline: f.flight.airline,
                departure: f.departureFormatted,
                status: f.status,
                seatsOpen: f.seatsAvailable,
                priceUsd: f.price,
              })),
            };
          });

          toolTrace.push({
            toolName: 'get_flight_schedules',
            detail: origin && dest ? `${origin}→${dest} (${cabinUse})` : `All ${schedules.length} corridors`,
          });
          return { referenceTime: formatMinutesToClock(referenceMinutes), cabin: cabinUse, schedules };
        }

        if (name === 'get_global_startup_functions') {
          if (args.scrollToSection !== false) {
            pendingAction = { type: 'SCROLL_TO_FUNCTIONS' };
          }
          const filter = typeof args.topicFilter === 'string' ? args.topicFilter.toLowerCase() : '';
          const fns = filter
            ? STARTUP_FUNCTIONS.filter(
                (f) =>
                  f.title.toLowerCase().includes(filter) ||
                  f.summary.toLowerCase().includes(filter) ||
                  f.regionCoverage.toLowerCase().includes(filter)
              )
            : STARTUP_FUNCTIONS;

          toolTrace.push({
            toolName: 'get_global_startup_functions',
            detail: `${(fns.length ? fns : STARTUP_FUNCTIONS).length} functions · ${AIRPORT_HUBS.length} hubs`,
          });
          return {
            startupFunctions: (fns.length > 0 ? fns : STARTUP_FUNCTIONS).map((f) => ({
              title: f.title,
              summary: f.summary,
              regionCoverage: f.regionCoverage,
              slaMetric: f.slaMetric,
              deliverables: f.deliverables,
            })),
            airportHubs: AIRPORT_HUBS,
          };
        }

        if (name === 'list_booked_orders') {
          toolTrace.push({
            toolName: 'list_booked_orders',
            detail: `${ordersLedger.length} ${ordersLedger.length === 1 ? 'order' : 'orders'}`,
          });
          return { totalOrders: ordersLedger.length, orders: ordersLedger };
        }

        if (name === 'book_flight_ticket') {
          const origin = resolveAirportCode(args.originCode) || 'SFO';
          const dest = resolveAirportCode(args.destinationCode) || 'LHR';
          const cabinUse = normalizeCabin(typeof args.cabin === 'string' ? args.cabin : undefined);
          const pax = typeof args.passengers === 'number' && args.passengers > 0 ? Math.min(9, Math.round(args.passengers)) : 1;
          const paxName = typeof args.passengerName === 'string' && args.passengerName.trim() ? args.passengerName.trim() : 'Sathana';

          const routeFlights = FLIGHT_SCHEDULES.filter(
            (f) => f.originCode === origin && f.destinationCode === dest
          );
          if (routeFlights.length === 0) {
            toolTrace.push({ toolName: 'book_flight_ticket', detail: `No route ${origin}→${dest}` });
            return {
              booked: false,
              reason: `No scheduled corridor for ${origin} to ${dest}. Available corridors are SFO-IAD, LHR-IAD, SFO-LHR, NYC-SIN, BLR-DXB, LHR-FRA, SIN-NRT, and DXB-SFO.`,
            };
          }

          const evalRes = evaluateRouteFlights(routeFlights, referenceMinutes, cabinUse);
          const requestedNum = typeof args.flightNumber === 'string' ? args.flightNumber.toUpperCase() : '';
          const chosen =
            (requestedNum
              ? evalRes.allEvaluated.find((f) => f.flight.flightNumber.toUpperCase() === requestedNum)
              : null) ||
            evalRes.currentBestFlight ||
            evalRes.nextAvailableFlight ||
            evalRes.allEvaluated[0];

          if (!chosen || chosen.seatsAvailable < pax) {
            toolTrace.push({ toolName: 'book_flight_ticket', detail: `Unavailable on ${origin}→${dest}` });
            return {
              booked: false,
              reason: chosen
                ? `Flight ${chosen.flight.flightNumber} has ${chosen.seatsAvailable} ${cabinUse} seats available (requested ${pax}).`
                : 'No flight option with open seats could be matched.',
            };
          }

          if (args.openModalOnly) {
            pendingAction = {
              type: 'OPEN_BOOKING_MODAL',
              originCode: origin,
              destinationCode: dest,
              flightNumber: chosen.flight.flightNumber,
              cabin: cabinUse,
            };
            toolTrace.push({
              toolName: 'book_flight_ticket',
              detail: `Opened form ${chosen.flight.flightNumber}`,
            });
            return {
              modalOpened: true,
              flightNumber: chosen.flight.flightNumber,
              route: `${origin} -> ${dest}`,
              departure: chosen.departureFormatted,
              cabin: cabinUse,
              unitPrice: chosen.price,
            };
          }

          const newTicket: BookedTicketRecord = {
            id: `MGD-${Math.floor(1000 + Math.random() * 9000)}`,
            flightNumber: chosen.flight.flightNumber,
            airline: chosen.flight.airline,
            originCode: chosen.flight.originCode,
            destinationCode: chosen.flight.destinationCode,
            departureTime: chosen.departureFormatted,
            arrivalTime: `${chosen.arrivalFormatted}${chosen.arrivesNextDay ? ' (+1d)' : ''}`,
            cabin: cabinUse,
            passengerName: paxName,
            companyName: 'Meridian Global',
            email: 'sathana@meridianglobal.com',
            passengers: pax,
            totalPrice: chosen.price * pax,
            bookedAt: formatMinutesToClock(referenceMinutes),
          };
          ordersLedger = [newTicket, ...ordersLedger];
          pendingAction = {
            type: 'FOCUS_CORRIDOR',
            originCode: origin,
            destinationCode: dest,
            cabin: cabinUse,
          };
          toolTrace.push({
            toolName: 'book_flight_ticket',
            detail: `Confirmed ${newTicket.id} (${newTicket.flightNumber})`,
          });
          return { booked: true, order: newTicket };
        }

        if (name === 'cancel_flight_order') {
          const targetId = typeof args.orderId === 'string' ? args.orderId.trim().toUpperCase() : '';
          const match =
            targetId === 'LATEST' || (!targetId && ordersLedger.length === 1)
              ? ordersLedger[0]
              : ordersLedger.find((o) => o.id.toUpperCase() === targetId);
          if (!match) {
            toolTrace.push({ toolName: 'cancel_flight_order', detail: `ID ${targetId || 'empty'} not found` });
            return {
              canceled: false,
              reason: `Order ID ${targetId || 'specified'} was not found.`,
              currentOrders: ordersLedger.map((o) => o.id),
            };
          }
          ordersLedger = ordersLedger.filter((o) => o.id !== match.id);
          pendingAction = { type: 'CANCEL_ORDER', cancelOrderId: match.id };
          toolTrace.push({ toolName: 'cancel_flight_order', detail: `Canceled ${match.id}` });
          return { canceled: true, canceledOrder: match, remainingCount: ordersLedger.length };
        }

        if (name === 'control_workspace') {
          if (args.putChittiToSleep) {
            pendingAction = { type: 'SLEEP' };
            toolTrace.push({ toolName: 'control_workspace', detail: 'Standby sleep' });
            return { status: 'sleeping' };
          }
          if (args.openConsultation) {
            pendingAction = {
              type: 'OPEN_CONSULTATION',
              topic: typeof args.consultationTopic === 'string' ? args.consultationTopic : undefined,
            };
            toolTrace.push({ toolName: 'control_workspace', detail: 'Opened Consultation' });
            return { openedConsultation: true };
          }
          const section = typeof args.section === 'string' ? args.section : undefined;
          const cabin = typeof args.cabin === 'string' ? normalizeCabin(args.cabin) : undefined;
          pendingAction = {
            type: 'NAVIGATE_SECTION',
            sectionId: section || 'flight-desk',
            cabin,
          };
          toolTrace.push({
            toolName: 'control_workspace',
            detail: `Navigated to ${section || cabin || 'workspace'}`,
          });
          return { navigatedTo: section || 'flight-desk', cabin };
        }

        return { error: `Unknown MCP tool: ${name}` };
      };

      const callModelWithTools = async (conversation: Content[]) => {
        const tools = [{ functionDeclarations: MCP_TOOL_DECLARATIONS }];
        try {
          return await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: conversation,
            config: {
              systemInstruction: mcpSystemInstruction,
              tools,
            },
          });
        } catch (primaryErr) {
          const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
          if (
            msg.includes('503') ||
            msg.includes('UNAVAILABLE') ||
            msg.includes('429') ||
            msg.includes('500') ||
            msg.includes('INTERNAL') ||
            msg.includes('DEADLINE_EXCEEDED')
          ) {
            return await callWithRetry(() =>
              ai.models.generateContent({
                model: 'gemini-4-hydrogen',
                contents: conversation,
                config: {
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  systemInstruction: mcpSystemInstruction,
                  tools,
                },
              })
            );
          }
          throw primaryErr;
        }
      };

      const conversation: Content[] = [
        ...recentHistory,
        { role: 'user', parts: [{ text: userQuery }] },
      ];

      let replyText = 'Right away, Sathana. I checked your Meridian Global workspace—what would you like me to do next?';
      for (let round = 0; round < 3; round++) {
        const resRound = await callModelWithTools(conversation);
        const fcs = resRound.functionCalls;

        if (fcs && fcs.length > 0) {
          const modelContent = resRound.candidates?.[0]?.content;
          if (modelContent) {
            conversation.push(modelContent);
          }
          const fnResponseParts: Part[] = fcs.map((fc) => {
            const result = executeMcpTool(
              fc.name || '',
              (fc.args as Record<string, unknown>) || {}
            );
            return {
              functionResponse: {
                id: fc.id,
                name: fc.name || 'unknown_tool',
                response: result as Record<string, unknown>,
              },
            };
          });
          conversation.push({ role: 'user', parts: fnResponseParts });
          continue;
        }

        const rawCandidate = sanitizeSpeechText(resRound.text ?? '');
        if (rawCandidate) {
          replyText = rawCandidate;
        }
        break;
      }

      if (!/\bsathana\b/i.test(replyText)) {
        replyText = `Yes, Sathana. ${replyText}`;
      }

      // 3. Synthesize natural voice response via Gemini 3.8 Flash Lite TTS (with quota-aware fallback)
      let audioBase64: string | null = null;
      let ttsWarning: string | undefined;

      if (body.voiceEnabled !== false && Date.now() >= ttsCooldownUntil) {
        try {
          const ttsRes = await Promise.race([
            ttsAi.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: replyText,
                      speechMetadata: {
                        style: 'Crisp, attentive, loyal executive MCP dispatch assistant speaking to Sathana',
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                  },
                },
              },
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('TTS_TIMEOUT')), 12000)
            ),
          ]);

          audioBase64 =
            ttsRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
        } catch (ttsErr) {
          const msg = ttsErr instanceof Error ? ttsErr.message : String(ttsErr);
          if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
            const retryMatch = /"retryDelay"\s*:\s*"(\d+)s"/i.exec(msg);
            const retrySeconds = retryMatch ? Math.min(86400, Math.max(300, Number(retryMatch[1]))) : 3600;
            ttsCooldownUntil = Date.now() + retrySeconds * 1000;
            console.info(`Neural TTS daily free-tier limit reached; switching to browser speech for ${retrySeconds}s.`);
            ttsWarning =
              'Daily free-tier Gemini TTS quota reached (using browser speech). Add a billing-enabled key in Settings > Secrets for higher TTS quota.';
          } else if (msg === 'TTS_TIMEOUT') {
            console.info('Neural TTS timed out; using browser speech synthesis for this turn.');
            ttsWarning = 'Using fast browser speech synthesis.';
          } else {
            ttsCooldownUntil = Date.now() + 30 * 1000;
            console.info('Neural TTS paused briefly; using browser speech synthesis.', msg.slice(0, 120));
            ttsWarning = 'Using fast browser speech synthesis.';
          }
        }
      } else if (body.voiceEnabled !== false) {
        ttsWarning = 'Using fast browser speech synthesis.';
      }

      res.json({
        transcript: userQuery,
        replyText,
        action: pendingAction,
        toolTrace,
        orders: ordersLedger,
        audioBase64,
        audioMimeType: 'audio/wav',
        ttsWarning,
      });
    } catch (err: unknown) {
      const rawMessage =
        err instanceof Error ? err.message : 'Unexpected error calling Gemini Voice Assistant.';
      const isQuota = rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED');
      const isAuth =
        rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED');
      const status = isAuth ? 403 : isQuota ? 429 : 500;
      const friendlyMessage = isQuota
        ? 'Gemini API rate limit reached briefly, Sathana. Please wait a few seconds and try again.'
        : isAuth
          ? 'Gemini API key permission issue. Please check Settings > Secrets.'
          : 'Voice dispatch encountered a temporary error. Please try again, Sathana.';
      console.info(`Voice assist handled error (${status}):`, rawMessage.slice(0, 180));
      res.status(status).json({ error: friendlyMessage });
    }
  });

  return app;
}

async function startServer() {
  const app = createApiApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Global server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start Meridian Global server:', err);
    process.exit(1);
  });
}
