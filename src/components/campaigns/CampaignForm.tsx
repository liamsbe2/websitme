'use client';
import { useState } from 'react';

interface Props {
  onCreated: () => void;
}

export function CampaignForm({ onCreated }: Props) {
  const [name, setName] = useState('');
  const [keyword, setKeyword] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [radius, setRadius] = useState(5000);
  const [minRating, setMinRating] = useState(0);
  const [minReviews, setMinReviews] = useState(0);
  const [loading, setLoading] = useState(false);

  function addCity() {
    const c = cityInput.trim();
    if (c && !cities.includes(c)) setCities([...cities, c]);
    setCityInput('');
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !keyword || cities.length === 0) return;
    setLoading(true);
    try {
      await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, keyword, cities, radius, min_rating: minRating, min_reviews: minReviews }),
      });
      setName(''); setKeyword(''); setCities([]); setMinRating(0); setMinReviews(0);
      onCreated();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h2 className="font-semibold text-gray-900">Create Campaign</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Restaurants Morocco" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Business Keyword</label>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="restaurant" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Cities</label>
        <div className="flex gap-2">
          <input
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCity(); } }}
            placeholder="Add city and press Enter"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="button" onClick={addCity} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm">Add</button>
        </div>
        {cities.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {cities.map((c) => (
              <span key={c} className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                {c}
                <button type="button" onClick={() => setCities(cities.filter((x) => x !== c))} className="text-blue-400 hover:text-blue-600">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Radius</label>
          <select value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {[1000, 2000, 5000, 10000, 25000].map((v) => <option key={v} value={v}>{v / 1000} km</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Min Rating</label>
          <input type="number" min={0} max={5} step={0.5} value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Min Reviews</label>
          <input type="number" min={0} value={minReviews} onChange={(e) => setMinReviews(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
      </div>

      <button type="submit" disabled={loading || !name || !keyword || cities.length === 0} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Creating...' : 'Create Campaign'}
      </button>
    </form>
  );
}
