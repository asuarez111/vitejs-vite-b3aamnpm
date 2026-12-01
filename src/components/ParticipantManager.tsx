import { useState, type FC, type FormEvent } from 'react';
import { UserPlus, Trash2, Gift, Ban, Users, ShieldAlert } from 'lucide-react';
import type { Participant, ExclusionRule } from '../types/secretSanta';

interface Props {
  participants: Participant[];
  exclusions: ExclusionRule[];
  onAddParticipant: (p: Participant) => void;
  onRemoveParticipant: (id: string) => void;
  onToggleExclusion: (giverId: string, excludedReceiverId: string) => void;
}

export const ParticipantManager: FC<Props> = ({
  participants,
  exclusions,
  onAddParticipant,
  onRemoveParticipant,
  onToggleExclusion,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [wish1, setWish1] = useState('');
  const [wish2, setWish2] = useState('');
  const [wish3, setWish3] = useState('');
  const [selectedGiverForRule, setSelectedGiverForRule] = useState('');
  const [selectedBlockedForRule, setSelectedBlockedForRule] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const wishes = [wish1, wish2, wish3].map((w) => w.trim()).filter(Boolean);

    onAddParticipant({
      id: crypto.randomUUID(),
      name: name.trim(),
      contact: contact.trim() || undefined,
      wishes,
    });

    setName('');
    setContact('');
    setWish1('');
    setWish2('');
    setWish3('');
  };

  const handleAddExclusion = () => {
    if (
      !selectedGiverForRule ||
      !selectedBlockedForRule ||
      selectedGiverForRule === selectedBlockedForRule
    ) {
      return;
    }
    onToggleExclusion(selectedGiverForRule, selectedBlockedForRule);
    setSelectedBlockedForRule('');
  };

  const getParticipantName = (id: string) =>
    participants.find((p) => p.id === id)?.name || 'Desconocido';

  return (
    <div className="space-y-6">
      <section className="bg-white/95 rounded-3xl shadow-sm border border-rose-100/90 p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                2. Participantes
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Agrega al menos 3 personas con sus ideas de regalo
              </p>
            </div>
          </div>

          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            {participants.length} {participants.length === 1 ? 'persona' : 'personas'}
          </span>
        </div>

        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Camila Soto"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                WhatsApp o Correo (Opcional)
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Ej. +56912345678"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 transition"
              />
            </div>
          </div>

          <div className="bg-rose-50/50 border border-rose-100/80 rounded-2xl p-4 space-y-2.5">
            <label className="block text-xs font-bold text-rose-900 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-rose-500" />
              Lista de deseos / Pistas de regalo (hasta 3 ideas)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={wish1}
                onChange={(e) => setWish1(e.target.value)}
                placeholder="Idea 1: Libro ciencia ficción"
                className="rounded-xl border border-white bg-white px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-rose-400/50"
              />
              <input
                type="text"
                value={wish2}
                onChange={(e) => setWish2(e.target.value)}
                placeholder="Idea 2: Café en grano"
                className="rounded-xl border border-white bg-white px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-rose-400/50"
              />
              <input
                type="text"
                value={wish3}
                onChange={(e) => setWish3(e.target.value)}
                placeholder="Idea 3: Taza térmica"
                className="rounded-xl border border-white bg-white px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-rose-400/50"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-sm transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Agregar Participante
          </button>
        </form>

        {participants.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {participants.map((p, index) => (
              <div
                key={p.id}
                className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200/80 hover:border-rose-200 transition"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <span className="font-bold text-sm text-slate-800 truncate">
                      {p.name}
                    </span>
                    {p.contact && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {p.contact}
                      </span>
                    )}
                  </div>
                  {p.wishes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pl-8">
                      {p.wishes.map((w, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-[11px] font-medium bg-rose-50 border border-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full"
                        >
                          🎁 {w}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic pl-8">
                      Sin lista de deseos
                    </p>
                  )}
                </div>
                <button
                  onClick={() => onRemoveParticipant(p.id)}
                  title="Eliminar participante"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {participants.length >= 3 && (
        <section className="bg-white/95 rounded-3xl shadow-sm border border-amber-200/80 p-6 sm:p-7">
          <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                3. Restricciones de Sorteo (Opcional)
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Evita que parejas o familiares directos se regalen entre sí
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={selectedGiverForRule}
              onChange={(e) => setSelectedGiverForRule(e.target.value)}
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              <option value="">Quien regala...</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <span className="self-center text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
              NO regala a
            </span>

            <select
              value={selectedBlockedForRule}
              onChange={(e) => setSelectedBlockedForRule(e.target.value)}
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              <option value="">Seleccionar persona...</option>
              {participants
                .filter((p) => p.id !== selectedGiverForRule)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>

            <button
              type="button"
              onClick={handleAddExclusion}
              className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2.5 rounded-2xl shadow-sm transition cursor-pointer"
            >
              Bloquear
            </button>
          </div>

          {exclusions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {exclusions.map((rule) => (
                <span
                  key={`${rule.giverId}-${rule.excludedReceiverId}`}
                  className="inline-flex items-center gap-1.5 text-xs bg-amber-50 text-amber-900 border border-amber-200 px-3.5 py-1.5 rounded-full shadow-2xs"
                >
                  <Ban className="w-3.5 h-3.5 text-amber-600" />
                  <strong>{getParticipantName(rule.giverId)}</strong> →{' '}
                  <strong>{getParticipantName(rule.excludedReceiverId)}</strong>
                  <button
                    onClick={() =>
                      onToggleExclusion(rule.giverId, rule.excludedReceiverId)
                    }
                    className="ml-1 text-amber-600 hover:text-amber-950 font-bold cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};