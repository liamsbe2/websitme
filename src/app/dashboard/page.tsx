'use client';
import { useState, useEffect, useCallback } from 'react';
import type { Contact, Reply, FollowUp } from '@/types';
import { KanbanBoard } from '@/components/dashboard/KanbanBoard';
import { ContactsTable } from '@/components/dashboard/ContactsTable';
import { QuickReplyModal } from '@/components/dashboard/QuickReplyModal';
import { useToast, Toast } from '@/components/ui/Toast';

type Tab = 'pipeline' | 'contacts' | 'followups' | 'replies';

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>('pipeline');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [followups, setFollowups] = useState<FollowUp[]>([]);
  const [replyTarget, setReplyTarget] = useState<Reply | null>(null);
  const { toast, show, hide } = useToast();

  const loadContacts = useCallback(async () => {
    const res = await fetch('/api/contacts');
    const data = await res.json();
    setContacts(data.contacts ?? []);
  }, []);

  const loadReplies = useCallback(async () => {
    // Fetch replies from contacts that have status='replied'
    const res = await fetch('/api/contacts?status=replied');
    const data = await res.json();
    // Also fetch raw replies
    setContacts((prev) => {
      const existing = new Map(prev.map((c) => [c.id, c]));
      (data.contacts ?? []).forEach((c: Contact) => existing.set(c.id, c));
      return Array.from(existing.values());
    });
  }, []);

  const loadFollowups = useCallback(async () => {
    const res = await fetch('/api/followups');
    const data = await res.json();
    setFollowups(data.followups ?? []);
  }, []);

  useEffect(() => {
    loadContacts();
    loadFollowups();

    // Load raw replies from DB via contacts API
    fetch('/api/contacts').then((r) => r.json()).then((d) => {
      // Build Reply-like objects from replied contacts
      const replied = (d.contacts ?? []).filter((c: Contact) => c.status === 'replied');
      setReplies(replied.map((c: Contact) => ({
        id: c.id,
        contact_id: c.id,
        contact_name: c.name,
        contact_phone: c.phone,
        message: c.notes ?? '(reply received)',
        received_at: c.updated_at,
      })));
    });
  }, [loadContacts, loadFollowups]);

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: 'pipeline', label: 'Pipeline (CRM)' },
    { id: 'contacts', label: 'Contacts', count: contacts.length },
    { id: 'followups', label: 'Follow-ups', count: followups.filter((f) => f.status === 'pending').length },
    { id: 'replies', label: 'Replies', count: contacts.filter((c) => c.status === 'replied').length },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="ml-1.5 bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'pipeline' && (
        <KanbanBoard contacts={contacts} onUpdate={loadContacts} />
      )}

      {tab === 'contacts' && (
        <ContactsTable contacts={contacts} onUpdate={loadContacts} />
      )}

      {tab === 'followups' && (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Business', 'Scheduled', 'Message', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {followups.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{f.contact_name}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(f.scheduled_at).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{f.message}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${f.status === 'sent' ? 'bg-green-100 text-green-700' : f.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-700'}`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {f.status === 'pending' && (
                      <button
                        onClick={async () => {
                          await fetch('/api/followups', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: f.id, status: 'cancelled' }) });
                          loadFollowups();
                        }}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {followups.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No follow-ups scheduled</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'replies' && (
        <div className="space-y-3">
          {contacts.filter((c) => c.status === 'replied').length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">💬</div>
              <p>No replies yet. Once a business responds on WhatsApp, it will appear here.</p>
            </div>
          )}
          {contacts.filter((c) => c.status === 'replied').map((c) => (
            <div key={c.id} className="bg-white rounded-xl border border-green-200 p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{c.name}</p>
                <p className="text-sm text-gray-500">{c.phone} · {c.address}</p>
                {c.notes && <p className="text-sm text-green-700 mt-1 bg-green-50 rounded px-2 py-1 italic">&quot;{c.notes}&quot;</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                {c.phone && (
                  <button
                    onClick={() => setReplyTarget({ id: c.id, contact_id: c.id, contact_name: c.name, contact_phone: c.phone, message: '', received_at: c.updated_at })}
                    className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                  >
                    💬 Reply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {replyTarget && replyTarget.contact_phone && (
        <QuickReplyModal
          phone={replyTarget.contact_phone}
          contactName={replyTarget.contact_name ?? 'Business'}
          onClose={() => setReplyTarget(null)}
          onSent={() => { show('Reply sent!', 'success'); loadContacts(); }}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hide} />}
    </div>
  );
}
