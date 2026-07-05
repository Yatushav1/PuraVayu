import { motion } from 'framer-motion';
import { RiUserLine, RiLeafLine, RiTrophyLine, RiShieldLine, RiMapPinLine } from 'react-icons/ri';
import useAuthStore from '../../store/authStore';
import { BADGES, dummyReports } from '../../data/dummyData';

export default function ProfilePage() {
  const { userProfile, user } = useAuthStore();
  const badge = BADGES[userProfile?.badge || 'Eco Starter'];
  const myReports = dummyReports.filter(r => r.reporterId === userProfile?.uid || true).slice(0, 3);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
        style={{ background: 'rgba(0,229,255,0.03)', border: '1px solid rgba(0,229,255,0.1)' }}
      >
        <div className="flex items-start gap-5">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-2xl flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
          >
            {userProfile?.avatar || userProfile?.name?.[0] || 'U'}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              {userProfile?.name || 'User'}
            </h2>
            <p className="text-white/50 text-sm">{userProfile?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span
                className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
              >
                {userProfile?.role === 'officer' ? '🏛️ Municipal Officer' : '👤 Citizen'}
              </span>
              {badge && (
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{ background: `${badge.color}15`, color: badge.color }}
                >
                  {badge.icon} {userProfile?.badge}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: RiShieldLine, label: 'Reports', value: userProfile?.reportsCount || 12, color: '#00E5FF' },
          { icon: RiLeafLine, label: 'Eco Points', value: (userProfile?.ecoPoints || 340).toLocaleString(), color: '#00C853' },
          { icon: RiTrophyLine, label: 'Resolved', value: userProfile?.resolvedCount || 8, color: '#7C3AED' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-4 text-center"
          >
            <s.icon size={20} className="mx-auto mb-2" style={{ color: s.color }} />
            <div className="text-xl font-bold" style={{ color: s.color, fontFamily: 'Space Grotesk' }}>{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* All Badges */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Badges</h3>
        <div className="grid grid-cols-4 gap-3">
          {Object.entries(BADGES).map(([name, b]) => {
            const earned = (userProfile?.ecoPoints || 340) >= b.minPoints;
            return (
              <div
                key={name}
                className="text-center p-3 rounded-xl transition-all"
                style={{
                  background: earned ? `${b.color}10` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${earned ? b.color + '25' : 'rgba(255,255,255,0.06)'}`,
                  opacity: earned ? 1 : 0.4,
                }}
              >
                <div className="text-xl mb-1">{b.icon}</div>
                <div className="text-xs font-medium" style={{ color: earned ? b.color : 'rgba(255,255,255,0.3)' }}>
                  {name.split(' ')[0]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
