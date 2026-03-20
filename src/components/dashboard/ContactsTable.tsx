'use client';
import { useState } from 'react';
import type { Contact } from '@/types';
import { StatusBadge } from './StatusBadge';

interface Props {
  contacts: Contact[];
  onUpdate: () => void;
}

const STATUS_OPTIONS = ['pending', 'sent', 'replied', 'not_interested'];

export function ContactsTable({ contacts, onUpdate }: Props) {
  const [filter, setFilter] = useState('all');

  async function updateContact(id: number, patch: Partial<Contact>) {
    await fetch(`/api/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    onUpdate();
  }

  const filtered = filter === 'all' ? contacts : contacts.filter((c) => c.status === filter);

  return (
    <div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s.replace(/_/g, ' ')} {s === 'all' ? `(${contacts.length})` : `(${contacts.filter((c) => c.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Business', 'Address', 'Phone', 'Method', 'Status', 'Date', 'Notes'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900 max-w-[160px] truncate">{c.name}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">{c.address}</td>
                <td className="px-4 py-3 text-gray-500">{c.phone ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{c.contact_method}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={c.status}
                    onChange={(e) => updateContact(c.id, { status: e.target.value as Contact['status'] })}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <input
                    defaultValue={c.notes ?? ''}
                    onBlur={(e) => { if (e.target.value !== c.notes) updateContact(c.id, { notes: e.target.value }); }}
                    placeholder="Add note..."
                    className="w-full text-xs border-0 bg-transparent focus:outline-none focus:bg-gray-50 rounded px-1 py-0.5"
                  />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">No contacts found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
