'use client';
import { useEffect, useState, useCallback } from 'react';
import type { Campaign, Business } from '@/types';
import { CampaignForm } from '@/components/campaigns/CampaignForm';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [running, setRunning] = useState<number | null>(null);
  const [results, setResults] = useState<{ campaignId: number; businesses: Business[] } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/campaigns');
    const data = await res.json();
    setCampaigns(data.campaigns ?? []);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function runCampaign(id: number) {
    setRunning(id);
    try {
      const res = await fetch(`/api/campaigns/${id}/run`, { method: 'POST' });
      const data = await res.json();
      setResults({ campaignId: id, businesses: data.businesses ?? [] });
      load();
    } finally {
      setRunning(null);
    }
  }

  async function deleteCampaign(id: number) {
    await fetch('/api/campaigns', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Campaign Manager</h1>
      <p className="text-gray-500 -mt-4">Save search configurations and run them across multiple cities at once.</p>

      <CampaignForm onCreated={load} />

      {results && (
        <div className="bg-white rounded-xl border border-green-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Campaign Results — {results.businesses.length} businesses found</h3>
            <button onClick={() => setResults(null)} className="text-gray-400 hover:text-gray-600">×</button>
          </div>
          <p className="text-sm text-gray-500">Go to the <a href="/" className="text-blue-600 hover:underline">Search page</a> to send messages to these businesses.</p>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-semibold text-gray-900">Your Campaigns ({campaigns.length})</h2>
        {campaigns.length === 0 && (
          <p className="text-gray-400 text-sm">No campaigns yet. Create one above.</p>
        )}
        {campaigns.map((c) => {
          const cities: string[] = JSON.parse(c.cities);
          return (
            <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900">{c.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.status}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Keyword: <strong>{c.keyword}</strong> · Cities: {cities.join(', ')}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {c.min_rating > 0 && `Min rating: ${c.min_rating} · `}
                  {c.min_reviews > 0 && `Min reviews: ${c.min_reviews} · `}
                  Radius: {c.radius / 1000}km
                  {c.last_run_at && ` · Last run: ${new Date(c.last_run_at).toLocaleDateString()}`}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => runCampaign(c.id)}
                  disabled={running === c.id}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
                >
                  {running === c.id ? 'Running...' : '▶ Run Now'}
                </button>
                <button
                  onClick={() => deleteCampaign(c.id)}
                  className="px-3 py-2 text-red-500 border border-red-200 text-sm rounded-lg hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
