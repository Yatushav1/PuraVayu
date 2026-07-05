import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiDashboardLine, RiMapLine, RiAlertLine, RiAddCircleLine,
  RiFileListLine, RiTrophyLine, RiBarChartLine, RiSettings3Line,
  RiMenuLine, RiCloseLine, RiLeafLine, RiSearchLine,
  RiFlaskLine, RiShieldLine, RiUserLine, RiLogoutBoxLine,
} from 'react-icons/ri';
import useAppStore from '../../store/appStore';
import useAuthStore from '../../store/authStore';
import { logoutUser } from '../../services/authService';
import toast from 'react-hot-toast';

const citizenNav = [
  { icon: RiDashboardLine, label: 'Dashboard', path: '/citizen/dashboard' },
  { icon: RiAddCircleLine, label: 'Submit Report', path: '/citizen/submit-report' },
  { icon: RiFileListLine, label: 'My Reports', path: '/citizen/my-reports' },
  { icon: RiMapLine, label: 'Pollution Map', path: '/app/map' },
  { icon: RiBarChartLine, label: 'AQI Forecast', path: '/app/aqi' },
  { icon: RiAlertLine, label: 'Alerts', path: '/app/alerts' },
  { icon: RiTrophyLine, label: 'Leaderboard', path: '/citizen/leaderboard' },
  { icon: RiSearchLine, label: 'Search', path: '/app/search' },
];

const officerNav = [
  { icon: RiDashboardLine, label: 'Dashboard', path: '/officer/dashboard' },
  { icon: RiFileListLine, label: 'All Reports', path: '/officer/reports' },
  { icon: RiFlaskLine, label: 'AI Simulator', path: '/officer/simulator' },
  { icon: RiBarChartLine, label: 'Analytics', path: '/officer/analytics' },
  { icon: RiMapLine, label: 'Pollution Map', path: '/app/map' },
  { icon: RiAlertLine, label: 'Alerts', path: '/app/alerts' },
  { icon: RiSearchLine, label: 'Search', path: '/app/search' },
];

const adminNav = [
  { icon: RiShieldLine, label: 'Admin Panel', path: '/admin' },
  { icon: RiMapLine, label: 'Pollution Map', path: '/app/map' },
  { icon: RiBarChartLine, label: 'Analytics', path: '/officer/analytics' },
];

function Sidebar({ role }) {
  const { sidebarOpen, setSidebarOpen, unreadAlerts } = useAppStore();
  const { userProfile, logout } = useAuthStore();
  const navigate = useNavigate();

  const navItems = role === 'officer' ? officerNav : role === 'admin' ? adminNav : citizenNav;

  const handleLogout = async () => {
    try {
      await logoutUser();
      logout();
      navigate('/');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Failed to logout');
    }
  };

  return (
    <motion.aside
      className="fixed left-0 top-0 h-full z-50 flex flex-col glass-dark"
      style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}
      animate={{ width: sidebarOpen ? '260px' : '72px' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/5">
        <motion.div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate('/')}
          whileHover={{ scale: 1.02 }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
          >
            PV
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="font-bold text-lg whitespace-nowrap"
                style={{ fontFamily: 'Space Grotesk', color: '#fff' }}
              >
                Pura<span style={{ color: '#00E5FF' }}>Vayu</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        <button
          className="ml-auto p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all flex-shrink-0"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <RiCloseLine size={18} /> : <RiMenuLine size={18} />}
        </button>
      </div>

      {/* Role badge */}
      {sidebarOpen && (
        <div className="px-4 py-2">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              background: role === 'officer' ? 'rgba(0,200,83,0.15)' : 'rgba(0,229,255,0.1)',
              color: role === 'officer' ? '#00C853' : '#00E5FF',
              border: `1px solid ${role === 'officer' ? 'rgba(0,200,83,0.2)' : 'rgba(0,229,255,0.2)'}`,
            }}
          >
            {role === 'officer' ? '🏛️ Officer' : role === 'admin' ? '🛡️ Admin' : '👤 Citizen'}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium relative
              ${isActive
                ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400'
                : 'text-white/50 hover:text-white/80'
              }`
            }
          >
            <item.icon size={20} className="flex-shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
            {item.label === 'Alerts' && unreadAlerts > 0 && (
              <span
                className="absolute right-2 top-2 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold"
                style={{ background: '#FF5252', color: 'white', fontSize: '10px' }}
              >
                {unreadAlerts}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-white/5 p-3">
        <NavLink
          to={role === 'officer' ? '/officer/profile' : '/citizen/profile'}
          className="sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/50 hover:text-white/80 mb-1"
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
          >
            {userProfile?.avatar || userProfile?.name?.[0] || 'U'}
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <div className="text-white/80 text-xs font-medium truncate">
                  {userProfile?.name || 'User'}
                </div>
                <div className="text-white/40 text-xs truncate">
                  {userProfile?.email || ''}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </NavLink>

        <button
          onClick={handleLogout}
          className="sidebar-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400/70 hover:text-red-400 hover:bg-red-500/5 transition-all"
        >
          <RiLogoutBoxLine size={18} className="flex-shrink-0" />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}

export default Sidebar;
