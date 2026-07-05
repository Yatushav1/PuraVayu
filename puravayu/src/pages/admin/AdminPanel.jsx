import { motion } from 'framer-motion';
import { RiUserLine, RiFileListLine, RiBarChartLine, RiShieldLine, RiSettings3Line } from 'react-icons/ri';
import { dummyReports, dummyUsers, dummyLeaderboard } from '../../data/dummyData';
import StatCard from '../../components/ui/StatCard';

export default function AdminPanel() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>Admin Panel</h2>
        <p className="text-white/40 text-sm mt-0.5">Platform management and oversight</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value="12,847" icon={RiUserLine} color="#00E5FF" delay={0} />
        <StatCard title="Total Reports" value={dummyReports.length} icon={RiFileListLine} color="#00C853" delay={0.05} />
        <StatCard title="AI Analyses" value="9,234" icon={RiBarChartLine} color="#7C3AED" delay={0.1} />
        <StatCard title="Officers" value="248" icon={RiShieldLine} color="#FFB300" delay={0.15} />
      </div>

      {/* Users Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <h3 className="font-semibold text-white text-sm">Recent Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['Name', 'Email', 'Role', 'Reports', 'Eco Points', 'Badge'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-white/40">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dummyLeaderboard.slice(0, 6).map((u, i) => (
                <motion.tr
                  key={u.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/2 transition-all"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                        style={{ background: 'linear-gradient(135deg, #00E5FF20, #00C85320)', color: '#00E5FF' }}>
                        {u.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <span className="text-white/80 font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white/40">{u.name.toLowerCase().replace(' ','.')}@email.com</td>
                  <td className="px-5 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>Citizen</span>
                  </td>
                  <td className="px-5 py-3 text-white/60">{u.reports}</td>
                  <td className="px-5 py-3 font-medium" style={{ color: '#00C853' }}>{u.points.toLocaleString()}</td>
                  <td className="px-5 py-3 text-white/60">{u.badge}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
