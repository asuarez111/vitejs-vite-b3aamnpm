import type { FC } from 'react';
import { Calendar, DollarSign, MapPin, ScrollText, Sparkles } from 'lucide-react';
import type { EventConfig } from '../types/secretSanta';

interface Props {
  config: EventConfig;
  onChange: (updated: EventConfig) => void;
}

export const EventSetupForm: FC<Props> = ({ config, onChange }) => {
  const handleChange = (field: keyof EventConfig, value: string) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <section className="bg-white/95 rounded-3xl shadow-sm border border-rose-100/90 p-6 sm:p-7 space-y-6">
      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            1. Datos del Intercambio
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Define las reglas básicas para todos los participantes
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nombre del Grupo o Evento *
          </label>
          <input
            type="text"
            value={config.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ej. Navidad Familia Suárez 2026"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Presupuesto Sugerido
          </label>
          <div className="flex gap-2">
            <select
              value={config.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
            >
              <option value="$">$ (CLP/USD/MXN)</option>
              <option value="€">€ (EUR)</option>
              <option value="S/">S/ (PEN)</option>
            </select>
            <div className="relative flex-1">
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={config.budget}
                onChange={(e) => handleChange('budget', e.target.value)}
                placeholder="Ej. 15.000"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white pl-9 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Fecha del Intercambio
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="date"
              value={config.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Lugar o Modalidad
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={config.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Ej. Quincho edificio / Cena de equipo"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white pl-10 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Notas o Reglas Adicionales
          </label>
          <div className="relative">
            <ScrollText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <textarea
              rows={2}
              value={config.rules}
              onChange={(e) => handleChange('rules', e.target.value)}
              placeholder="Ej. Incluir tarjeta dedicatoria. No regalar dinero en efectivo."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white pl-10 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-400 transition"
            />
          </div>
        </div>
      </div>
    </section>
  );
};