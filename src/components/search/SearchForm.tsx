'use client';
import { useState } from 'react';
import type { Business } from '@/types';

interface Props {
  onResults: (businesses: Business[]) => void;
  onLoading: (v: boolean) => void;
}

const RADIUS_OPTIONS = [
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
  { label: '50 km', value: 50000 },
];

export function SearchForm({ onResults, onLoading }: Props) {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [radius, setRadius] = useState(5000);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword || !location) return;
    setLoading(true);
    onLoading(true);
    setPage(1);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, location, radius }),
      });
      const data = await res.json();
      onResults(data.businesses ?? []);
    } catch {
      onResults([]);
    } finally {
      setLoading(false);
      onLoading(false);
      setPage(0);
    }
  }

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. restaurant, salon, dentist"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City / Location</label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Casablanca, Paris, London"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Radius</label>
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {RADIUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={loading || !keyword || !location}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Searching...' : 'Search (up to 60 results)'}
        </button>
        {loading && page > 0 && (
          <span className="text-sm text-gray-500 animate-pulse">Fetching page {page}/3...</span>
        )}
      </div>
    </form>
  );
}
