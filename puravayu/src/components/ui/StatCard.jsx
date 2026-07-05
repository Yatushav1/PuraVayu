import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, color = '#00E5FF', trend, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5 card-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}20` }}
        >
          {Icon && <Icon size={20} style={{ color }} />}
        </div>
        {trend !== undefined && (
          <span
            className="text-xs px-2 py-1 rounded-lg font-medium"
            style={{
              background: trend >= 0 ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)',
              color: trend >= 0 ? '#00C853' : '#FF5252',
            }}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Space Grotesk' }}>
        {value}
      </div>
      <div className="text-xs text-white/50">{title}</div>
      {subtitle && <div className="text-xs mt-1" style={{ color: `${color}80` }}>{subtitle}</div>}
    </motion.div>
  );
}
