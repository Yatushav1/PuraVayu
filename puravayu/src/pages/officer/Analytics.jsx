import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import {
  dummyReports, dummyMonthlyData, dummyHourlyAQI, getAQILevel,
} from '../../data/dummyData';
import StatCard from '../../components/ui/StatCard';
import { RiBarChartLine, RiFileListLine, RiCheckLine, RiTimeLine } from 'react-icons/ri';

const COLORS = ['#00E5FF', '#00C853', '#FFB300', '#FF6B35', '#7C3AED', '#FF5252'];

const areaData = [
  { area: 'New Delhi', reports: 18, avgAQI: 234 },
  { area: 'Mumbai', reports: 12, avgAQI: 178 },
  { area: 'Bangalore', reports: 9, avgAQI: 156 },
  { area: 'Hyderabad', reports: 15, avgAQI: 198 },
  { area: 'Ahmedabad', reports: 7, avgAQI: 145 },
];

const sourceData = [
  { name: 'Garbage Burning', value: 28 },
  { name: 'Construction', value: 22 },
  { name: 'Industrial', value: 18 },
  { name: 'Vehicles', value: 16 },
  { name: 'Open Dump', value: 10 },
  { name: 'Road Dust', value: 6 },
];

export default function Analytics() {
  const stats = {
    total: dummyReports.length,
    resolved: dummyReports.filter(r => r.status === 'resolved').length,
    pending: dummyReports.filter(r => r.status === 'pending').length,
    avgAQI: 186,
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="glass-card px-3 py-2 text-xs">
          <p className="text-white/50 mb-1">{label}</p>
          {payload.map(p => (
            <p key={p.name} style={{ color: p.color || '#00E5FF' }}>
              {p.name}: <strong>{p.value}</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Analytics</h2>
        <p className="text-white/40 text-sm mt-0.5">Comprehensive pollution data and trends</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Reports" value={stats.total} icon={RiFileListLine} color="#00E5FF" delay={0} />
        <StatCard title="Resolved" value={stats.resolved} icon={RiCheckLine} color="#00C853" trend={12} delay={0.05} />
        <StatCard title="Pending" value={stats.pending} icon={RiTimeLine} color="#FFB300" trend={-5} delay={0.1} />
        <StatCard title="Avg AQI" value={stats.avgAQI} icon={RiBarChartLine} color="#FF6B35" trend={-8} delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Monthly Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4">Monthly Report Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dummyMonthlyData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="reports" name="Reports" stroke="#00E5FF" strokeWidth={2} fill="url(#repGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* AQI Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4">Monthly AQI Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dummyMonthlyData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="avgAQI" name="Avg AQI" fill="#FF6B35" radius={[4, 4, 0, 0]} fillOpacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Source Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4">Pollution Sources Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={200}>
              <PieChart>
                <Pie data={sourceData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2} dataKey="value">
                  {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(26,35,50,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {sourceData.map((s, i) => (
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-white/60 truncate flex-1">{s.name}</span>
                  <span className="font-medium" style={{ color: COLORS[i % COLORS.length] }}>{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Top Areas */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4">Top Polluted Areas</h3>
          <div className="space-y-3">
            {areaData.sort((a, b) => b.avgAQI - a.avgAQI).map((area, i) => {
              const aqiInfo = getAQILevel(area.avgAQI);
              return (
                <div key={area.area} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)' }}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white/80">{area.area}</span>
                      <span className="text-xs font-semibold" style={{ color: aqiInfo.color }}>AQI {area.avgAQI}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: aqiInfo.color }}
                        initial={{ width: '0%' }}
                        animate={{ width: `${(area.avgAQI / 300) * 100}%` }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.1 }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-white/30 flex-shrink-0">{area.reports} reports</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Daily AQI Heatmap */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Daily AQI Pattern (Today)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={dummyHourlyAQI} margin={{ top: 5, right: 0, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
            <XAxis dataKey="hour" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} tickLine={false} axisLine={false} interval={3} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="aqi" name="AQI" stroke="#00E5FF" strokeWidth={2} fill="url(#dailyGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
