import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Ticket,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CabinClass } from '../data/startupData';
import type { BookedTicket } from './FlightTicketDesk';

export interface VoiceAction {
  type:
    | 'NONE'
    | 'FOCUS_CORRIDOR'
    | 'OPEN_BOOKING_MODAL'
    | 'CANCEL_ORDER'
    | 'SCROLL_TO_FUNCTIONS'
    | 'SCROLL_TO_EVENTS'
    | 'NAVIGATE_SECTION'
    | 'OPEN_CONSULTATION'
    | 'SLEEP';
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

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'voice' | 'text';
  toolTrace?: McpToolTraceItem[];
  audioBase64?: string | null;
  audioMimeType?: string;
  timestamp: string;
}

interface VoiceAssistantAgentProps {
  bookedTickets: BookedTicket[];
  referenceMinutes: number;
  selectedCorridor: { origin: string; destination: string };
  selectedCabin: CabinClass;
  onExecuteAction: (action: VoiceAction) => void;
  onSyncOrders?: (orders: BookedTicket[]) => void;
  onAwakeChange?: (isAwake: boolean) => void;
  wakeSignal?: number;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const QUICK_PROMPTS = [
  'Washington startup events & flight tickets',
  'Worldwide startup events & next flights',
  'Book soonest Washington flight',
  'What flights have I ordered?',
];

// Direct & phonetic matches for "Chitti" in Web Speech fallback
const WAKE_WORD_PRIMARY =
  /\b(?:hey\s+|ok\s+|hi\s+|hello\s+|yo\s+)?(chitti|chitty|chiti|chittie|chithi|cheeti|cheety|cheetah|chetti|chetty|chatty|chidi|chidee|chittu|chitt|chits|chippy|kitti|jitti|shiti)\b([\s\S]*)/i;
const WAKE_WORD_GREETING_ALT =
  /\b(?:hey|ok|hi|hello)\s+(city|citi|shitty|kitty|chilly|pretty|didi|titi)\b([\s\S]*)/i;
const WAKE_WORD_ISOLATED_ALT = /^\s*(?:city|citi|shitty|kitty|chatty|chetti|kitti|jitti)\s*$/i;

function matchChittiWake(transcript: string): { matched: boolean; trailing: string } {
  const m1 = WAKE_WORD_PRIMARY.exec(transcript);
  if (m1) {
    return { matched: true, trailing: m1[2] || '' };
  }
  const m2 = WAKE_WORD_GREETING_ALT.exec(transcript);
  if (m2) {
    return { matched: true, trailing: m2[2] || '' };
  }
  if (WAKE_WORD_ISOLATED_ALT.test(transcript)) {
    return { matched: true, trailing: '' };
  }
  return { matched: false, trailing: '' };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x2000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function encodeAudioPayload(
  blob: Blob,
  fallbackMime: string
): Promise<{ audioBase64: string; mimeType: string }> {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && typeof OfflineAudioContext !== 'undefined') {
      const tempCtx = new AudioCtx();
      try {
        const arrayBuf = await blob.arrayBuffer();
        const decoded = await tempCtx.decodeAudioData(arrayBuf.slice(0));
        const targetRate = 16000;
        const targetLength = Math.max(1, Math.ceil(decoded.duration * targetRate));
        const offline = new OfflineAudioContext(1, targetLength, targetRate);
        const src = offline.createBufferSource();
        src.buffer = decoded;
        src.connect(offline.destination);
        src.start(0);
        const rendered = await offline.startRendering();
        const samples = rendered.getChannelData(0);

        const wavBuffer = new ArrayBuffer(44 + samples.length * 2);
        const view = new DataView(wavBuffer);
        const writeStr = (offset: number, str: string) => {
          for (let i = 0; i < str.length; i++) {
            view.setUint8(offset + i, str.charCodeAt(i));
          }
        };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + samples.length * 2, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, targetRate, true);
        view.setUint32(28, targetRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, samples.length * 2, true);

        let offset = 44;
        for (let i = 0; i < samples.length; i++) {
          const s = Math.max(-1, Math.min(1, samples[i]));
          view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
          offset += 2;
        }
        return {
          audioBase64: uint8ToBase64(new Uint8Array(wavBuffer)),
          mimeType: 'audio/wav',
        };
      } finally {
        tempCtx.close().catch(() => {});
      }
    }
  } catch {
    // Fall through to raw recorded container
  }

  return {
    audioBase64: await blobToBase64(blob),
    mimeType: fallbackMime.split(';')[0] || 'audio/webm',
  };
}

function encodeFloat32To16kWavBase64(
  chunks: Float32Array[],
  inputSampleRate: number
): string {
  let totalLen = 0;
  for (const c of chunks) totalLen += c.length;
  const merged = new Float32Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    merged.set(c, pos);
    pos += c.length;
  }

  const targetRate = 16000;
  const ratio = inputSampleRate / targetRate;
  const outLen = Math.max(1, Math.floor(totalLen / ratio));
  const wavBuffer = new ArrayBuffer(44 + outLen * 2);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + outLen * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, outLen * 2, true);

  let offset = 44;
  for (let i = 0; i < outLen; i++) {
    const srcIdx = Math.min(totalLen - 1, Math.floor(i * ratio));
    const s = Math.max(-1, Math.min(1, merged[srcIdx]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return uint8ToBase64(new Uint8Array(wavBuffer));
}

function playWakeChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.14); // G5
    gain1.gain.setValueAtTime(0.09, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.26);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // ignore chime failures
  }
}

export const VoiceAssistantAgent: React.FC<VoiceAssistantAgentProps> = ({
  bookedTickets,
  referenceMinutes,
  selectedCorridor,
  selectedCabin,
  onExecuteAction,
  onSyncOrders,
  onAwakeChange,
  wakeSignal = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [wakeWordEnabled, setWakeWordEnabled] = useState(false);
  const [continuousDialogue, setContinuousDialogue] = useState(true);
  const [wakeMode, setWakeMode] = useState<'speech' | 'vad'>('vad');
  const [wakeBannerText, setWakeBannerText] = useState('');
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [micLevels, setMicLevels] = useState<number[]>([15, 22, 18, 26, 20, 14, 19]);
  const [listeningHint, setListeningHint] = useState('Listening, Sathana... auto-sends on pause');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Chitti MCP Dispatch online, Sathana. Ask me about worldwide startup events—such as Washington D.C. or London—along with live flight tickets and next-flight availability.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [speechRestartToken, setSpeechRestartToken] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const activeAudioElRef = useRef<HTMLAudioElement | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechWatchdogRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasSpeechRef = useRef(false);
  const abortRecordingRef = useRef(false);
  const msgSeqRef = useRef(1);

  // Wake word & dialogue refs
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const abortedCountRef = useRef<number>(0);
  const speechBlockedRef = useRef<boolean>(false);
  const wakeCooldownRef = useRef<number>(0);
  const pendingWakeTimerRef = useRef<number | null>(null);
  const followUpTimerRef = useRef<number | null>(null);
  const pendingWakeCommandRef = useRef<string>('');
  const userToggledWakeOffRef = useRef(false);
  const lastWakeSignalRef = useRef(wakeSignal);
  const wakeWordEnabledRef = useRef(wakeWordEnabled);
  const continuousDialogueRef = useRef(continuousDialogue);
  const isRecordingRef = useRef(isRecording);
  const isSpeakingRef = useRef(isSpeaking);
  const isProcessingRef = useRef(isProcessing);
  const isOpenRef = useRef(isOpen);

  // VAD fallback refs (when browser SpeechRecognition is unavailable or network-blocked)
  const vadCleanupRef = useRef<(() => void) | null>(null);

  const startRecordingRef = useRef<() => Promise<void>>(async () => {});
  const sendToVoiceAgentRef = useRef<
    (payload: { audioBase64?: string; mimeType?: string; textQuery?: string; fromVoice?: boolean }) => Promise<void>
  >(async () => {});

  useEffect(() => {
    wakeWordEnabledRef.current = wakeWordEnabled;
  }, [wakeWordEnabled]);

  useEffect(() => {
    continuousDialogueRef.current = continuousDialogue;
  }, [continuousDialogue]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);

  useEffect(() => {
    isOpenRef.current = isOpen;
    onAwakeChange?.(isOpen);
  }, [isOpen, onAwakeChange]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Determine wake detection engine and auto-arm on load or first user interaction
  useEffect(() => {
    const hasAudioCtx =
      typeof window !== 'undefined' &&
      Boolean(
        window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      );
    if (!navigator.mediaDevices?.getUserMedia || !hasAudioCtx) {
      setWakeMode('speech');
    }

    // Auto-arm immediately if mic permission is already granted
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          if (status.state === 'granted' && !userToggledWakeOffRef.current) {
            setWakeWordEnabled(true);
          }
        })
        .catch(() => {});
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    // Synchronously unlock mic permission on first click/tap or key press anywhere
    const handleFirstInteraction = (ev: Event) => {
      if (userToggledWakeOffRef.current || wakeWordEnabledRef.current) {
        return;
      }
      const target = ev.target as HTMLElement | null;
      if (
        target?.closest?.('[aria-label="Open Chitti Voice Dispatch Agent"]') ||
        isOpenRef.current ||
        isRecordingRef.current
      ) {
        return;
      }
      if (navigator.mediaDevices?.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((tempStream) => {
            tempStream.getTracks().forEach((t) => t.stop());
            if (!userToggledWakeOffRef.current && !isOpenRef.current && !isRecordingRef.current) {
              setWakeWordEnabled(true);
            }
          })
          .catch(() => {
            // If mic blocked or unavailable, still try SpeechRecognition fallback
            if (!userToggledWakeOffRef.current) {
              setWakeWordEnabled(true);
            }
          });
      } else {
        setWakeWordEnabled(true);
      }
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const clearFollowUpTimer = useCallback(() => {
    if (followUpTimerRef.current !== null) {
      window.clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    clearFollowUpTimer();
    if (speechWatchdogRef.current !== null) {
      window.clearTimeout(speechWatchdogRef.current);
      speechWatchdogRef.current = null;
    }
    if (activeAudioElRef.current) {
      activeAudioElRef.current.pause();
      activeAudioElRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [clearFollowUpTimer]);

  const playAssistantAudio = useCallback(
    async (
      text: string,
      audioBase64?: string | null,
      audioMimeType?: string,
      onComplete?: () => void
    ) => {
      const wasSpeaking =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending);
      stopPlayback();
      if (!voiceOutputEnabled) {
        onComplete?.();
        return;
      }

      if (audioBase64) {
        try {
          const audio = new Audio(
            `data:${audioMimeType || 'audio/wav'};base64,${audioBase64}`
          );
          activeAudioElRef.current = audio;
          setIsSpeaking(true);
          audio.onended = () => {
            setIsSpeaking(false);
            onComplete?.();
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            onComplete?.();
          };
          await audio.play();
          return;
        } catch {
          setIsSpeaking(false);
        }
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          let finished = false;
          const finishSpeech = () => {
            if (finished) return;
            finished = true;
            if (speechWatchdogRef.current !== null) {
              window.clearTimeout(speechWatchdogRef.current);
              speechWatchdogRef.current = null;
            }
            activeUtteranceRef.current = null;
            setIsSpeaking(false);
            onComplete?.();
          };

          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 1.04;
          const voices = window.speechSynthesis.getVoices();
          const preferredVoice =
            voices.find((v) => v.lang.toLowerCase().startsWith('en') && v.localService) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('en'));
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }
          activeUtteranceRef.current = utterance;
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = finishSpeech;
          utterance.onerror = finishSpeech;

          const watchdogMs = Math.max(7000, Math.min(25000, text.length * 100));
          speechWatchdogRef.current = window.setTimeout(finishSpeech, watchdogMs);

          if (wasSpeaking) {
            setTimeout(() => {
              if (!finished) {
                setIsSpeaking(true);
                window.speechSynthesis.speak(utterance);
              }
            }, 45);
          } else {
            setIsSpeaking(true);
            window.speechSynthesis.speak(utterance);
          }
          return;
        } catch {
          setIsSpeaking(false);
        }
      }
      onComplete?.();
    },
    [stopPlayback, voiceOutputEnabled]
  );

  const cleanupRecordingResources = useCallback(() => {
    if (animFrameRef.current !== null) {
      window.clearInterval(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setMicLevels([15, 22, 18, 26, 20, 14, 19]);
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      stopPlayback();
    };
  }, [cleanupRecordingResources, stopPlayback]);

  const sendToVoiceAgent = useCallback(
    async (payload: {
      audioBase64?: string;
      mimeType?: string;
      textQuery?: string;
      fromVoice?: boolean;
    }) => {
      setIsProcessing(true);
      setErrorMsg('');

      const optimisticUserMsgId =
        payload.textQuery ? `user-${Date.now()}-${msgSeqRef.current++}` : null;

      if (payload.textQuery && optimisticUserMsgId) {
        if (payload.fromVoice) {
          setWakeBannerText(`Voice Command: "${payload.textQuery}"`);
        }
        setMessages((prev) => [
          ...prev,
          {
            id: optimisticUserMsgId,
            role: 'user',
            source: payload.fromVoice ? 'voice' : 'text',
            text: payload.textQuery!,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ]);
      }

      try {
        const response = await fetch('/api/voice/assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: payload.audioBase64,
            mimeType: payload.mimeType,
            textQuery: payload.textQuery,
            currentTimeMinutes: referenceMinutes,
            selectedCorridor,
            selectedCabin,
            bookedTickets,
            history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            voiceEnabled: voiceOutputEnabled,
          }),
        });

        const rawResponse = await response.text();
        let data: {
          error?: string;
          transcript?: string;
          replyText?: string;
          toolTrace?: McpToolTraceItem[];
          audioBase64?: string | null;
          audioMimeType?: string;
          orders?: BookedTicket[];
          action?: VoiceAction;
        } = {};
        try {
          data = rawResponse ? JSON.parse(rawResponse) : {};
        } catch {
          data = {};
        }
        if (!response.ok) {
          throw new Error(
            data.error || `Voice assistant request failed (${response.status}).`
          );
        }

        const timeLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        if (!payload.textQuery && data.transcript) {
          setWakeBannerText(`Voice Command: "${data.transcript}"`);
          setMessages((prev) => [
            ...prev,
            {
              id: `user-${Date.now()}-${msgSeqRef.current++}`,
              role: 'user',
              source: 'voice',
              text: data.transcript!,
              timestamp: timeLabel,
            },
          ]);
        }

        const replyText =
          data.replyText ||
          'Right away, Sathana. Your request has been processed.';

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}-${msgSeqRef.current++}`,
          role: 'assistant',
          text: replyText,
          toolTrace: Array.isArray(data.toolTrace) ? data.toolTrace : undefined,
          audioBase64: data.audioBase64,
          audioMimeType: data.audioMimeType,
          timestamp: timeLabel,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        if (Array.isArray(data.orders) && onSyncOrders) {
          onSyncOrders(data.orders as BookedTicket[]);
        }

        const actionObj = data.action as VoiceAction | undefined;
        const shouldSleep = actionObj?.type === 'SLEEP';
        if (actionObj && actionObj.type && actionObj.type !== 'NONE' && !shouldSleep) {
          onExecuteAction(actionObj);
        }

        await playAssistantAudio(
          replyText,
          data.audioBase64,
          data.audioMimeType,
          () => {
            if (shouldSleep) {
              setWakeBannerText('');
              setIsOpen(false);
              return;
            }
            if (
              payload.fromVoice &&
              continuousDialogueRef.current &&
              isOpenRef.current &&
              !isRecordingRef.current &&
              !isProcessingRef.current
            ) {
              clearFollowUpTimer();
              followUpTimerRef.current = window.setTimeout(() => {
                if (
                  isOpenRef.current &&
                  !isRecordingRef.current &&
                  !isProcessingRef.current &&
                  !isSpeakingRef.current
                ) {
                  startRecordingRef.current();
                }
              }, 350);
            }
          }
        );
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach Chitti MCP Dispatch right now, Sathana.';
        setErrorMsg(msg);
      } finally {
        setIsProcessing(false);
      }
    },
    [
      bookedTickets,
      clearFollowUpTimer,
      messages,
      onExecuteAction,
      onSyncOrders,
      playAssistantAudio,
      referenceMinutes,
      selectedCabin,
      selectedCorridor,
      voiceOutputEnabled,
    ]
  );

  useEffect(() => {
    sendToVoiceAgentRef.current = sendToVoiceAgent;
  }, [sendToVoiceAgent]);

  const stopWakeListener = useCallback(() => {
    if (pendingWakeTimerRef.current !== null) {
      window.clearTimeout(pendingWakeTimerRef.current);
      pendingWakeTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (vadCleanupRef.current) {
      vadCleanupRef.current();
      vadCleanupRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        if (mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.requestData();
        }
      } catch {
        // ignore requestData errors on browsers that don't support it mid-stop
      }
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    stopWakeListener();
    stopPlayback();
    setErrorMsg('');
    abortRecordingRef.current = false;
    hasSpeechRef.current = false;
    setListeningHint('Listening, Sathana... speak your command');

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Microphone capture is not supported in this browser. Please type your command below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => {});
      }
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const freqArray = new Uint8Array(analyser.frequencyBinCount);
      const timeArray = new Uint8Array(analyser.fftSize);
      const startedAt = Date.now();
      let lastSoundAt = Date.now();
      let speechDetected = false;
      let autoStopped = false;

      const updateBars = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(timeArray);
        analyserRef.current.getByteFrequencyData(freqArray);

        // Compute time-domain RMS amplitude (0..100 scale) — reliable across quiet & loud mics
        let sumSq = 0;
        for (let i = 0; i < timeArray.length; i++) {
          const norm = (timeArray[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, timeArray.length)) * 100;
        const now = Date.now();

        if (rms > 2.4) {
          if (!speechDetected) {
            speechDetected = true;
            hasSpeechRef.current = true;
            setListeningHint('Hearing command, Sathana... auto-sends on pause');
          }
          lastSoundAt = now;
        }

        // Visualize speech band (first 14 frequency bins cover ~0-6kHz)
        const bars = Array.from({ length: 7 }, (_, i) => {
          const val = freqArray[i * 2] || 0;
          return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
        });
        setMicLevels(bars);

        if (
          !autoStopped &&
          speechDetected &&
          now - startedAt > 650 &&
          now - lastSoundAt >= 900
        ) {
          autoStopped = true;
          setListeningHint('Command finished · sending...');
          stopRecording();
          return;
        }

        if (!autoStopped && !speechDetected && now - startedAt >= 8000) {
          autoStopped = true;
          stopRecording();
          return;
        }
      };

      const preferredMime =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';

      let recorder: MediaRecorder;
      try {
        recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const heardSpeech = hasSpeechRef.current;
        const aborted = abortRecordingRef.current;
        abortRecordingRef.current = false;
        cleanupRecordingResources();

        if (aborted) {
          return;
        }

        // Send if RMS triggered OR blob has enough encoded audio (>= 2000 bytes)
        if ((!heardSpeech && blob.size < 2000) || blob.size < 500) {
          setErrorMsg('No speech detected, Sathana. Tap the mic and speak your command.');
          return;
        }

        const { audioBase64, mimeType: finalMime } = await encodeAudioPayload(
          blob,
          mimeType
        );
        await sendToVoiceAgentRef.current({
          audioBase64,
          mimeType: finalMime,
          fromVoice: true,
        });
      };

      recorder.start(200);
      setIsRecording(true);
      updateBars();
      animFrameRef.current = window.setInterval(updateBars, 75);
    } catch {
      cleanupRecordingResources();
      setErrorMsg('Microphone permission was denied or unavailable. You can still type your command below, Sathana.');
    }
  }, [cleanupRecordingResources, stopPlayback, stopRecording, stopWakeListener]);

  useEffect(() => {
    startRecordingRef.current = startRecording;
  }, [startRecording]);

  const wakeAgentUp = useCallback(
    (trailingCommand?: string) => {
      playWakeChime();
      clearFollowUpTimer();
      setIsOpen(true);
      setErrorMsg('');
      if (!userToggledWakeOffRef.current) {
        setWakeWordEnabled(true);
      }

      const cleanedCommand = (trailingCommand || '').replace(/^[,\s.:;!?-]+/, '').trim();
      if (cleanedCommand.length >= 4) {
        setWakeBannerText(`Ready, Sathana · Running: "${cleanedCommand}"`);
        stopWakeListener();
        sendToVoiceAgentRef.current({ textQuery: cleanedCommand, fromVoice: true });
      } else {
        setWakeBannerText('Listening, Sathana — speak your command');
        setTimeout(() => {
          if (!isRecordingRef.current && !isProcessingRef.current) {
            startRecordingRef.current();
          }
        }, 120);
      }
    },
    [clearFollowUpTimer, stopWakeListener]
  );

  useEffect(() => {
    if (wakeSignal > lastWakeSignalRef.current) {
      lastWakeSignalRef.current = wakeSignal;
      wakeAgentUp();
    }
  }, [wakeSignal, wakeAgentUp]);

  // Continuous "Chitti" wake-word listener (SpeechRecognition primary, VAD+Gemini fallback)
  useEffect(() => {
    if (!wakeWordEnabled || isRecording || isSpeaking || isProcessing || isOpen) {
      stopWakeListener();
      return;
    }

    if (wakeMode === 'speech') {
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionConstructor;
        webkitSpeechRecognition?: SpeechRecognitionConstructor;
      };
      const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!SR) {
        setWakeMode('vad');
        return;
      }

      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language?.startsWith('en') ? navigator.language : 'en-US';

      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = (result[0]?.transcript || '').trim();
          if (!transcript) continue;

          const { matched, trailing } = matchChittiWake(transcript);

          if (matched) {
            const cleanTrailing = trailing.replace(/^[,\s.:;!?-]+/, '').trim();
            pendingWakeCommandRef.current = cleanTrailing;

            if (result.isFinal) {
              if (pendingWakeTimerRef.current !== null) {
                window.clearTimeout(pendingWakeTimerRef.current);
                pendingWakeTimerRef.current = null;
              }
              const now = Date.now();
              if (now - wakeCooldownRef.current > 1800) {
                wakeCooldownRef.current = now;
                wakeAgentUp(cleanTrailing || undefined);
              }
              break;
            } else {
              // Fast 350ms interim debounce so trailing command after "Chitti" triggers promptly
              if (pendingWakeTimerRef.current !== null) {
                window.clearTimeout(pendingWakeTimerRef.current);
              }
              pendingWakeTimerRef.current = window.setTimeout(() => {
                pendingWakeTimerRef.current = null;
                const now = Date.now();
                if (now - wakeCooldownRef.current > 1800) {
                  wakeCooldownRef.current = now;
                  wakeAgentUp(pendingWakeCommandRef.current || undefined);
                }
              }, 350);
            }
          }
        }
      };

      recognition.onerror = (ev) => {
        if (ev.error === 'not-allowed') {
          speechBlockedRef.current = true;
          setWakeWordEnabled(false);
          setErrorMsg('Microphone permission is required for "Chitti" wake-word standby.');
        } else if (ev.error === 'aborted') {
          abortedCountRef.current += 1;
          if (abortedCountRef.current >= 2) {
            speechBlockedRef.current = true;
            setWakeMode('vad');
          }
        } else if (
          ev.error === 'service-not-allowed' ||
          ev.error === 'network' ||
          ev.error === 'audio-capture'
        ) {
          speechBlockedRef.current = true;
          // Fall back automatically to local Audio-Energy + Gemini wake detection
          setWakeMode('vad');
        }
      };

      recognition.onend = () => {
        if (
          wakeWordEnabledRef.current &&
          !isRecordingRef.current &&
          !isSpeakingRef.current &&
          !isProcessingRef.current &&
          !isOpenRef.current
        ) {
          setTimeout(() => {
            setSpeechRestartToken((n) => n + 1);
          }, 300);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        // Fallback if Web Speech API fails to start cleanly
        setWakeMode('vad');
      }

      return () => {
        stopWakeListener();
      };
    }

    // Primary Pre-Roll Ring-Buffer VAD + Gemini wake-check mode (zero missed first syllables, works in all browsers & iframes)
    let cancelled = false;
    let localStream: MediaStream | null = null;
    let localCtx: AudioContext | null = null;
    let scriptNode: ScriptProcessorNode | null = null;
    let silentGain: GainNode | null = null;

    const startVadStandby = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setWakeMode('speech');
        return;
      }
      try {
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          localStream.getTracks().forEach((t) => t.stop());
          return;
        }
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        localCtx = new AudioCtx();
        if (localCtx.state === 'suspended') {
          await localCtx.resume().catch(() => {});
        }

        const source = localCtx.createMediaStreamSource(localStream);
        const sampleRate = localCtx.sampleRate || 48000;
        const bufferSize = 2048;
        // ~420ms rolling pre-roll buffer so the first "Ch-" of "Chitti" is always captured
        const maxPreRollBlocks = Math.max(4, Math.ceil((sampleRate * 0.42) / bufferSize));
        const preRollChunks: Float32Array[] = [];
        let activeChunks: Float32Array[] = [];
        let inSpeech = false;
        let burstStart = 0;
        let lastVoiceAt = 0;
        let checkingWake = false;

        scriptNode = localCtx.createScriptProcessor(bufferSize, 1, 1);
        silentGain = localCtx.createGain();
        silentGain.gain.value = 0;

        scriptNode.onaudioprocess = (event) => {
          if (cancelled || !wakeWordEnabledRef.current || isOpenRef.current) return;
          const input = event.inputBuffer.getChannelData(0);
          let sumSq = 0;
          for (let i = 0; i < input.length; i++) {
            sumSq += input[i] * input[i];
          }
          const rms = Math.sqrt(sumSq / Math.max(1, input.length)) * 100;
          const now = Date.now();
          const blockCopy = new Float32Array(input);

          if (!inSpeech) {
            preRollChunks.push(blockCopy);
            if (preRollChunks.length > maxPreRollBlocks) {
              preRollChunks.shift();
            }

            if (rms > 2.2 && !checkingWake && now - wakeCooldownRef.current > 1500) {
              inSpeech = true;
              burstStart = now;
              lastVoiceAt = now;
              activeChunks = [...preRollChunks, blockCopy];
            }
          } else {
            activeChunks.push(blockCopy);
            if (rms > 1.9) {
              lastVoiceAt = now;
            }

            if (now - lastVoiceAt > 550 || now - burstStart > 2800) {
              const captured = activeChunks;
              activeChunks = [];
              inSpeech = false;

              if (captured.length < 3) return;
              const wavBase64 = encodeFloat32To16kWavBase64(captured, sampleRate);
              checkingWake = true;
              fetch('/api/voice/wake-check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64: wavBase64,
                  mimeType: 'audio/wav',
                }),
              })
                .then(async (res) => {
                  if (!res.ok) return { detected: false };
                  const raw = await res.text();
                  return raw ? JSON.parse(raw) : { detected: false };
                })
                .then((data) => {
                  if (data.rateLimited) {
                    wakeCooldownRef.current = Date.now() + 30000;
                    if (!speechBlockedRef.current) {
                      const win = window as unknown as {
                        SpeechRecognition?: SpeechRecognitionConstructor;
                        webkitSpeechRecognition?: SpeechRecognitionConstructor;
                      };
                      if (win.SpeechRecognition || win.webkitSpeechRecognition) {
                        setWakeMode('speech');
                      }
                    }
                    return;
                  }
                  if (!cancelled && data.detected) {
                    wakeCooldownRef.current = Date.now();
                    wakeAgentUp(data.command || undefined);
                  }
                })
                .catch(() => {
                  // ignore transient wake check errors
                })
                .finally(() => {
                  checkingWake = false;
                });
            }
          }
        };

        source.connect(scriptNode);
        scriptNode.connect(silentGain);
        silentGain.connect(localCtx.destination);
      } catch {
        setWakeWordEnabled(false);
      }
    };

    startVadStandby();

    vadCleanupRef.current = () => {
      cancelled = true;
      if (scriptNode) {
        try {
          scriptNode.disconnect();
        } catch {
          // ignore
        }
        scriptNode.onaudioprocess = null;
      }
      if (silentGain) {
        try {
          silentGain.disconnect();
        } catch {
          // ignore
        }
      }
      if (localStream) localStream.getTracks().forEach((t) => t.stop());
      if (localCtx) localCtx.close().catch(() => {});
    };

    return () => {
      stopWakeListener();
    };
  }, [
    wakeWordEnabled,
    wakeMode,
    speechRestartToken,
    isRecording,
    isSpeaking,
    isProcessing,
    isOpen,
    stopWakeListener,
    wakeAgentUp,
  ]);

  // Keyboard shortcut Alt+C to wake Chitti anytime, Escape to sleep
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key.toLowerCase() === 'c' || e.key.toLowerCase() === 'b')) {
        e.preventDefault();
        wakeAgentUp();
      } else if (e.key === 'Escape' && isOpen) {
        stopPlayback();
        if (isRecording) {
          abortRecordingRef.current = true;
          stopRecording();
        }
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isRecording, stopPlayback, stopRecording, wakeAgentUp]);

  const handleCloseAgent = useCallback(() => {
    stopPlayback();
    if (isRecording) {
      abortRecordingRef.current = true;
      stopRecording();
    }
    setWakeBannerText('');
    setIsOpen(false);
  }, [isRecording, stopPlayback, stopRecording]);

  const handleToggleWakeWord = () => {
    setWakeWordEnabled((prev) => {
      const next = !prev;
      userToggledWakeOffRef.current = !next;
      return next;
    });
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed || isProcessing) return;
    setTextInput('');
    await sendToVoiceAgent({ textQuery: trimmed, fromVoice: false });
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#08182D]/45 backdrop-blur-md flex items-center justify-center p-4"
          onClick={handleCloseAgent}
          role="dialog"
          aria-modal="true"
          aria-label="Chitti Voice Dispatch Agent"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[85vh] bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#0C2340] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#133258] border border-[#E09F1F] flex items-center justify-center shrink-0">
                  <Mic className="w-5 h-5 text-[#E09F1F]" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold text-white truncate">
                    Chitti MCP · Executive Dispatch
                  </h2>
                  <p className="text-[11px] text-slate-300 truncate">
                    {wakeBannerText ||
                      `Standing by for you, Sathana · ${bookedTickets.length} ${bookedTickets.length === 1 ? 'order' : 'orders'} · ${selectedCorridor.origin}→${selectedCorridor.destination}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setContinuousDialogue((v) => !v)}
                  className={`px-2 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    continuousDialogue
                      ? 'bg-[#1b467a] text-[#E09F1F] border border-[#E09F1F]/50'
                      : 'bg-[#133258] text-slate-300 hover:text-white'
                  }`}
                  title="Automatically listen for Sathana's next reply after Chitti finishes speaking"
                >
                  {continuousDialogue ? 'Interactive Loop' : 'Single Turn'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleWakeWord}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    wakeWordEnabled
                      ? 'bg-[#E09F1F] text-[#0C2340]'
                      : 'bg-[#133258] text-slate-300 hover:text-white'
                  }`}
                  title='Toggle "Chitti" wake word'
                >
                  {wakeWordEnabled ? 'Wake On' : 'Wake Off'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (voiceOutputEnabled) stopPlayback();
                    setVoiceOutputEnabled((v) => !v);
                  }}
                  className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-[#133258] transition-colors cursor-pointer"
                  aria-label={voiceOutputEnabled ? 'Mute voice replies' : 'Enable voice replies'}
                  title={voiceOutputEnabled ? 'Mute voice replies' : 'Enable voice replies'}
                >
                  {voiceOutputEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#E09F1F]" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseAgent}
                  className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-[#133258] transition-colors cursor-pointer"
                  aria-label="Sleep Chitti voice assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Orders Context Bar */}
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#0C2340] font-medium truncate">
                <Ticket className="w-3.5 h-3.5 text-[#D99B1C] shrink-0" />
                {bookedTickets.length > 0 ? (
                  <span className="truncate">
                    Latest order: <strong className="font-mono">{bookedTickets[0].id}</strong> ({bookedTickets[0].originCode}→{bookedTickets[0].destinationCode} · {bookedTickets[0].departureTime})
                  </span>
                ) : (
                  <span>No flight tickets ordered yet</span>
                )}
              </div>
              {isSpeaking && (
                <button
                  type="button"
                  onClick={stopPlayback}
                  className="text-[11px] font-semibold text-[#D99B1C] hover:text-[#0C2340] whitespace-nowrap cursor-pointer"
                >
                  Stop Voice
                </button>
              )}
            </div>

            {/* Transcript / Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white min-h-[240px]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0C2340] text-white'
                        : 'bg-[#F8FAFC] border border-slate-200 text-[#0C2340]'
                    }`}
                  >
                    {msg.role === 'user' && msg.source === 'voice' && (
                      <p className="text-[10px] font-mono text-[#E09F1F] mb-1">
                        Sathana Voice Command · {msg.timestamp}
                      </p>
                    )}
                    {msg.role === 'assistant' && msg.toolTrace && msg.toolTrace.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {msg.toolTrace.map((trace, idx) => (
                          <span
                            key={`${msg.id}-mcp-${idx}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-[#0C2340]"
                          >
                            <span className="text-[#D99B1C] font-bold">MCP</span>
                            <span>{trace.toolName}</span>
                            <span className="text-slate-400">· {trace.detail}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    <p>{msg.text}</p>
                    {msg.role === 'assistant' && msg.id !== 'welcome' && (
                      <div className="mt-2 pt-1.5 border-t border-slate-200/80 flex items-center justify-between gap-3">
                        <span className="text-[10px] font-mono text-slate-400">
                          {msg.timestamp}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            playAssistantAudio(
                              msg.text,
                              msg.audioBase64,
                              msg.audioMimeType
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0C2340] hover:text-[#D99B1C] cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Play Voice</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isProcessing && (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D99B1C]" />
                  <span>Executing MCP dispatch tools for Sathana...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="mx-4 mb-2 flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick Action Suggestions */}
            <div className="px-4 py-2 border-t border-slate-100 bg-[#F8FAFC] flex items-center gap-1.5 overflow-x-auto">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isProcessing || isRecording}
                  onClick={() => sendToVoiceAgent({ textQuery: prompt })}
                  className="px-2.5 py-1 text-[11px] font-medium text-[#0C2340] bg-white border border-slate-200 hover:border-[#E09F1F] rounded-md whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Voice Microphone + Text Input Footer */}
            <div className="p-3.5 border-t border-slate-200 bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                {isRecording ? (
                  <div className="flex-1 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        hasSpeechRef.current = true;
                        stopRecording();
                      }}
                      className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Send Now</span>
                      <span className="flex items-center gap-0.5 h-5" aria-hidden="true">
                        {micLevels.map((lvl, idx) => (
                          <span
                            key={idx}
                            className="w-1 bg-white/90 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(20, lvl)}%` }}
                          />
                        ))}
                      </span>
                    </button>
                    <p className="text-[11px] text-center text-slate-500">
                      {listeningHint}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={startRecording}
                    className="flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-md bg-[#E09F1F] hover:bg-[#c48412] text-[#0C2340] hover:text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing Voice...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Tap to Speak</span>
                      </>
                    )}
                  </button>
                )}

                {!isRecording && isSpeaking && (
                  <button
                    type="button"
                    onClick={stopPlayback}
                    className="h-11 px-3 rounded-md border border-slate-300 text-xs font-semibold text-[#0C2340] hover:bg-slate-50 cursor-pointer"
                    aria-label="Mute playback"
                  >
                    <MicOff className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Text Question Fallback Input */}
              <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder='Speak or type a command for Chitti, Sathana (Alt+C or say "Chitti")...'
                  disabled={isProcessing || isRecording}
                  className="flex-1 h-9 px-3 text-xs border border-slate-300 rounded-md focus:outline-2 focus:outline-[#E09F1F] disabled:bg-slate-50"
                />
                <button
                  type="submit"
                  disabled={!textInput.trim() || isProcessing || isRecording}
                  className="h-9 px-3 rounded-md bg-[#0C2340] hover:bg-[#133258] text-white disabled:opacity-40 cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </aside>
        </div>
  );
};
