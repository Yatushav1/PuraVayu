import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { RiNotification3Line, RiSearchLine, RiLeafLine } from 'react-icons/ri';
import useAuthStore from '../../store/authStore';
import useAppStore from '../../store/appStore';
import { getAQILevel } from '../../data/dummyData';

const routeTitles = {
  '/citizen/dashboard': 'Dashboard',
  '/citizen/submit-report': 'Submit Report',
  '/citizen/my-reports': 'My Reports',
  '/citizen/leaderboard': 'Leaderboard',
  '/officer/dashboard': 'Officer Dashboard',
  '/officer/reports': 'Manage Reports',
  '/officer/simulator': 'Intervention Simulator',
  '/officer/analytics': 'Analytics',
  '/app/map': 'Pollution Map',
  '/app/aqi': 'AQI Forecast',
  '/app/alerts': 'Smart Alerts',
  '/app/search': 'Search',
  '/app/report': 'Report Details',
};

function Header() {
  const { userProfile } = useAuthStore();
  const { unreadAlerts, setChatOpen } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();

  const title = Object.entries(routeTitles).find(([key]) =>
    location.pathname.startsWith(key)
  )?.[1] || 'PuraVayu';

  const currentAQI = 156;
  const aqiInfo = getAQILevel(currentAQI);

  return (
    <motion.header
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center justify-between h-16 px-6 border-b"
      style={{
        background: 'rgba(16, 24, 40, 0.8)',
        backdropFilter: 'blur(20px)',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      {/* Title */}
      <div>
        <h1 className="font-semibold text-white text-base" style={{ fontFamily: 'Space Grotesk' }}>
          {title}
        </h1>
        <p className="text-white/40 text-xs">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* AQI Widget */}
        <motion.div
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer"
          style={{
            background: aqiInfo.bg,
            border: `1px solid ${aqiInfo.color}30`,
          }}
          onClick={() => navigate('/app/aqi')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: aqiInfo.color }} />
          <span className="text-xs font-semibold" style={{ color: aqiInfo.color }}>
            AQI {currentAQI}
          </span>
          <span className="text-xs text-white/40">{aqiInfo.level}</span>
        </motion.div>

        {/* Search */}
        <motion.button
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-all"
          onClick={() => navigate('/app/search')}
          whileTap={{ scale: 0.95 }}
        >
          <RiSearchLine size={18} />
        </motion.button>

        {/* Notifications */}
        <motion.button
          className="relative w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-all"
          onClick={() => navigate('/app/alerts')}
          whileTap={{ scale: 0.95 }}
        >
          <RiNotification3Line size={18} />
          {unreadAlerts > 0 && (
            <span
              className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold"
              style={{ background: '#FF5252', color: 'white', fontSize: '9px' }}
            >
              {unreadAlerts}
            </span>
          )}
        </motion.button>

        {/* Avatar */}
        <motion.div
          className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm cursor-pointer"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
          onClick={() => navigate(userProfile?.role === 'officer' ? '/officer/profile' : '/citizen/profile')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {userProfile?.avatar || userProfile?.name?.[0]?.toUpperCase() || 'U'}
        </motion.div>

        {/* Eco Points */}
        {userProfile?.role === 'citizen' && (
          <motion.div
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
            style={{
              background: 'rgba(0, 200, 83, 0.1)',
              border: '1px solid rgba(0, 200, 83, 0.2)',
              color: '#00C853',
            }}
          >
            <RiLeafLine size={14} />
            {(userProfile?.ecoPoints || 0).toLocaleString()} pts
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}

export default Header;
