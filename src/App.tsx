import { useEffect, useState } from 'react';
import { Gift, Shuffle, AlertCircle, PlusCircle, Sparkles } from 'lucide-react';
import type {
  DrawAssignment,
  EventConfig,
  ExclusionRule,
  Participant,
  TokenPayload,
} from './types/secretSanta';
import { generateSecretSantaDraw } from './utils/drawAlgorithm';
import { decodeParticipantToken } from './utils/tokenCodec';
import { EventSetupForm } from './components/EventSetupForm';
import { ParticipantManager } from './components/ParticipantManager';
import { OrganizerDashboard } from './components/OrganizerDashboard';
import { RevealCard } from './components/RevealCard';

const STORAGE_STATE_KEY = 'secret_santa_organizer_state_v1';

const defaultEvent: EventConfig = {
  id: crypto.randomUUID(),
  name: 'Amigo Secreto 2026',
  budget: '15.000',
  currency: '$',
  date: '',
  location: '',
  rules: '',
};

export function App() {
  const [tokenPayload, setTokenPayload] = useState<TokenPayload | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const [event, setEvent] = useState<EventConfig>(defaultEvent);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [exclusions, setExclusions] = useState<ExclusionRule[]>([]);
  const [assignments, setAssignments] = useState<DrawAssignment[] | null>(null);
  const [drawError, setDrawError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      const decoded = decodeParticipantToken(token);
      if (decoded) {
        setTokenPayload(decoded);
        return;
      }
    }

    const saved = localStorage.getItem(STORAGE_STATE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.event) setEvent(parsed.event);
        if (parsed.participants) setParticipants(parsed.participants);
        if (parsed.exclusions) setExclusions(parsed.exclusions);
        if (parsed.assignments) setAssignments(parsed.assignments);
      } catch {
        // Ignorar estado corrupto
      }
    }
  }, []);

  useEffect(() => {
    if (!tokenPayload) {
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({ event, participants, exclusions, assignments })
      );
    }
  }, [event, participants, exclusions, assignments, tokenPayload]);

  const handleAddParticipant = (p: Participant) => {
    setParticipants((prev) => [...prev, p]);
    setDrawError(null);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setExclusions((prev) =>
      prev.filter((r) => r.giverId !== id && r.excludedReceiverId !== id)
    );
    setDrawError(null);
  };

  const handleToggleExclusion = (giverId: string, excludedReceiverId: string) => {
    setExclusions((prev) => {
      const exists = prev.some(
        (r) => r.giverId === giverId && r.excludedReceiverId === excludedReceiverId
      );
      if (exists) {
        return prev.filter(
          (r) =>
            !(r.giverId === giverId && r.excludedReceiverId === excludedReceiverId)
        );
      }
      return [...prev, { giverId, excludedReceiverId }];
    });
    setDrawError(null);
  };

  const handleRunDraw = () => {
    if (!event.name.trim()) {
      setDrawError('Por favor ingresa un nombre para el evento.');
      return;
    }

    const result = generateSecretSantaDraw(participants, exclusions);
    if (!result.success) {
      setDrawError(result.error || 'No se pudo completar el sorteo.');
      return;
    }

    setDrawError(null);
    setAssignments(result.assignments);
  };

  const handleNewEvent = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setTokenPayload(null);
    setIsRevealed(false);
    setEvent({ ...defaultEvent, id: crypto.randomUUID() });
    setParticipants([]);
    setExclusions([]);
    setAssignments(null);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-100/70 via-amber-50/50 to-slate-100 text-slate-800 pb-20">
      <header className="bg-white/85 backdrop-blur-md border-b border-rose-100/80 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-600 to-pink-600 text-white flex items-center justify-center shadow-sm">
              <Gift className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-black text-lg tracking-tight text-slate-900">
                Amigo<span className="text-rose-600">Secreto</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 ml-2 text-[11px] font-semibold bg-rose-50 text-rose-600 border border-rose-200/70 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Sorteo & Buzón
              </span>
            </div>
          </div>

          {tokenPayload && (
            <button
              onClick={handleNewEvent}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Crear mi propio sorteo
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8">
        {tokenPayload ? (
          <RevealCard
            payload={tokenPayload}
            isRevealed={isRevealed}
            onReveal={() => setIsRevealed(true)}
          />
        ) : assignments ? (
          <OrganizerDashboard
            event={event}
            participants={participants}
            assignments={assignments}
            onResetDraw={() => setAssignments(null)}
          />
        ) : (
          <div className="space-y-6">
            <EventSetupForm config={event} onChange={setEvent} />

            <ParticipantManager
              participants={participants}
              exclusions={exclusions}
              onAddParticipant={handleAddParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onToggleExclusion={handleToggleExclusion}
            />

            {drawError && (
              <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm shadow-2xs">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{drawError}</span>
              </div>
            )}

            <button
              onClick={handleRunDraw}
              disabled={participants.length < 3}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 disabled:from-slate-300 disabled:to-slate-300 text-white font-bold text-base shadow-md hover:shadow-lg disabled:shadow-none transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Shuffle className="w-5 h-5" />
              Realizar Sorteo ({participants.length} participantes)
            </button>

            {participants.length < 3 && (
              <p className="text-center text-xs text-slate-500">
                Agrega al menos {3 - participants.length}{' '}
                {3 - participants.length === 1 ? 'participante más' : 'participantes más'} para habilitar el sorteo.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;