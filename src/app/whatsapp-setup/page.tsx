import { QRDisplay } from '@/components/ui/QRDisplay';

export default function WhatsAppSetupPage() {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">WhatsApp Setup</h1>
        <p className="text-gray-500 mt-1">Connect your WhatsApp account to enable automatic message sending.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <QRDisplay />
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>⚠️ Important:</strong> Use a dedicated secondary WhatsApp number for this tool. Automated messaging may violate WhatsApp&apos;s Terms of Service. Never use your primary business number.
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 text-sm text-gray-600">
        <p className="font-medium text-gray-900">How to connect:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Open WhatsApp on your phone</li>
          <li>Tap Settings → Linked Devices</li>
          <li>Tap &quot;Link a Device&quot;</li>
          <li>Scan the QR code shown above</li>
          <li>Done! Your session is saved — no re-scan needed next time.</li>
        </ol>
      </div>
    </div>
  );
}
