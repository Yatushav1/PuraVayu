import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { RiMapPinLine, RiTimeLine, RiThumbUpLine, RiAlertLine } from 'react-icons/ri';
import { getSeverityColor, getAQILevel } from '../../data/dummyData';
import { formatDistanceToNow } from 'date-fns';

const statusConfig = {
  pending: { label: 'Pending', color: '#FFB300', bg: 'rgba(255,179,0,0.1)' },
  in_progress: { label: 'In Progress', color: '#00E5FF', bg: 'rgba(0,229,255,0.1)' },
  resolved: { label: 'Resolved', color: '#00C853', bg: 'rgba(0,200,83,0.1)' },
  rejected: { label: 'Rejected', color: '#FF5252', bg: 'rgba(255,82,82,0.1)' },
};

export default function ReportCard({ report, delay = 0, compact = false }) {
  const navigate = useNavigate();
  const status = statusConfig[report.status] || statusConfig.pending;
  const sevColor = getSeverityColor(report.severity);
  const aqiInfo = getAQILevel(report.estimatedAQI || 0);

  const timeStr = report.timestamp
    ? formatDistanceToNow(new Date(report.timestamp), { addSuffix: true })
    : 'Recently';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card card-hover cursor-pointer overflow-hidden"
      onClick={() => navigate(`/app/report/${report.id}`)}
    >
      {/* Image */}
      {report.imageUrl && !compact && (
        <div className="relative h-40 overflow-hidden">
          <img
            src={report.imageUrl}
            alt={report.title}
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.8)' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(26,35,50,0.9) 0%, transparent 60%)' }}
          />
          <div className="absolute top-3 right-3">
            <span
              className="text-xs px-2 py-1 rounded-lg font-medium backdrop-blur-sm"
              style={{ background: `${sevColor}20`, color: sevColor, border: `1px solid ${sevColor}30` }}
            >
              {report.severity}
            </span>
          </div>
          <div className="absolute bottom-3 left-3">
            <span
              className="text-xs px-2 py-1 rounded-lg font-medium"
              style={{ background: status.bg, color: status.color, border: `1px solid ${status.color}20` }}
            >
              {status.label}
            </span>
          </div>
        </div>
      )}

      <div className="p-4">
        {compact && (
          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: `${sevColor}15`, color: sevColor }}
            >
              {report.severity}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: status.bg, color: status.color }}
            >
              {status.label}
            </span>
          </div>
        )}

        <h3 className="font-semibold text-white text-sm mb-1.5 line-clamp-2 leading-tight">
          {report.title}
        </h3>

        {!compact && report.aiSummary && (
          <p className="text-white/50 text-xs mb-3 line-clamp-2 leading-relaxed">
            {report.aiSummary}
          </p>
        )}

        <div className="flex items-center gap-1.5 text-white/40 text-xs mb-3">
          <RiMapPinLine size={12} />
          <span className="truncate">{report.location?.address || report.area}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <RiTimeLine size={12} />
              {timeStr}
            </span>
            <span className="flex items-center gap-1">
              <RiThumbUpLine size={12} />
              {report.upvotes || 0}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-lg"
              style={{
                background: aqiInfo.bg,
                color: aqiInfo.color,
              }}
            >
              AQI ~{report.estimatedAQI}
            </span>
          </div>
        </div>

        {/* Source tag */}
        <div className="mt-3 pt-3 border-t border-white/5">
          <span
            className="text-xs px-2 py-1 rounded-lg"
            style={{ background: 'rgba(0,229,255,0.06)', color: '#00E5FF80', border: '1px solid rgba(0,229,255,0.1)' }}
          >
            🔍 {report.pollutionSource}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
