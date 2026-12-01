import type { FC } from 'react';
import { Gift, Calendar, MapPin, DollarSign, Sparkles, Eye } from 'lucide-react';
import type { TokenPayload } from '../types/secretSanta';
import { AnonymousMailbox } from './AnonymousMailbox';

interface Props {
  payload: TokenPayload;
  isRevealed: boolean;
  onReveal: () => void;
}

export const RevealCard: FC<Props> = ({
  payload,
  isRevealed,
  onReveal,
}) => {
  const { event, me, myReceiver } = payload;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 text-center space-y-3">
        <span className="inline-block text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700 px-3 py-1 rounded-full">
          {event.name}
        </span>
        <h1 className="text-2xl font-extrabold text-slate-800">
          ¡Hola, {me.name}! 👋
        </h1>
        <p className="text-sm text-slate-500">
          Este es tu pase privado para el intercambio de regalos.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-xs text-slate-600">
          {event.budget && (
            <div className="flex items-center justify-center gap-1.5 bg-slate-50 py-2 px-3 rounded-xl">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                Presupuesto: <strong>{event.currency}{event.budget}</strong>
              </span>
            </div>
          )}
          {event.date && (
            <div className="flex items-center justify-center gap-1.5 bg-slate-50 py-2 px-3 rounded-xl">
              <Calendar className="w-3.5 h-3.5 text-rose-600" />
              <span>{event.date}</span>
            </div>
          )}
          {event.location && (
            <div className="flex items-center justify-center gap-1.5 bg-slate-50 py-2 px-3 rounded-xl">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
        </div>

        {event.rules && (
          <p className="text-xs text-slate-500 bg-amber-50/70 border border-amber-100 rounded-xl p-2.5">
            📌 <strong>Reglas:</strong> {event.rules}
          </p>
        )}
      </div>

      {!isRevealed ? (
        <div className="bg-gradient-to-br from-rose-600 via-rose-500 to-amber-500 rounded-3xl p-8 text-center text-white shadow-lg space-y-5">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto">
            <Gift className="w-9 h-9 text-white animate-bounce" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold">Tu Amigo Secreto está listo</h2>
            <p className="text-xs text-rose-100 max-w-xs mx-auto">
              Asegúrate de que nadie esté mirando tu pantalla antes de abrir el sobre.
            </p>
          </div>
          <button
            onClick={onReveal}
            className="inline-flex items-center gap-2 bg-white text-rose-600 hover:bg-rose-50 font-bold text-sm px-6 py-3.5 rounded-2xl shadow-md transition transform hover:scale-105 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Descubrir mi Amigo Secreto
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-7 text-white shadow-lg space-y-5 transition-all">
          <div className="flex items-center justify-center gap-1.5 text-emerald-200 text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            Te toca regalarle a
          </div>

          <div className="text-center py-2">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              {myReceiver.name}
            </h2>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
              <Gift className="w-4 h-4" />
              Sus ideas de regalo:
            </p>
            {myReceiver.wishes.length > 0 ? (
              <ul className="space-y-1.5 text-sm">
                {myReceiver.wishes.map((wish, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-white/20 text-xs flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span>{wish}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-100 italic">
                No dejó pistas escritas. ¡Usa el buzón anónimo de abajo para preguntarle!
              </p>
            )}
          </div>
        </div>
      )}

      <AnonymousMailbox payload={payload} isRevealed={isRevealed} />
    </div>
  );
};