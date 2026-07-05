import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  RiAddCircleLine, RiMapLine, RiAlertLine, RiLeafLine,
  RiBarChartLine, RiTrophyLine, RiArrowRightLine,
  RiShieldLine, RiThermometerLine, RiDropLine,
} from 'react-icons/ri';
import { RiWindyLine as RiWindLine } from 'react-icons/ri';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import useAuthStore from '../../store/authStore';
import useAppStore from '../../store/appStore';
import { dummyReports, dummyHourlyAQI, dummyAQIData, dummyAlerts, getAQILevel, BADGES } from '../../data/dummyData';
import StatCard from '../../components/ui/StatCard';
import ReportCard from '../../components/ui/ReportCard';
import AQIGauge from '../../components/ui/AQIGauge';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-white/50 mb-1">{label}</p>
        <p style={{ color: '#00E5FF' }}>AQI: <strong>{payload[0]?.value}</strong></p>
      </div>
    );
  }
  return null;
};

export default function CitizenDashboard() {
  const { userProfile } = useAuthStore();
  const { setReports, setAlerts } = useAppStore();
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    setReports(dummyReports);
    setAlerts(dummyAlerts);
  }, []);

  const myReports = dummyReports.slice(0, 3);
  const aqiInfo = getAQILevel(dummyAQIData.current);
  const currentBadge = BADGES[userProfile?.badge || 'Eco Starter'];
  const nextBadge = Object.entries(BADGES).find(
    ([, b]) => b.minPoints > (userProfile?.ecoPoints || 0)
  );

  const hourlyData = dummyHourlyAQI.slice(0, 12);

  const quickActions = [
    { icon: RiAddCircleLine, label: 'Report Pollution', path: '/citizen/submit-report', color: '#00E5FF', bg: 'rgba(0,229,255,0.1)' },
    { icon: RiMapLine, label: 'View Map', path: '/app/map', color: '#00C853', bg: 'rgba(0,200,83,0.1)' },
    { icon: RiBarChartLine, label: 'AQI Forecast', path: '/app/aqi', color: '#7C3AED', bg: 'rgba(124,58,237,0.1)' },
    { icon: RiAlertLine, label: 'Alerts', path: '/app/alerts', color: '#FF6B35', bg: 'rgba(255,107,53,0.1)' },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-start justify-between">
        <div>
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold text-white"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            {greeting}, {userProfile?.name?.split(' ')[0] || 'Champion'} 👋
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/50 text-sm mt-1"
          >
            Here's your environmental impact summary for today
          </motion.p>
        </div>
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="btn-primary px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
          onClick={() => navigate('/citizen/submit-report')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <RiAddCircleLine size={18} />
          Report Pollution
        </motion.button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Reports"
          value={userProfile?.reportsCount || 12}
          subtitle="3 pending review"
          icon={RiShieldLine}
          color="#00E5FF"
          trend={8}
          delay={0}
        />
        <StatCard
          title="Eco Points"
          value={(userProfile?.ecoPoints || 340).toLocaleString()}
          subtitle={`${currentBadge?.icon} ${userProfile?.badge || 'Green Hero'}`}
          icon={RiLeafLine}
          color="#00C853"
          trend={12}
          delay={0.05}
        />
        <StatCard
          title="Resolved Reports"
          value={userProfile?.resolvedCount || 8}
          subtitle="66% resolution rate"
          icon={RiTrophyLine}
          color="#7C3AED"
          trend={5}
          delay={0.1}
        />
        <StatCard
          title="Area AQI"
          value={dummyAQIData.current}
          subtitle={aqiInfo.level}
          icon={RiWindLine}
          color={aqiInfo.color}
          trend={-3}
          delay={0.15}
        />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* AQI Section */}
        <div className="lg:col-span-1 space-y-4">
          {/* AQI Gauge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white text-sm">Live Air Quality</h3>
              <span className="text-xs text-white/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00C853' }} />
                Live
              </span>
            </div>

            <div className="flex justify-center mb-4">
              <AQIGauge aqi={dummyAQIData.current} size="md" />
            </div>

            {/* Pollutant mini stats */}
            <div className="grid grid-cols-2 gap-2 mt-2">
              {[
                { label: 'PM2.5', value: `${dummyAQIData.pm25} µg/m³`, color: '#FF6B35' },
                { label: 'PM10', value: `${dummyAQIData.pm10} µg/m³`, color: '#FFB300' },
                { label: 'NO₂', value: `${dummyAQIData.no2} ppb`, color: '#7C3AED' },
                { label: 'O₃', value: `${dummyAQIData.o3} ppb`, color: '#00E5FF' },
              ].map(p => (
                <div key={p.label} className="rounded-xl p-2.5" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-xs text-white/40 mb-0.5">{p.label}</div>
                  <div className="text-sm font-semibold" style={{ color: p.color }}>{p.value}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Eco Points Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-5"
            style={{ background: 'rgba(0, 200, 83, 0.04)', border: '1px solid rgba(0, 200, 83, 0.12)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white text-sm">Your Progress</h3>
              <span className="text-xl">{currentBadge?.icon}</span>
            </div>
            <div className="text-2xl font-bold mb-1" style={{ color: '#00C853', fontFamily: 'Space Grotesk' }}>
              {(userProfile?.ecoPoints || 340).toLocaleString()} pts
            </div>
            <div className="text-xs text-white/40 mb-3">{userProfile?.badge || 'Green Hero'}</div>

            {nextBadge && (
              <>
                <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
                  <span>Next: {nextBadge[1].icon} {nextBadge[0]}</span>
                  <span>{nextBadge[1].minPoints - (userProfile?.ecoPoints || 340)} pts needed</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #00C853, #00E5FF)' }}
                    initial={{ width: '0%' }}
                    animate={{
                      width: `${Math.min(100, ((userProfile?.ecoPoints || 340) / nextBadge[1].minPoints) * 100)}%`
                    }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                  />
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* AQI Chart + Recent Reports */}
        <div className="lg:col-span-2 space-y-4">
          {/* 24h AQI Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white text-sm">Today's AQI Trend</h3>
              <button
                className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1 transition-colors"
                onClick={() => navigate('/app/aqi')}
              >
                Full forecast <RiArrowRightLine size={14} />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={hourlyData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="hour"
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  stroke="#00E5FF"
                  strokeWidth={2}
                  fill="url(#aqiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Quick Actions */}
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map((action, i) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="glass-card p-4 flex flex-col items-center gap-2.5 card-hover text-center"
                onClick={() => navigate(action.path)}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: action.bg }}
                >
                  <action.icon size={20} style={{ color: action.color }} />
                </div>
                <span className="text-xs font-medium text-white/70 leading-tight">{action.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Recent Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white text-sm">Recent Reports</h3>
              <button
                className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1 transition-colors"
                onClick={() => navigate('/citizen/my-reports')}
              >
                View all <RiArrowRightLine size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {myReports.map((report, i) => (
                <ReportCard key={report.id} report={report} compact delay={0.05 * i} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Alert Banner */}
      {dummyAlerts.filter(a => !a.read).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-4 cursor-pointer"
          style={{ background: 'rgba(255, 82, 82, 0.05)', border: '1px solid rgba(255, 82, 82, 0.15)' }}
          onClick={() => navigate('/app/alerts')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,82,82,0.15)' }}>
                <RiAlertLine size={18} style={{ color: '#FF5252' }} />
              </div>
              <div>
                <div className="text-sm font-semibold" style={{ color: '#FF5252' }}>
                  {dummyAlerts[0]?.title}
                </div>
                <div className="text-xs text-white/50 mt-0.5">{dummyAlerts[0]?.message.slice(0, 80)}...</div>
              </div>
            </div>
            <RiArrowRightLine size={18} style={{ color: '#FF5252' }} />
          </div>
        </motion.div>
      )}
    </div>
  );
}
