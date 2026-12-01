import { useEffect, useState, useCallback, type FC, type FormEvent } from 'react';
import {
  HelpCircle,
  Inbox,
  Send,
  CheckCircle2,
  Clock,
  Sparkles,
  Lock,
} from 'lucide-react';
import type { AnonymousQuestion, TokenPayload } from '../types/secretSanta';
import { messageService } from '../services/messageService';

interface Props {
  payload: TokenPayload;
  isRevealed: boolean;
}

const QUICK_QUESTIONS = [
  '¿Qué talla de polera o polerón usas?',
  '¿Prefieres algo dulce, salado o algún brebaje?',
  '¿Hay algún color o estilo que evites?',
  '¿Tienes alguna alergia o restricción alimentaria?',
];

export const AnonymousMailbox: FC<Props> = ({ payload, isRevealed }) => {
  const [activeTab, setActiveTab] = useState<'ask' | 'inbox'>('inbox');
  const [sentQuestions, setSentQuestions] = useState<AnonymousQuestion[]>([]);
  const [receivedQuestions, setReceivedQuestions] = useState<AnonymousQuestion[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    const [sent, received] = await Promise.all([
      messageService.getSentQuestions(payload.event.id, payload.giverThreadKey),
      messageService.getReceivedQuestions(payload.event.id, payload.me.id),
    ]);
    setSentQuestions(sent);
    setReceivedQuestions(received);
  }, [payload]);

  useEffect(() => {
    loadMessages();
    window.addEventListener('secret-santa-messages-updated', loadMessages);
    window.addEventListener('storage', loadMessages);
    return () => {
      window.removeEventListener('secret-santa-messages-updated', loadMessages);
      window.removeEventListener('storage', loadMessages);
    };
  }, [loadMessages]);

  useEffect(() => {
    if (isRevealed) {
      setActiveTab('ask');
    }
  }, [isRevealed]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleSendQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    await messageService.askQuestion(
      payload.event.id,
      payload.myReceiver.id,
      payload.giverThreadKey,
      newQuestion
    );
    setNewQuestion('');
    await loadMessages();
    showToast('Pregunta anónima enviada');
  };

  const handleSendAnswer = async (questionId: string) => {
    const answer = draftAnswers[questionId];
    if (!answer || !answer.trim()) return;

    await messageService.answerQuestion(questionId, answer);
    setDraftAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    await loadMessages();
    showToast('Respuesta enviada a tu Amigo Secreto');
  };

  const pendingCount = receivedQuestions.filter((q) => q.status === 'pending').length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-900 text-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/20 text-rose-300 rounded-xl">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Buzón Anónimo</h3>
              <p className="text-xs text-slate-400">
                Identidades 100% protegidas entre quien regala y quien recibe
              </p>
            </div>
          </div>
          {pendingCount > 0 && (
            <span className="bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">
              {pendingCount} sin responder
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('ask')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'ask'
                ? 'bg-white text-slate-900 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Preguntar ({sentQuestions.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'inbox'
                ? 'bg-white text-slate-900 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            Mis Preguntas Recibidas
            {pendingCount > 0 && (
              <span className="ml-1 bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {feedback}
        </div>
      )}

      {activeTab === 'ask' && (
        <div className="p-5 space-y-5">
          {!isRevealed ? (
            <div className="text-center py-8 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-sm font-medium text-slate-700">
                Primero descubre tu tarjeta arriba para saber a quién hacerle preguntas.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-3.5">
                <p className="text-xs text-rose-800">
                  Estás escribiendo anónimamente a{' '}
                  <strong>{payload.myReceiver.name}</strong>. Nunca sabrá que fuiste tú.
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setNewQuestion(q)}
                      className="text-xs bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-800 px-2.5 py-1.5 rounded-lg transition text-left cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendQuestion} className="flex gap-2">
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Escribe una pregunta anónima..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  disabled={!newQuestion.trim()}
                  className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Enviar
                </button>
              </form>

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Historial con {payload.myReceiver.name}
                </h4>

                {sentQuestions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Aún no has enviado preguntas anónimas.
                  </p>
                ) : (
                  sentQuestions.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-slate-800">
                          Tú: "{item.questionText}"
                        </p>
                        {item.status === 'answered' ? (
                          <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Respondida
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" /> Pendiente
                          </span>
                        )}
                      </div>

                      {item.answerText && (
                        <div className="pl-3 border-l-2 border-emerald-400 text-sm text-slate-700 bg-white p-2.5 rounded-r-lg">
                          <span className="text-xs font-bold text-emerald-700 block">
                            Respuesta de {payload.myReceiver.name}:
                          </span>
                          {item.answerText}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'inbox' && (
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-500">
            Aquí aparecen las preguntas que te hace tu Amigo Secreto para acertar con tu regalo. Su identidad y hora de envío están ocultas.
          </p>

          {receivedQuestions.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-sm text-slate-500">
                Tu Amigo Secreto aún no te ha enviado preguntas.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {receivedQuestions.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    item.status === 'pending'
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-slate-50 border-slate-200/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                      Pregunta Anónima #{idx + 1}
                    </span>
                    {item.status === 'pending' ? (
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        Pendiente de respuesta
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Respondida
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-slate-800">
                    "{item.questionText}"
                  </p>

                  {item.status === 'answered' && item.answerText ? (
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-sm text-slate-700">
                      <span className="text-xs font-semibold text-slate-400 block mb-0.5">
                        Tu respuesta:
                      </span>
                      {item.answerText}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draftAnswers[item.id] || ''}
                        onChange={(e) =>
                          setDraftAnswers((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="Escribe tu respuesta aquí..."
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendAnswer(item.id)}
                        disabled={!draftAnswers[item.id]?.trim()}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
                      >
                        Responder
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};