import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

export const AISearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Content Writing', 'Graphic Design', 'Digital Marketing', 'Web Development'];

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const response = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchQuery: query, category }),
      });
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-900 rounded-xl border border-slate-700 shadow-inner">
      <h2 className="text-xl font-medium text-white mb-4">AI Automated Global Search</h2>
      <div className="flex gap-2">
        <select 
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none"
        >
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe what you are looking for (e.g., 'organic cinnamon buyers in USA')"
          className="flex-grow p-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          onClick={handleSearch}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          disabled={loading}
        >
          {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>
      </div>
      
      {results.length > 0 && (
        <div className="mt-6 space-y-2">
          {results.map((r, i) => (
            <div key={i} className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-slate-300">
              <p className="font-medium text-white">{r.buyerName || r.companyName}</p>
              <p className="text-sm">Product: {r.productRequirement || r.product}</p>
              <p className="text-xs text-slate-500">Country: {r.country}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
