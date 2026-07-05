import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine,
} from 'recharts';
import { RiBrainLine, RiRefreshLine, RiAlertLine } from 'react-icons/ri';
import { RiWindyLine as RiWindLine } from 'react-icons/ri';
import { predictAQI } from '../../services/geminiService';
import { dummyHourlyAQI, dummyAQIData, getAQILevel } from '../../data/dummyData';
import AQIGauge from '../../components/ui/AQIGauge';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const aqi = payload[0]?.value;
    const info = getAQILevel(aqi);
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-white/50 mb-1">{label}</p>
        <p style={{ color: info.color }}>AQI: <strong>{aqi}</strong> ({info.level})</p>
        {payload[1] && <p style={{ color: '#7C3AED' }}>PM2.5: <strong>{payload[1].value}</strong></p>}
      </div>
    );
  }
  return null;
};

export default function AQIPrediction() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState('New Delhi, India');

  const runPrediction = async () => {
    setLoading(true);
    try {
      const result = await predictAQI(location, dummyHourlyAQI, {});
      setPrediction(result);
      toast.success('AQI forecast updated!');
    } catch {
      toast.error('Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { runPrediction(); }, []);

  const currentAQI = prediction?.currentAQI || dummyAQIData.current;
  const aqiInfo = getAQILevel(currentAQI);
  const chartData = prediction?.predictions || dummyHourlyAQI;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            24-Hour AQI Forecast
          </h2>
          <p className="text-white/40 text-sm mt-0.5">AI-powered air quality predictions for your area</p>
        </div>
        <motion.button
          className="btn-primary px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
          onClick={runPrediction}
          disabled={loading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <RiBrainLine size={16} />
          )}
          Refresh Forecast
        </motion.button>
      </div>

      {/* Top Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Current AQI */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 flex flex-col items-center justify-center"
        >
          <h3 className="font-semibold text-white text-sm mb-4">Current AQI</h3>
          <AQIGauge aqi={currentAQI} size="md" />
          <div className="mt-3 text-center">
            <div className="text-xs text-white/40">Trend: {' '}
              <span style={{ color: prediction?.trend === 'Increasing' ? '#FF5252' : '#00C853' }}>
                {prediction?.trend || '↑ Increasing'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Risk Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5"
        >
          <h3 className="font-semibold text-white text-sm mb-4">Risk Assessment</h3>
          <div className="space-y-3">
            {[
              { label: 'Overall Risk', value: prediction?.riskScore || 7.2, max: 10, color: '#FF6B35', unit: '/10' },
              { label: 'Peak AQI', value: prediction?.peakAQI || 312, max: 500, color: '#D32F2F', unit: '' },
              { label: 'PM2.5 Risk', value: 68, max: 200, color: '#7C3AED', unit: 'µg/m³' },
            ].map(item => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-white/50">{item.label}</span>
                  <span className="text-xs font-bold" style={{ color: item.color }}>
                    {item.value}{item.unit}
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: item.color }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${(item.value / item.max) * 100}%` }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                  />
                </div>
              </div>
            ))}

            {prediction?.peakTime && (
              <div className="mt-3 rounded-xl p-3" style={{ background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.15)' }}>
                <div className="text-xs text-orange-300">⚠️ Peak expected at {prediction.peakTime}</div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Health Advisory */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5"
          style={{ background: 'rgba(211,47,47,0.04)', border: '1px solid rgba(211,47,47,0.12)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <RiAlertLine style={{ color: '#FF5252' }} size={16} />
            <h3 className="font-semibold text-white text-sm">Health Advisory</h3>
          </div>
          <p className="text-sm text-white/70 leading-relaxed mb-4">
            {prediction?.healthAdvisory || 'Avoid outdoor activities during peak hours. Use N95 mask if going outside.'}
          </p>
          <div className="space-y-2">
            {(prediction?.recommendations || [
              'Avoid outdoor exercise 5-9 PM',
              'Use N95 masks outdoors',
              'Keep windows closed during peak hours',
              'Run air purifiers indoors',
            ]).slice(0, 4).map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-white/60">
                <span style={{ color: '#FF5252' }}>•</span>
                {rec}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 24h Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-white text-sm">24-Hour AQI Forecast</h3>
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 rounded" style={{ background: '#00E5FF' }} /> AQI
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 rounded" style={{ background: '#7C3AED' }} /> PM2.5
            </span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="aqiGradFull" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pm25Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
            <XAxis
              dataKey="hour"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              interval={3}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={150} stroke="rgba(255,107,53,0.3)" strokeDasharray="4 4" label={{ value: 'Unhealthy', fill: 'rgba(255,107,53,0.6)', fontSize: 10 }} />
            <ReferenceLine y={100} stroke="rgba(255,179,0,0.3)" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="aqi" stroke="#00E5FF" strokeWidth={2} fill="url(#aqiGradFull)" />
            <Area type="monotone" dataKey="pm25" stroke="#7C3AED" strokeWidth={1.5} fill="url(#pm25Grad)" strokeDasharray="4 2" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Pollutants Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'PM2.5', value: dummyAQIData.pm25, unit: 'µg/m³', safe: 12, color: '#FF6B35' },
          { label: 'PM10', value: dummyAQIData.pm10, unit: 'µg/m³', safe: 50, color: '#FFB300' },
          { label: 'NO₂', value: dummyAQIData.no2, unit: 'ppb', safe: 53, color: '#7C3AED' },
          { label: 'O₃', value: dummyAQIData.o3, unit: 'ppb', safe: 70, color: '#00E5FF' },
        ].map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.05 }}
            className="glass-card p-4"
          >
            <div className="text-xs text-white/50 mb-2">{p.label}</div>
            <div className="text-2xl font-bold mb-0.5" style={{ color: p.color, fontFamily: 'Space Grotesk' }}>
              {p.value}
            </div>
            <div className="text-xs text-white/30 mb-2">{p.unit}</div>
            <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (p.value / p.safe) * 50)}%`,
                  background: p.color,
                }}
              />
            </div>
            <div className="text-xs text-white/20 mt-1">Safe: {p.safe} {p.unit}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
