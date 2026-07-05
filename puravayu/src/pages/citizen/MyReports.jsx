import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiFilterLine, RiRefreshLine, RiSearchLine } from 'react-icons/ri';
import { getReports } from '../../services/reportService';
import { dummyReports } from '../../data/dummyData';
import ReportCard from '../../components/ui/ReportCard';
import useAuthStore from '../../store/authStore';

const statusFilters = ['All', 'Pending', 'In Progress', 'Resolved'];
const severityFilters = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function MyReports({ role }) {
  const { userProfile } = useAuthStore();
  const [reports, setReports] = useState(dummyReports);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setReports(dummyReports);
      setLoading(false);
    }, 500);
  }, []);

  const filtered = reports.filter(r => {
    const matchSearch = !search || 
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.location?.address?.toLowerCase().includes(search.toLowerCase()) ||
      r.pollutionSource?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || 
      r.status?.replace('_', ' ').toLowerCase() === statusFilter.toLowerCase();
    const matchSeverity = severityFilter === 'All' || r.severity === severityFilter;
    return matchSearch && matchStatus && matchSeverity;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            {role === 'officer' ? 'All Reports' : 'My Reports'}
          </h2>
          <p className="text-white/40 text-sm mt-0.5">
            {filtered.length} report{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <button className="btn-ghost p-2.5 rounded-xl" onClick={() => setLoading(true)}>
          <RiRefreshLine size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Search + Filters */}
      <div className="glass-card p-4 space-y-3">
        <div className="relative">
          <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
          <input
            type="text"
            placeholder="Search reports, locations, sources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex gap-1.5 flex-wrap">
            <span className="text-xs text-white/40 flex items-center">Status:</span>
            {statusFilters.map(f => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className="text-xs px-3 py-1.5 rounded-lg transition-all font-medium"
                style={{
                  background: statusFilter === f ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.04)',
                  color: statusFilter === f ? '#00E5FF' : 'rgba(255,255,255,0.4)',
                  border: statusFilter === f ? '1px solid rgba(0,229,255,0.25)' : '1px solid transparent',
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <span className="text-xs text-white/40 flex items-center">Severity:</span>
            {severityFilters.map(f => (
              <button
                key={f}
                onClick={() => setSeverityFilter(f)}
                className="text-xs px-3 py-1.5 rounded-lg transition-all font-medium"
                style={{
                  background: severityFilter === f ? 'rgba(0,200,83,0.15)' : 'rgba(255,255,255,0.04)',
                  color: severityFilter === f ? '#00C853' : 'rgba(255,255,255,0.4)',
                  border: severityFilter === f ? '1px solid rgba(0,200,83,0.25)' : '1px solid transparent',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="glass-card h-64 skeleton" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((report, i) => (
            <ReportCard key={report.id} report={report} delay={i * 0.04} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <div className="text-white/50 text-sm">No reports found matching your filters</div>
        </div>
      )}
    </div>
  );
}
