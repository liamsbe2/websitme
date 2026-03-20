'use client';
import { useState, useCallback, useMemo } from 'react';
import type { Business } from '@/types';
import { SearchForm } from '@/components/search/SearchForm';
import { BusinessCard } from '@/components/search/BusinessCard';
import { BulkSendBar } from '@/components/search/BulkSendBar';

export default function SearchPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(false);
  const [contactedIds, setContactedIds] = useState<Set<string>>(new Set());
  const [minRating, setMinRating] = useState(0);
  const [minReviews, setMinReviews] = useState(0);
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [excludeContacted, setExcludeContacted] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => businesses.filter((b) => {
    if (minRating > 0 && (b.rating ?? 0) < minRating) return false;
    if (minReviews > 0 && (b.review_count ?? 0) < minReviews) return false;
    if (hasPhoneOnly && !b.phone) return false;
    if (excludeContacted && contactedIds.has(b.place_id)) return false;
    return true;
  }), [businesses, minRating, minReviews, hasPhoneOnly, excludeContacted, contactedIds]);

  const markContacted = useCallback((place_id: string) => {
    setContactedIds((prev) => new Set([...prev, place_id]));
  }, []);

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Find Businesses Without Websites</h1>
        <p className="text-gray-500 mt-1">Search Google Maps · AI-generated messages · Auto WhatsApp send</p>
      </div>

      <SearchForm onResults={setBusinesses} onLoading={setLoading} />

      {businesses.length > 0 && (
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-sm text-gray-500">
            Showing <strong>{filtered.length}</strong> of {businesses.length} businesses
          </span>
          <button onClick={() => setShowFilters(!showFilters)} className="text-sm text-blue-600 font-medium hover:underline">
            {showFilters ? '▲ Hide Filters' : '▼ Show Filters'}
          </button>
        </div>
      )}

      {showFilters && businesses.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <label className="block text-gray-600 font-medium mb-1">Min Rating</label>
            <input type="number" min={0} max={5} step={0.5} value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Min Reviews</label>
            <input type="number" min={0} value={minReviews} onChange={(e) => setMinReviews(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer col-span-1">
            <input type="checkbox" checked={hasPhoneOnly} onChange={(e) => setHasPhoneOnly(e.target.checked)} className="rounded" />
            <span className="text-gray-600">Has phone (WhatsApp)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer col-span-1">
            <input type="checkbox" checked={excludeContacted} onChange={(e) => setExcludeContacted(e.target.checked)} className="rounded" />
            <span className="text-gray-600">Exclude contacted</span>
          </label>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16 gap-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-500">Searching Google Maps — fetching up to 60 results...</span>
        </div>
      )}

      {!loading && !businesses.length && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg font-medium text-gray-500">Ready to find leads</p>
          <p className="text-sm mt-1">Enter a business type and city above to start searching.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <BusinessCard
            key={b.place_id}
            business={b}
            isContacted={contactedIds.has(b.place_id)}
            onContacted={() => markContacted(b.place_id)}
          />
        ))}
      </div>

      {filtered.length > 0 && (
        <BulkSendBar businesses={filtered} onDone={() => filtered.forEach((b) => markContacted(b.place_id))} />
      )}
    </div>
  );
}
