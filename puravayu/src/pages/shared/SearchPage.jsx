import { useState } from 'react';
import { motion } from 'framer-motion';
import { RiSearchLine, RiFilterLine, RiMapPinLine } from 'react-icons/ri';
import { dummyReports, pollutionSources } from '../../data/dummyData';
import ReportCard from '../../components/ui/ReportCard';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ source: '', area: '', aqi: '' });
  const [searched, setSearched] = useState(false);

  const results = query || filters.source || filters.area
    ? dummyReports.filter(r => {
        const q = query.toLowerCase();
        return (
          (!query || r.title?.toLowerCase().includes(q) || r.location?.address?.toLowerCase().includes(q) || r.pollutionSource?.toLowerCase().includes(q)) &&
          (!filters.source || r.pollutionSource === filters.source) &&
          (!filters.area || r.area?.toLowerCase().includes(filters.area.toLowerCase()))
        );
      })
    : [];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Search</h2>
        <p className="text-white/40 text-sm mt-0.5">Find reports by area, pincode, pollution type, or AQI</p>
      </div>

      {/* Search Bar */}
      <div className="glass-card p-4 space-y-3">
        <div className="relative">
          <RiSearchLine className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={20} />
          <input
            type="text"
            placeholder="Search by area, pincode, pollution type..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSearched(true); }}
            className="input-field pl-12 text-sm py-4"
            style={{ fontSize: '16px' }}
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="relative">
            <select
              value={filters.source}
              onChange={(e) => { setFilters(f => ({ ...f, source: e.target.value })); setSearched(true); }}
              className="input-field text-sm appearance-none pr-8"
            >
              <option value="">All Sources</option>
              {pollutionSources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="relative">
            <RiMapPinLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input
              type="text"
              placeholder="Filter by area..."
              value={filters.area}
              onChange={(e) => { setFilters(f => ({ ...f, area: e.target.value })); setSearched(true); }}
              className="input-field pl-9 text-sm"
            />
          </div>

          <button
            className="btn-ghost py-3 rounded-xl text-sm"
            onClick={() => { setFilters({ source: '', area: '', aqi: '' }); setQuery(''); }}
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Suggestions */}
      {!searched && (
        <div className="space-y-3">
          <p className="text-xs text-white/40">Popular searches</p>
          <div className="flex flex-wrap gap-2">
            {['Garbage Burning', 'Industrial Smoke', 'New Delhi', 'Construction Dust', 'Critical'].map(s => (
              <button
                key={s}
                className="text-sm px-3 py-1.5 rounded-xl"
                style={{ background: 'rgba(0,229,255,0.06)', color: 'rgba(0,229,255,0.7)', border: '1px solid rgba(0,229,255,0.1)' }}
                onClick={() => { setQuery(s); setSearched(true); }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {searched && (
        <div>
          <p className="text-sm text-white/40 mb-4">
            {results.length} result{results.length !== 1 ? 's' : ''} found
            {query && ` for "${query}"`}
          </p>
          {results.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((r, i) => <ReportCard key={r.id} report={r} delay={i * 0.04} />)}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-white/50 text-sm">No reports found. Try different search terms.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
