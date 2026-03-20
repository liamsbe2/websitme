'use client';
import { useState } from 'react';
import type { Contact, PipelineStage } from '@/types';
import { StatusBadge } from './StatusBadge';

const COLUMNS: { id: PipelineStage; label: string; color: string }[] = [
  { id: 'new', label: 'New Lead', color: 'border-slate-300' },
  { id: 'contacted', label: 'Contacted', color: 'border-blue-300' },
  { id: 'interested', label: 'Interested', color: 'border-purple-300' },
  { id: 'meeting', label: 'Meeting Booked', color: 'border-orange-300' },
  { id: 'won', label: 'Won ✓', color: 'border-green-400' },
  { id: 'lost', label: 'Lost', color: 'border-red-300' },
];

interface Props {
  contacts: Contact[];
  onUpdate: () => void;
}

export function KanbanBoard({ contacts, onUpdate }: Props) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [generatingProposal, setGeneratingProposal] = useState<number | null>(null);

  async function moveCard(contactId: number, stage: PipelineStage) {
    await fetch('/api/pipeline', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: contactId, crm_stage: stage }),
    });
    onUpdate();
  }

  async function generateProposal(contact: Contact) {
    setGeneratingProposal(contact.id);
    try {
      const res = await fetch('/api/proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId: contact.id }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proposal-${contact.name.replace(/\s+/g, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setGeneratingProposal(null);
    }
  }

  const stats = {
    interested: contacts.filter((c) => c.crm_stage === 'interested').length,
    meeting: contacts.filter((c) => c.crm_stage === 'meeting').length,
    won: contacts.filter((c) => c.crm_stage === 'won').length,
  };

  return (
    <div>
      <div className="flex gap-4 mb-4 text-sm">
        <span className="text-purple-600 font-medium">👀 {stats.interested} Interested</span>
        <span className="text-orange-600 font-medium">📅 {stats.meeting} Meeting Booked</span>
        <span className="text-green-600 font-medium">🏆 {stats.won} Won</span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const cards = contacts.filter((c) => c.crm_stage === col.id);
          return (
            <div
              key={col.id}
              className={`flex-shrink-0 w-64 bg-gray-50 rounded-xl border-t-4 ${col.color} p-3`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging !== null) moveCard(dragging, col.id);
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-700 text-sm">{col.label}</h3>
                <span className="text-xs bg-white border border-gray-200 text-gray-500 rounded-full w-5 h-5 flex items-center justify-center font-medium">{cards.length}</span>
              </div>

              <div className="space-y-2 min-h-[80px]">
                {cards.map((contact) => (
                  <div
                    key={contact.id}
                    draggable
                    onDragStart={() => setDragging(contact.id)}
                    onDragEnd={() => setDragging(null)}
                    className={`bg-white rounded-lg border border-gray-200 p-3 cursor-grab active:cursor-grabbing shadow-sm ${col.id === 'won' ? 'border-green-300 bg-green-50' : ''}`}
                  >
                    <p className="font-medium text-gray-900 text-sm truncate">{contact.name}</p>
                    <p className="text-gray-400 text-xs truncate mt-0.5">{contact.address?.split(',')[0]}</p>
                    {contact.phone && <p className="text-gray-400 text-xs mt-0.5">{contact.phone}</p>}
                    <div className="mt-2">
                      <StatusBadge status={contact.status} />
                    </div>
                    {(col.id === 'interested' || col.id === 'meeting') && (
                      <button
                        onClick={() => generateProposal(contact)}
                        disabled={generatingProposal === contact.id}
                        className="mt-2 w-full text-xs py-1 px-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50"
                      >
                        {generatingProposal === contact.id ? 'Generating...' : '📄 Generate Proposal'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
