'use client';
import { useState } from 'react';
import type { Business, GeneratedMessage } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { useToast, Toast } from '@/components/ui/Toast';

interface Props {
  business: Business;
  isContacted: boolean;
  onContacted: () => void;
}

export function BusinessCard({ business, isContacted, onContacted }: Props) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'whatsapp' | 'email' | 'both'>('whatsapp');
  const [generated, setGenerated] = useState<GeneratedMessage | null>(null);
  const [editedMessage, setEditedMessage] = useState('');
  const [emailTo, setEmailTo] = useState('');
  const [sending, setSending] = useState(false);
  const { toast, show, hide } = useToast();

  async function generateMessage() {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: business.name,
          category: business.categories?.[0] ?? 'local business',
          city: business.address?.split(',').slice(-2, -1)[0]?.trim() ?? '',
          reviewCount: business.review_count,
          rating: business.rating,
        }),
      });
      const data: GeneratedMessage = await res.json();
      setGenerated(data);
      setEditedMessage(data.whatsappText);
      return data;
    } finally {
      setLoading(false);
    }
  }

  async function openModal(mode: 'whatsapp' | 'email' | 'both') {
    setModalMode(mode);
    const msg = generated ?? await generateMessage();
    if (msg) {
      setEditedMessage(mode === 'email' ? msg.emailBody : msg.whatsappText);
    }
    setShowModal(true);
  }

  async function sendNow() {
    setSending(true);
    try {
      if (modalMode === 'whatsapp' || modalMode === 'both') {
        if (!business.phone) { show('No phone number available', 'error'); return; }
        const res = await fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: business.phone, message: editedMessage }),
        });
        const data = await res.json();
        if (!data.success) {
          show(data.reason === 'not_on_whatsapp' ? 'This number is not on WhatsApp' : (data.reason ?? 'Send failed'), 'error');
          return;
        }
      }

      if (modalMode === 'email' || modalMode === 'both') {
        if (!emailTo) { show('Please enter email address', 'error'); return; }
        const emailBody = modalMode === 'both' ? (generated?.emailBody ?? editedMessage) : editedMessage;
        await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to: emailTo, subject: generated?.emailSubject ?? `Website proposal for ${business.name}`, body: emailBody }),
        });
      }

      // Save contact
      await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          place_id: business.place_id,
          name: business.name,
          address: business.address,
          phone: business.phone,
          email: emailTo || null,
          contact_method: modalMode,
        }),
      });

      show('Message sent successfully!', 'success');
      setShowModal(false);
      onContacted();
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className={`bg-white rounded-xl border shadow-sm p-5 flex flex-col gap-3 ${isContacted ? 'border-green-200 bg-green-50/30' : 'border-gray-200'}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900 text-base">{business.name}</h3>
            <p className="text-gray-500 text-sm mt-0.5">{business.address}</p>
          </div>
          {isContacted && (
            <span className="shrink-0 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Contacted</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          {business.rating && (
            <span className="text-amber-600 font-medium">⭐ {business.rating} · {business.review_count ?? 0} reviews</span>
          )}
          {business.phone && (
            <span className="text-gray-500">📞 {business.phone}</span>
          )}
        </div>

        {business.categories && business.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {business.categories.slice(0, 4).map((c) => (
              <span key={c} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">
                {c.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {business.phone && (
            <button
              onClick={() => openModal('whatsapp')}
              disabled={loading || isContacted}
              className="flex-1 min-w-[120px] px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
            >
              {loading ? '...' : '💬 WhatsApp'}
            </button>
          )}
          <button
            onClick={() => openModal('email')}
            disabled={loading}
            className="flex-1 min-w-[100px] px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            ✉️ Email
          </button>
          {business.phone && (
            <button
              onClick={() => openModal('both')}
              disabled={loading || isContacted}
              className="flex-1 min-w-[100px] px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
            >
              📤 Both
            </button>
          )}
        </div>
      </div>

      {showModal && generated && (
        <Modal title={`Send message to ${business.name}`} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div className="text-xs text-gray-500 bg-blue-50 rounded-lg px-3 py-2">
              Language detected: <strong>{generated.language}</strong>
            </div>

            {(modalMode === 'email' || modalMode === 'both') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Email <span className="text-red-500">*</span>
                  <span className="text-gray-400 font-normal"> (Google Maps doesn&apos;t provide this)</span>
                </label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="owner@business.com"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {modalMode === 'email' ? 'Email Body' : 'WhatsApp Message'} (editable)
              </label>
              <textarea
                value={editedMessage}
                onChange={(e) => setEditedMessage(e.target.value)}
                rows={6}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <button
              onClick={sendNow}
              disabled={sending}
              className="w-full py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send Now'}
            </button>
          </div>
        </Modal>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hide} />}
    </>
  );
}
