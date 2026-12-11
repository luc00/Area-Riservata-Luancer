import React, { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { AgendaEvent, AgendaEventType } from '../types/agency';

interface AgendaViewProps {
  events: AgendaEvent[];
  onToggleEvent: (eventId: string) => void;
  onAddEvent: (event: AgendaEvent) => void;
}

const EVENT_TYPE_LABELS: Record<AgendaEventType, string> = {
  call_conoscitiva: 'Call conoscitiva',
  scadenza: 'Scadenza',
  consegna: 'Consegna',
};

const EVENT_TYPE_STYLE: Record<AgendaEventType, string> = {
  call_conoscitiva: 'bg-[#111111] text-white',
  scadenza: 'bg-[#F5EEDB] text-[#6E5211] border border-[#D7C38A]',
  consegna: 'bg-[#E3ECE3] text-[#2F4A2D] border border-[#AEC4AE]',
};

export const AgendaView: React.FC<AgendaViewProps> = ({
  events,
  onToggleEvent,
  onAddEvent,
}) => {
  const [filterType, setFilterType] = useState<'tutti' | AgendaEventType>('tutti');
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('16:30');
  const [type, setType] = useState<AgendaEventType>('call_conoscitiva');

  const sortedEvents = useMemo(() => {
    return [...events]
      .filter((ev) => (filterType === 'tutti' ? true : ev.type === filterType))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [events, filterType]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientName.trim()) return;
    onAddEvent({
      id: `agd_${Date.now()}`,
      title: title.trim(),
      clientName: clientName.trim(),
      date,
      time,
      type,
      completed: false,
    });
    setTitle('');
    setClientName('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
            AGENDA SETTIMANALE
          </h1>
          <p className="text-sm text-[#4A4E48] mt-1">
            Call conoscitive, revisioni intermedie e consegne previste.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showAddForm ? 'Chiudi modulo' : 'Nuovo appuntamento'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="agd-title"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Titolo Appuntamento
              </label>
              <input
                id="agd-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Call briefing sito"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] rounded-[3px] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="agd-client"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Cliente
              </label>
              <input
                id="agd-client"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome cliente"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] rounded-[3px] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="agd-date"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Data
              </label>
              <input
                id="agd-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] rounded-[3px] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label
                htmlFor="agd-time"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Ora
              </label>
              <input
                id="agd-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] rounded-[3px] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label
                htmlFor="agd-type"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Tipologia
              </label>
              <select
                id="agd-type"
                value={type}
                onChange={(e) => setType(e.target.value as AgendaEventType)}
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] rounded-[3px] text-sm"
              >
                <option value="call_conoscitiva">Call conoscitiva</option>
                <option value="scadenza">Scadenza</option>
                <option value="consegna">Consegna</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] cursor-pointer"
          >
            Aggiungi in Agenda
          </button>
        </form>
      )}

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'tutti', label: 'Tutti' },
            { id: 'call_conoscitiva', label: 'Call conoscitive' },
            { id: 'scadenza', label: 'Scadenze' },
            { id: 'consegna', label: 'Consegne' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilterType(item.id)}
            className={`min-h-[38px] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] border whitespace-nowrap shrink-0 cursor-pointer ${
              filterType === item.id
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-[#FAFBF9] text-[#4A4E48] border-[#D0D3CE]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sortedEvents.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm font-medium text-[#111111]">Nessun appuntamento in agenda.</p>
          <p className="text-xs text-[#5B6059] mt-1">
            Aggiungi una call conoscitiva, scadenza o consegna dal pulsante in alto.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5" data-testid="agenda-list">
          {sortedEvents.map((ev) => (
            <div
              key={ev.id}
              className={`bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 flex items-start gap-3 transition-opacity ${
                ev.completed ? 'opacity-65' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleEvent(ev.id)}
                aria-label={`Segna "${ev.title}" come ${ev.completed ? 'da fare' : 'completato'}`}
                className={`min-h-[44px] min-w-[44px] flex items-center justify-center border rounded-[3px] shrink-0 cursor-pointer transition-colors ${
                  ev.completed
                    ? 'bg-[#5F745C] border-[#5F745C] text-white'
                    : 'bg-white border-[#D0D3CE] hover:border-[#111111] text-transparent'
                }`}
              >
                <Check className="w-4 h-4" />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#111111]">
                    {ev.date} &middot; {ev.time}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[2px] ${
                      EVENT_TYPE_STYLE[ev.type]
                    }`}
                  >
                    {EVENT_TYPE_LABELS[ev.type]}
                  </span>
                </div>
                <h2
                  className={`mt-1 text-sm font-semibold text-[#111111] ${
                    ev.completed ? 'line-through' : ''
                  }`}
                >
                  {ev.title}
                </h2>
                <p className="text-xs text-[#5B6059] mt-0.5">{ev.clientName}</p>
                {ev.notes && <p className="text-xs text-[#3A3D39] mt-1.5">{ev.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
