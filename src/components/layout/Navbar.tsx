'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Navbar() {
  const path = usePathname();
  const [waStatus, setWaStatus] = useState<'initializing' | 'qr' | 'authenticated' | 'disconnected'>('initializing');

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch('/api/whatsapp/status');
        const { status } = await res.json();
        setWaStatus(status);
      } catch { /* ignore */ }
    }
    check();
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, []);

  const navLinks = [
    { href: '/', label: 'Search' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/analytics', label: 'Analytics' },
    { href: '/campaigns', label: 'Campaigns' },
    { href: '/agency', label: 'Agency Page' },
    { href: '/whatsapp-setup', label: 'WhatsApp Setup' },
  ];

  const statusColor = waStatus === 'authenticated' ? 'bg-green-500' : waStatus === 'qr' ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-blue-700 text-lg">
          {process.env.NEXT_PUBLIC_AGENCY_NAME ?? 'OutreachPro'}
        </Link>
        <div className="flex items-center gap-1 flex-wrap">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                path === l.href ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex items-center gap-1.5 ml-2 px-2 py-1 bg-gray-50 rounded-lg">
            <div className={`w-2 h-2 rounded-full ${statusColor}`} />
            <span className="text-xs text-gray-500">WA</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
