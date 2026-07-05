import { motion } from 'framer-motion';
import { RiAlertLine, RiCheckLine, RiCloseLine, RiNotification3Line } from 'react-icons/ri';
import { dummyAlerts } from '../../data/dummyData';
import { formatDistanceToNow } from 'date-fns';
import useAppStore from '../../store/appStore';

const levelConfig = {
  Red: { color: '#FF5252', bg: 'rgba(255,82,82,0.08)', border: 'rgba(255,82,82,0.15)' },
  Orange: { color: '#FF6B35', bg: 'rgba(255,107,53,0.08)', border: 'rgba(255,107,53,0.15)' },
  Yellow: { color: '#FFB300', bg: 'rgba(255,179,0,0.08)', border: 'rgba(255,179,0,0.15)' },
  Green: { color: '#00C853', bg: 'rgba(0,200,83,0.08)', border: 'rgba(0,200,83,0.15)' },
  Purple: { color: '#CE93D8', bg: 'rgba(206,147,216,0.08)', border: 'rgba(206,147,216,0.15)' },
};

export default function Alerts() {
  const { markAlertRead } = useAppStore();
  const alerts = dummyAlerts;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            Smart Alerts
          </h2>
          <p className="text-white/40 text-sm mt-0.5">
            {alerts.filter(a => !a.read).length} unread alerts
          </p>
        </div>
      </div>

      {/* Alert Cards */}
      <div className="space-y-3">
        {alerts.map((alert, i) => {
          const level = levelConfig[alert.level] || levelConfig.Yellow;
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-4"
              style={{
                background: alert.read ? undefined : level.bg,
                border: `1px solid ${alert.read ? 'rgba(255,255,255,0.06)' : level.border}`,
                opacity: alert.read ? 0.6 : 1,
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${level.color}15` }}
                >
                  <RiNotification3Line size={18} style={{ color: level.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white leading-tight">{alert.title}</h3>
                    {!alert.read && (
                      <button
                        className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/10 transition-all"
                        onClick={() => markAlertRead(alert.id)}
                      >
                        <RiCheckLine size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-white/60 mt-1 leading-relaxed">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-white/30">
                    <span
                      className="px-2 py-0.5 rounded-full font-medium"
                      style={{ background: `${level.color}15`, color: level.color }}
                    >
                      {alert.level} Alert
                    </span>
                    <span>{alert.area}</span>
                    <span>{formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Notification Settings */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Alert Preferences</h3>
        <div className="space-y-3">
          {[
            { label: 'High AQI Warnings', desc: 'Alert when AQI > 150 in your area', enabled: true },
            { label: 'Burning Activity', desc: 'Alert when burning is detected nearby', enabled: true },
            { label: 'Daily Summary', desc: 'Morning air quality briefing', enabled: false },
            { label: 'Report Updates', desc: 'Status changes on your reports', enabled: true },
          ].map((pref, i) => (
            <div key={pref.label} className="flex items-center justify-between py-1">
              <div>
                <div className="text-sm text-white/80">{pref.label}</div>
                <div className="text-xs text-white/40">{pref.desc}</div>
              </div>
              <div
                className="w-10 h-5.5 rounded-full relative cursor-pointer transition-all"
                style={{
                  background: pref.enabled ? 'linear-gradient(135deg, #00E5FF, #00C853)' : 'rgba(255,255,255,0.1)',
                  height: '22px',
                }}
              >
                <div
                  className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all"
                  style={{ left: pref.enabled ? 'calc(100% - 18px)' : '2px' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
