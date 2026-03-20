'use client';
import { useEffect, useState } from 'react';
import type { QuickReply } from '@/types';
import { Modal } from '@/components/ui/Modal';

interface Props {
  phone: string;
  contactName: string;
  onClose: () => void;
  onSent: () => void;
}

export function QuickReplyModal({ phone, contactName, onClose, onSent }: Props) {
  const [templates, setTemplates] = useState<QuickReply[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch('/api/quick-replies').then((r) => r.json()).then((d) => {
      setTemplates(d.replies ?? []);
    });
  }, []);

  async function send() {
    if (!selected.trim()) return;
    setSending(true);
    try {
      await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message: selected }),
      });
      onSent();
      onClose();
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={`Reply to ${contactName}`} onClose={onClose}>
      <div className="space-y-3">
        <p className="text-sm text-gray-500">Choose a template or write a custom reply:</p>

        <div className="space-y-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelected(t.message)}
              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${selected === t.message ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-gray-200 hover:border-gray-300 text-gray-700'}`}
            >
              <span className="font-medium block">{t.label}</span>
              <span className="text-gray-400 text-xs">{t.message.slice(0, 80)}...</span>
            </button>
          ))}
        </div>

        <textarea
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          rows={4}
          placeholder="Or type a custom reply..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />

        <button
          onClick={send}
          disabled={sending || !selected.trim()}
          className="w-full py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {sending ? 'Sending...' : '💬 Send Reply'}
        </button>
      </div>
    </Modal>
  );
}
