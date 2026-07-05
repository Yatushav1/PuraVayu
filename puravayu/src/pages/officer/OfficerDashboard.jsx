import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  RiFileListLine, RiCheckLine, RiTimeLine, RiAlertLine,
  RiArrowRightLine, RiFlaskLine, RiBarChartLine, RiMapLine,
} from 'react-icons/ri';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { dummyReports, dummyMonthlyData, getAQILevel, getSeverityColor } from '../../data/dummyData';
import StatCard from '../../components/ui/StatCard';
import ReportCard from '../../components/ui/ReportCard';
import { formatDistanceToNow } from 'date-fns';

const SEVERITY_COLORS = ['#D32F2F', '#FF6D00', '#FFB300', '#00C853'];

export default function OfficerDashboard() {
  const navigate = useNavigate();

  const stats = {
    total: dummyReports.length,
    pending: dummyReports.filter(r => r.status === 'pending').length,
    inProgress: dummyReports.filter(r => r.status === 'in_progress').length,
    resolved: dummyReports.filter(r => r.status === 'resolved').length,
  };

  const severityData = [
    { name: 'Critical', value: dummyReports.filter(r => r.severity === 'Critical').length },
    { name: 'High', value: dummyReports.filter(r => r.severity === 'High').length },
    { name: 'Medium', value: dummyReports.filter(r => r.severity === 'Medium').length },
    { name: 'Low', value: dummyReports.filter(r => r.severity === 'Low').length },
  ];

  const sourceData = Object.entries(
    dummyReports.reduce((acc, r) => {
      acc[r.pollutionSource] = (acc[r.pollutionSource] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name: name.split(' ')[0], count }));

  const pendingCritical = dummyReports.filter(r => r.status === 'pending' && r.severity === 'Critical');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            Officer Dashboard
          </h2>
          <p className="text-white/50 text-sm mt-1">Municipal pollution management overview</p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn-ghost px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
            onClick={() => navigate('/officer/simulator')}
          >
            <RiFlaskLine size={16} />
            Simulator
          </button>
          <button
            className="btn-primary px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
            onClick={() => navigate('/officer/analytics')}
          >
            <RiBarChartLine size={16} />
            Analytics
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Reports" value={stats.total} icon={RiFileListLine} color="#00E5FF" delay={0} />
        <StatCard title="Pending Review" value={stats.pending} subtitle="Requires attention" icon={RiTimeLine} color="#FFB300" trend={-5} delay={0.05} />
        <StatCard title="In Progress" value={stats.inProgress} icon={RiAlertLine} color="#00E5FF" delay={0.1} />
        <StatCard title="Resolved" value={stats.resolved} subtitle={`${Math.round((stats.resolved/stats.total)*100)}% rate`} icon={RiCheckLine} color="#00C853" trend={12} delay={0.15} />
      </div>

      {/* Critical Alerts */}
      {pendingCritical.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
          style={{ background: 'rgba(211,47,47,0.05)', border: '1px solid rgba(211,47,47,0.2)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#FF5252' }} />
              <span className="text-sm font-semibold" style={{ color: '#FF5252' }}>
                {pendingCritical.length} Critical Report{pendingCritical.length > 1 ? 's' : ''} Pending
              </span>
            </div>
            <button
              className="text-xs text-white/40 hover:text-white flex items-center gap-1"
              onClick={() => navigate('/officer/reports')}
            >
              View all <RiArrowRightLine size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {pendingCritical.map(r => (
              <div
                key={r.id}
                className="flex items-center justify-between p-2.5 rounded-xl cursor-pointer hover:bg-white/5 transition-all"
                onClick={() => navigate(`/app/report/${r.id}`)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#FF5252' }} />
                  <div>
                    <div className="text-sm text-white/80 font-medium">{r.title}</div>
                    <div className="text-xs text-white/40">{r.location?.address?.split(',')[0]}</div>
                  </div>
                </div>
                <div className="text-xs text-white/30">
                  {formatDistanceToNow(new Date(r.timestamp), { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Severity Pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <h3 className="font-semibold text-white text-sm mb-4">Reports by Severity</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={severityData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {severityData.map((_, i) => <Cell key={i} fill={SEVERITY_COLORS[i]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'rgba(26,35,50,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {severityData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ background: SEVERITY_COLORS[i] }} />
                <span className="text-white/50">{s.name}</span>
                <span className="ml-auto font-medium" style={{ color: SEVERITY_COLORS[i] }}>{s.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-5"
        >
          <h3 className="font-semibold text-white text-sm mb-4">Monthly Reports</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dummyMonthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'rgba(26,35,50,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="reports" fill="#00E5FF" radius={[4, 4, 0, 0]} fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Source Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <h3 className="font-semibold text-white text-sm mb-4">Pollution Sources</h3>
          <div className="space-y-3">
            {sourceData.map((s, i) => {
              const colors = ['#FF5252', '#FFB300', '#00E5FF', '#00C853', '#7C3AED', '#FF6B35'];
              const color = colors[i % colors.length];
              const pct = Math.round((s.count / dummyReports.length) * 100);
              return (
                <div key={s.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-white/60">{s.name}</span>
                    <span className="text-xs font-medium" style={{ color }}>{s.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: color }}
                      initial={{ width: '0%' }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.3 + i * 0.1 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: RiFileListLine, label: 'Manage Reports', desc: 'Review and update status', path: '/officer/reports', color: '#00E5FF' },
          { icon: RiFlaskLine, label: 'Run Simulation', desc: 'Test interventions', path: '/officer/simulator', color: '#00C853' },
          { icon: RiMapLine, label: 'View Map', desc: 'Live pollution heatmap', path: '/app/map', color: '#7C3AED' },
        ].map((item, i) => (
          <motion.button
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.05 }}
            className="glass-card p-5 text-left card-hover"
            onClick={() => navigate(item.path)}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${item.color}12` }}>
              <item.icon size={20} style={{ color: item.color }} />
            </div>
            <div className="text-sm font-semibold text-white">{item.label}</div>
            <div className="text-xs text-white/40 mt-0.5">{item.desc}</div>
          </motion.button>
        ))}
      </div>

      {/* Recent Reports */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white text-sm">Latest Reports</h3>
          <button className="text-xs text-white/40 hover:text-white flex items-center gap-1" onClick={() => navigate('/officer/reports')}>
            View all <RiArrowRightLine size={14} />
          </button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dummyReports.slice(0, 3).map((r, i) => (
            <ReportCard key={r.id} report={r} delay={i * 0.05} />
          ))}
        </div>
      </div>
    </div>
  );
}
