'use client';
import { useEffect, useState } from 'react';
import type { AnalyticsStats } from '@/types';

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then(setStats);
  }, []);

  if (!stats) return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const maxDaily = Math.max(...stats.dailySent.map((d) => d.count), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Sent', value: stats.totalContacted, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Reply Rate', value: `${stats.replyRate}%`, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Conversion Rate', value: `${stats.conversionRate}%`, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Clients Won', value: stats.totalWon, color: 'text-green-600', bg: 'bg-green-50' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border border-gray-200 p-5 ${s.bg}`}>
            <p className="text-sm text-gray-500 font-medium">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Messages Sent — Last 7 Days</h2>
          {stats.dailySent.length === 0 ? (
            <p className="text-gray-400 text-sm">No data yet</p>
          ) : (
            <div className="flex items-end gap-2 h-32">
              {stats.dailySent.map((d) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500">{d.count}</span>
                  <div
                    className="w-full bg-blue-500 rounded-t"
                    style={{ height: `${(d.count / maxDaily) * 96}px`, minHeight: d.count > 0 ? '4px' : '0' }}
                  />
                  <span className="text-xs text-gray-400">{d.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* This Week */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">This Week</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Messages sent</span>
              <span className="font-semibold text-blue-600">{stats.sentThisWeek}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Replies received</span>
              <span className="font-semibold text-purple-600">{stats.repliesThisWeek}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total contacted (all time)</span>
              <span className="font-semibold">{stats.totalContacted}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total replied (all time)</span>
              <span className="font-semibold">{stats.totalReplied}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Cities */}
      {stats.bestCities.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Cities</h2>
          <div className="space-y-2">
            {stats.bestCities.map((c, i) => (
              <div key={c.city} className="flex items-center gap-3">
                <span className="text-gray-400 text-sm w-4">{i + 1}</span>
                <span className="flex-1 text-sm text-gray-700 truncate">{c.city || 'Unknown'}</span>
                <span className="text-sm font-medium text-blue-600">{c.count} contacts</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
