import { motion } from 'framer-motion';
import { RiTrophyLine, RiLeafLine, RiFireLine } from 'react-icons/ri';
import { dummyLeaderboard, BADGES } from '../../data/dummyData';
import useAuthStore from '../../store/authStore';

const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32'];

export default function Leaderboard() {
  const { userProfile } = useAuthStore();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Space Grotesk' }}>
          🏆 Eco Warriors Leaderboard
        </h2>
        <p className="text-white/50 text-sm">Top citizens fighting pollution in their communities</p>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4 items-end">
        {[dummyLeaderboard[1], dummyLeaderboard[0], dummyLeaderboard[2]].map((user, i) => {
          const actualRank = i === 1 ? 1 : i === 0 ? 2 : 3;
          const heights = ['h-32', 'h-40', 'h-28'];
          return (
            <motion.div
              key={user.rank}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card p-4 text-center flex flex-col items-center justify-end ${heights[i]}`}
              style={{ border: `1px solid ${rankColors[actualRank - 1]}25` }}
            >
              <div className="text-2xl mb-1">{BADGES[user.badge]?.icon || '🌱'}</div>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-1"
                style={{ background: rankColors[actualRank - 1], color: '#101828' }}
              >
                {actualRank}
              </div>
              <div className="text-xs font-semibold text-white truncate w-full">{user.name}</div>
              <div className="text-xs font-bold mt-0.5" style={{ color: rankColors[actualRank - 1] }}>
                {user.points.toLocaleString()} pts
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full list */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <h3 className="font-semibold text-white text-sm">All Rankings</h3>
        </div>
        <div className="divide-y divide-white/5">
          {dummyLeaderboard.map((user, i) => {
            const isMe = user.name === userProfile?.name;
            const badge = BADGES[user.badge];
            return (
              <motion.div
                key={user.rank}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 hover:bg-white/3 transition-all"
                style={isMe ? { background: 'rgba(0,229,255,0.04)' } : {}}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{
                    background: i < 3 ? `${rankColors[i]}15` : 'rgba(255,255,255,0.05)',
                    color: i < 3 ? rankColors[i] : 'rgba(255,255,255,0.4)',
                  }}
                >
                  {i < 3 ? <RiTrophyLine size={16} /> : user.rank}
                </div>

                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #00E5FF20, #00C85320)', color: '#00E5FF' }}
                >
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{user.name}</span>
                    {isMe && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(0,229,255,0.15)', color: '#00E5FF' }}>You</span>}
                  </div>
                  <div className="text-xs text-white/40 flex items-center gap-2 mt-0.5">
                    <span>{badge?.icon} {user.badge}</span>
                    <span>·</span>
                    <span>{user.reports} reports</span>
                    <span>·</span>
                    <span>{user.area}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color: i < 3 ? rankColors[i] : '#00C853' }}>
                    {user.points.toLocaleString()}
                  </div>
                  <div className="text-xs text-white/30">eco pts</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Badges guide */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Badge System</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(BADGES).map(([name, badge]) => (
            <div
              key={name}
              className="text-center p-3 rounded-xl"
              style={{ background: `${badge.color}08`, border: `1px solid ${badge.color}15` }}
            >
              <div className="text-xl mb-1">{badge.icon}</div>
              <div className="text-xs font-medium text-white/80">{name}</div>
              <div className="text-xs text-white/40 mt-0.5">{badge.minPoints}+ pts</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
