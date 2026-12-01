import { useState, type FC } from 'react';
import {
  Check,
  Copy,
  EyeOff,
  RotateCcw,
  Send,
  ExternalLink,
} from 'lucide-react';
import type {
  DrawAssignment,
  EventConfig,
  Participant,
  TokenPayload,
} from '../types/secretSanta';
import { encodeParticipantToken } from '../utils/tokenCodec';

interface Props {
  event: EventConfig;
  participants: Participant[];
  assignments: DrawAssignment[];
  onResetDraw: () => void;
}

export const OrganizerDashboard: FC<Props> = ({
  event,
  participants,
  assignments,
  onResetDraw,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const buildParticipantLink = (participant: Participant): string => {
    const assignment = assignments.find((a) => a.giverId === participant.id);
    const receiver = participants.find((p) => p.id === assignment?.receiverId);

    if (!assignment || !receiver) return window.location.origin;

    const payload: TokenPayload = {
      event,
      me: participant,
      myReceiver: receiver,
      receiverInboxKey: `inbox_${event.id}_${participant.id}`,
      giverThreadKey: `thread_${event.id}_${participant.id}_to_${receiver.id}`,
    };

    const token = encodeParticipantToken(payload);
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    return `${baseUrl}?token=${token}`;
  };

  const handleCopy = async (participant: Participant) => {
    const url = buildParticipantLink(participant);
    await navigator.clipboard.writeText(url);
    setCopiedId(participant.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleWhatsAppShare = (participant: Participant) => {
    const url = buildParticipantLink(participant);
    const message =
      `🎁 ¡Hola ${participant.name}! Ya hicimos el sorteo de *${event.name}*.\n\n` +
      `Abre tu enlace secreto para descubrir a quién te tocó regalar y revisar tu buzón anónimo:\n${url}\n\n` +
      `🤫 _(No compartas este enlace con nadie)_`;

    const phone = participant.contact?.replace(/\D/g, '') || '';
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
            <EyeOff className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              ¡Sorteo Realizado con Éxito!
            </h2>
            <p className="text-sm text-slate-500">
              Los resultados están ocultos para evitar spoilers. Comparte cada enlace privado con su dueño.
            </p>
          </div>
        </div>

        <button
          onClick={onResetDraw}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 px-3.5 py-2 rounded-xl transition cursor-pointer self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Rehacer sorteo
        </button>
      </div>

      <div className="space-y-3">
        {participants.map((p) => {
          const personalUrl = buildParticipantLink(p);
          const isCopied = copiedId === p.id;

          return (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
            >
              <div>
                <p className="font-bold text-slate-800">{p.name}</p>
                <p className="text-xs text-slate-400">
                  Enlace encriptado listo para enviar
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleCopy(p)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition cursor-pointer ${
                    isCopied
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar enlace
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleWhatsAppShare(p)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  WhatsApp
                </button>

                <a
                  href={personalUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Abrir mi enlace (solo si eres tú)"
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 px-2.5 py-2 rounded-xl hover:bg-rose-50 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Abrir
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};