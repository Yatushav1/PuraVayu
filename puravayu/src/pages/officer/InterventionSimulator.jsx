import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { RiFlaskLine, RiBrainLine, RiCheckLine, RiArrowRightLine, RiDownloadLine } from 'react-icons/ri';
import { simulateIntervention } from '../../services/geminiService';
import { dummyAQIData, getAQILevel } from '../../data/dummyData';
import AQIGauge from '../../components/ui/AQIGauge';
import toast from 'react-hot-toast';

const INTERVENTIONS = [
  { id: 'Clean Garbage', icon: '🗑️', label: 'Clean Garbage', desc: 'Deploy waste collection teams', cost: '₹15,000' },
  { id: 'Increase Watering', icon: '💧', label: 'Increase Watering', desc: 'Sprinkle roads and parks', cost: '₹8,000' },
  { id: 'Plant Trees', icon: '🌳', label: 'Plant Trees', desc: 'Urban reforestation', cost: '₹25,000' },
  { id: 'Increase Sweeping', icon: '🧹', label: 'Increase Sweeping', desc: 'Double sweeping frequency', cost: '₹12,000' },
  { id: 'Ban Burning', icon: '🚫', label: 'Ban Burning', desc: 'Enforce no-burning zone', cost: '₹5,000' },
  { id: 'Reduce Traffic', icon: '🚗', label: 'Reduce Traffic', desc: 'Odd-even restrictions', cost: '₹20,000' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-white/50 mb-1">Hour {label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: <strong>{Math.round(p.value)}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function InterventionSimulator() {
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const currentAQI = dummyAQIData.current;

  const toggle = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
    setResult(null);
  };

  const runSimulation = async () => {
    if (selected.length === 0) return toast.error('Select at least one intervention');
    setLoading(true);
    try {
      const sim = await simulateIntervention(selected, currentAQI, 'New Delhi');
      setResult(sim);
      toast.success('Simulation complete!');
    } catch {
      toast.error('Simulation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const beforeInfo = getAQILevel(result?.beforeAQI || currentAQI);
  const afterInfo = getAQILevel(result?.afterAQI || currentAQI);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
          AI Intervention Simulator
        </h2>
        <p className="text-white/40 text-sm mt-0.5">
          Simulate pollution reduction scenarios before deployment using Gemini AI
        </p>
      </div>

      {/* Intervention Selection */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Select Interventions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {INTERVENTIONS.map((inv) => {
            const isSelected = selected.includes(inv.id);
            return (
              <motion.div
                key={inv.id}
                onClick={() => toggle(inv.id)}
                className="rounded-xl p-4 cursor-pointer transition-all select-none"
                style={{
                  background: isSelected ? 'rgba(0,229,255,0.08)' : 'rgba(255,255,255,0.03)',
                  border: isSelected ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-2xl">{inv.icon}</span>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)' }}
                    >
                      <RiCheckLine size={12} style={{ color: '#101828' }} />
                    </motion.div>
                  )}
                </div>
                <div className="text-sm font-semibold text-white">{inv.label}</div>
                <div className="text-xs text-white/40 mt-0.5">{inv.desc}</div>
                <div className="text-xs mt-1.5" style={{ color: '#00C853' }}>{inv.cost}</div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
          <div className="text-sm text-white/50">
            {selected.length === 0
              ? 'Select interventions to simulate'
              : `${selected.length} intervention${selected.length > 1 ? 's' : ''} selected`}
          </div>
          <motion.button
            className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
            onClick={runSimulation}
            disabled={loading || selected.length === 0}
            style={{ opacity: selected.length === 0 ? 0.4 : 1 }}
            whileHover={{ scale: selected.length > 0 ? 1.02 : 1 }}
            whileTap={{ scale: selected.length > 0 ? 0.98 : 1 }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Simulating...
              </>
            ) : (
              <>
                <RiBrainLine size={16} />
                Run AI Simulation
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-5"
          >
            {/* Before/After */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-white text-sm mb-5 flex items-center gap-2">
                <RiFlaskLine style={{ color: '#00C853' }} />
                Simulation Results
              </h3>
              <div className="grid grid-cols-3 items-center gap-4">
                {/* Before */}
                <div className="text-center">
                  <div className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wide">Before</div>
                  <AQIGauge aqi={result.beforeAQI} size="sm" />
                  <div className="text-xs text-white/40 mt-2">Current State</div>
                </div>

                {/* Arrow + Reduction */}
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center"
                  >
                    <div
                      className="inline-flex flex-col items-center px-4 py-3 rounded-2xl"
                      style={{ background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.2)' }}
                    >
                      <div className="text-3xl font-bold" style={{ color: '#00C853', fontFamily: 'Space Grotesk' }}>
                        -{result.reductionPercentage}%
                      </div>
                      <div className="text-xs text-white/50 mt-1">AQI Reduction</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: '#00C853' }}>
                        -{result.reduction} units
                      </div>
                    </div>
                    <div className="text-3xl mt-2">→</div>
                  </motion.div>
                </div>

                {/* After */}
                <div className="text-center">
                  <div className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wide">After</div>
                  <AQIGauge aqi={result.afterAQI} size="sm" />
                  <div className="text-xs text-white/40 mt-2">Projected State</div>
                </div>
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/5">
                {[
                  { label: 'Overall Effectiveness', value: `${Math.round(result.overallEffectiveness)}%`, color: '#00C853' },
                  { label: 'Estimated Cost', value: result.estimatedTotalCost, color: '#FFB300' },
                  { label: 'Implementation', value: result.implementationTimeline, color: '#00E5FF' },
                ].map(item => (
                  <div key={item.label} className="text-center rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="text-lg font-bold" style={{ color: item.color, fontFamily: 'Space Grotesk' }}>
                      {item.value}
                    </div>
                    <div className="text-xs text-white/40 mt-0.5">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 24h Comparison Chart */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-white text-sm mb-4">24-Hour AQI Projection</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={result.hourlyProjection} margin={{ top: 10, right: 0, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="beforeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5252" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF5252" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="afterGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                  <XAxis dataKey="hour" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', paddingTop: '8px' }}
                  />
                  <Area type="monotone" dataKey="before" name="Before" stroke="#FF5252" strokeWidth={2} fill="url(#beforeGrad)" strokeDasharray="5 3" />
                  <Area type="monotone" dataKey="after" name="After" stroke="#00C853" strokeWidth={2} fill="url(#afterGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Per-intervention breakdown */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-white text-sm mb-4">Intervention Breakdown</h3>
              <div className="space-y-3">
                {result.interventionResults?.map((inv, i) => (
                  <motion.div
                    key={inv.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-xl p-4"
                    style={{ background: 'rgba(255,255,255,0.03)' }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-sm font-semibold text-white">{inv.name}</div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                          <span>Cost: {inv.estimatedCost}</span>
                          <span>Effect in: {inv.timeToEffect}</span>
                          <span
                            className="px-2 py-0.5 rounded-full font-medium"
                            style={{
                              background: inv.priority === 'High' ? 'rgba(255,82,82,0.1)' : inv.priority === 'Medium' ? 'rgba(255,179,0,0.1)' : 'rgba(0,200,83,0.1)',
                              color: inv.priority === 'High' ? '#FF5252' : inv.priority === 'Medium' ? '#FFB300' : '#00C853',
                            }}
                          >
                            {inv.priority}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold" style={{ color: '#00C853' }}>-{inv.aqiReduction} AQI</div>
                        <div className="text-xs text-white/40">{Math.round(inv.effectiveness)}% effective</div>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #00C853, #00E5FF)' }}
                        initial={{ width: '0%' }}
                        animate={{ width: `${inv.effectiveness}%` }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.1 }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* AI Recommendation */}
            <div
              className="glass-card p-5"
              style={{ background: 'rgba(0,200,83,0.04)', border: '1px solid rgba(0,200,83,0.12)' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <RiBrainLine style={{ color: '#00C853' }} size={16} />
                <h3 className="font-semibold text-white text-sm">AI Recommendation</h3>
              </div>
              <p className="text-sm text-white/70 leading-relaxed mb-3">{result.recommendation}</p>
              {result.longTermBenefits?.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {result.longTermBenefits.map((b, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-white/50">
                      <span style={{ color: '#00C853' }}>✓</span> {b}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
