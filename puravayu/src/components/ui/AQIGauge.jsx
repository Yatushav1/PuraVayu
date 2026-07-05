import { motion } from 'framer-motion';
import { getAQILevel } from '../../data/dummyData';

export default function AQIGauge({ aqi = 0, size = 'md' }) {
  const { level, color } = getAQILevel(aqi);
  const maxAQI = 500;
  const percentage = Math.min(100, (aqi / maxAQI) * 100);
  const angle = -135 + (percentage / 100) * 270;

  const sizes = {
    sm: { container: 120, radius: 45, stroke: 8, fontSize: 20 },
    md: { container: 180, radius: 68, stroke: 12, fontSize: 32 },
    lg: { container: 240, radius: 90, stroke: 14, fontSize: 44 },
  };
  const s = sizes[size];
  const circumference = 2 * Math.PI * s.radius;
  const arc = circumference * 0.75;
  const offset = arc - (percentage / 100) * arc;

  return (
    <div className="flex flex-col items-center">
      <div style={{ width: s.container, height: s.container * 0.7, position: 'relative' }}>
        <svg
          width={s.container}
          height={s.container}
          style={{ position: 'absolute', top: 0, left: 0 }}
          viewBox={`0 0 ${s.container} ${s.container}`}
        >
          {/* Background arc */}
          <circle
            cx={s.container / 2}
            cy={s.container / 2}
            r={s.radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={s.stroke}
            strokeDasharray={`${arc} ${circumference - arc}`}
            strokeDashoffset={circumference * 0.125}
            strokeLinecap="round"
            transform={`rotate(135 ${s.container / 2} ${s.container / 2})`}
          />
          {/* Value arc */}
          <motion.circle
            cx={s.container / 2}
            cy={s.container / 2}
            r={s.radius}
            fill="none"
            stroke={color}
            strokeWidth={s.stroke}
            strokeDasharray={`${arc} ${circumference - arc}`}
            strokeDashoffset={circumference * 0.125 + offset}
            strokeLinecap="round"
            transform={`rotate(135 ${s.container / 2} ${s.container / 2})`}
            style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
            initial={{ strokeDashoffset: circumference * 0.125 + arc }}
            animate={{ strokeDashoffset: circumference * 0.125 + offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>

        {/* Center text */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ paddingTop: s.container * 0.1 }}
        >
          <motion.div
            className="font-bold"
            style={{ fontSize: s.fontSize, color, fontFamily: 'Space Grotesk', lineHeight: 1 }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            {aqi}
          </motion.div>
          <div className="text-white/40 text-xs mt-1">AQI</div>
        </div>
      </div>

      <div
        className="mt-2 text-sm font-semibold"
        style={{ color }}
      >
        {level}
      </div>
    </div>
  );
}
