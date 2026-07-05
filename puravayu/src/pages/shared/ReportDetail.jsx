import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  RiArrowLeftLine, RiMapPinLine, RiTimeLine, RiUserLine,
  RiBrainLine, RiThumbUpLine, RiShareLine, RiDownloadLine,
} from 'react-icons/ri';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getReportById } from '../../services/reportService';
import { getRootCauseAnalysis } from '../../services/geminiService';
import { getSeverityColor, getAQILevel } from '../../data/dummyData';
import { formatDistanceToNow } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const statusConfig = {
  pending: { label: 'Pending Review', color: '#FFB300' },
  in_progress: { label: 'In Progress', color: '#00E5FF' },
  resolved: { label: 'Resolved', color: '#00C853' },
  rejected: { label: 'Rejected', color: '#FF5252' },
};

export default function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [rootCause, setRootCause] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const data = await getReportById(id);
      setReport(data);
      setLoading(false);

      if (data) {
        const rca = await getRootCauseAnalysis(data);
        setRootCause(rca);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-40 rounded-xl" />
        <div className="skeleton h-64 rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="skeleton h-32 rounded-xl" />
          <div className="skeleton h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-20">
        <div className="text-4xl mb-3">🔍</div>
        <p className="text-white/50">Report not found</p>
        <button className="btn-ghost mt-4 px-4 py-2 rounded-xl text-sm" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  const sevColor = getSeverityColor(report.severity);
  const aqiInfo = getAQILevel(report.estimatedAQI || 0);
  const status = statusConfig[report.status] || statusConfig.pending;
  const reportUrl = window.location.href;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Back */}
      <button
        className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
        onClick={() => navigate(-1)}
      >
        <RiArrowLeftLine size={16} />
        Back to Reports
      </button>

      {/* Header Card */}
      <div className="glass-card overflow-hidden">
        {report.imageUrl && (
          <div className="relative h-56">
            <img src={report.imageUrl} alt={report.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(16,24,40,1) 0%, transparent 60%)' }} />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="flex gap-2 mb-2">
                <span className="text-xs px-2 py-1 rounded-lg font-medium backdrop-blur-sm" style={{ background: `${sevColor}20`, color: sevColor }}>
                  {report.severity}
                </span>
                <span className="text-xs px-2 py-1 rounded-lg font-medium backdrop-blur-sm" style={{ background: status.color + '20', color: status.color }}>
                  {status.label}
                </span>
              </div>
            </div>
          </div>
        )}
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
              {report.title}
            </h1>
            <div className="flex gap-2 flex-shrink-0">
              <button
                className="btn-ghost p-2.5 rounded-xl"
                onClick={() => { setShowQR(!showQR); }}
                title="Share QR Code"
              >
                <RiShareLine size={16} />
              </button>
            </div>
          </div>

          {showQR && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 p-4 rounded-xl flex items-center gap-4"
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              <div className="p-2 bg-white rounded-lg">
                <QRCodeSVG value={reportUrl} size={80} />
              </div>
              <div>
                <div className="text-xs font-semibold text-white mb-1">Scan to share this report</div>
                <div className="text-xs text-white/40 break-all">{reportUrl}</div>
              </div>
            </motion.div>
          )}

          <div className="flex flex-wrap gap-3 mt-3 text-xs text-white/50">
            <span className="flex items-center gap-1">
              <RiMapPinLine size={12} /> {report.location?.address}
            </span>
            <span className="flex items-center gap-1">
              <RiTimeLine size={12} />
              {report.timestamp ? formatDistanceToNow(new Date(report.timestamp), { addSuffix: true }) : 'Recently'}
            </span>
            <span className="flex items-center gap-1">
              <RiUserLine size={12} /> {report.reporterName}
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* AI Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5"
          style={{ background: 'rgba(0,229,255,0.03)', border: '1px solid rgba(0,229,255,0.1)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <RiBrainLine style={{ color: '#00E5FF' }} size={16} />
            <h3 className="font-semibold text-white text-sm">AI Analysis</h3>
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
              {report.confidenceScore}% conf.
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[
              { label: 'Source', value: report.pollutionSource },
              { label: 'Severity', value: report.severity, color: sevColor },
              { label: 'AQI Impact', value: `+${report.estimatedAQI}`, color: aqiInfo.color },
              { label: 'Priority', value: report.priorityLevel || 'High', color: '#FFB300' },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-0.5">{item.label}</div>
                <div className="text-sm font-semibold" style={{ color: item.color || '#fff' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {report.aiSummary && (
            <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div className="text-xs text-white/40 mb-1.5">AI Summary</div>
              <div className="text-sm text-white/80 leading-relaxed">{report.aiSummary}</div>
            </div>
          )}

          {report.recommendedAction && (
            <div className="mt-3 rounded-xl p-3" style={{ background: 'rgba(0,200,83,0.05)', border: '1px solid rgba(0,200,83,0.1)' }}>
              <div className="text-xs mb-1.5" style={{ color: '#00C853' }}>Recommended Action</div>
              <div className="text-sm text-white/80 leading-relaxed">{report.recommendedAction}</div>
            </div>
          )}
        </motion.div>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card overflow-hidden"
          style={{ minHeight: '300px' }}
        >
          <div className="p-4 border-b border-white/5">
            <h3 className="font-semibold text-white text-sm">Location</h3>
            <p className="text-xs text-white/40 mt-0.5 flex items-center gap-1">
              <RiMapPinLine size={12} /> {report.location?.address}
            </p>
          </div>
          <MapContainer
            center={[report.location?.lat || 28.6139, report.location?.lng || 77.2090]}
            zoom={14}
            style={{ width: '100%', height: '220px' }}
            zoomControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[report.location?.lat || 28.6139, report.location?.lng || 77.2090]} />
          </MapContainer>
        </motion.div>
      </div>

      {/* Root Cause Analysis */}
      {rootCause && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.2)' }}>
              <RiBrainLine size={14} style={{ color: '#7C3AED' }} />
            </div>
            <h3 className="font-semibold text-white text-sm">Root Cause Analysis</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-white/40 mb-2">Primary Cause</div>
              <div className="text-sm text-white/80 leading-relaxed mb-4">{rootCause.primaryCause}</div>

              <div className="text-xs text-white/40 mb-2">Secondary Causes</div>
              <div className="space-y-1">
                {rootCause.secondaryCauses?.map((c, i) => (
                  <div key={i} className="text-sm text-white/60 flex items-start gap-1.5">
                    <span style={{ color: '#7C3AED' }}>•</span> {c}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-white/40 mb-2">Officer Recommendations</div>
              <div className="space-y-1 mb-4">
                {rootCause.officerRecommendations?.slice(0, 3).map((r, i) => (
                  <div key={i} className="text-sm text-white/60 flex items-start gap-1.5">
                    <span style={{ color: '#00C853' }}>✓</span> {r}
                  </div>
                ))}
              </div>

              <div className="text-xs text-white/40 mb-2">Citizen Actions</div>
              <div className="space-y-1">
                {rootCause.citizenRecommendations?.slice(0, 3).map((r, i) => (
                  <div key={i} className="text-sm text-white/60 flex items-start gap-1.5">
                    <span style={{ color: '#00E5FF' }}>→</span> {r}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {rootCause.healthRisks && (
            <div className="mt-4 rounded-xl p-4" style={{ background: 'rgba(255,82,82,0.06)', border: '1px solid rgba(255,82,82,0.12)' }}>
              <div className="text-xs mb-2" style={{ color: '#FF5252' }}>Health Risks</div>
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-white/40">Short-term: </span>
                  <span className="text-white/70">{rootCause.healthRisks.shortTerm}</span>
                </div>
                <div>
                  <span className="text-white/40">Long-term: </span>
                  <span className="text-white/70">{rootCause.healthRisks.longTerm}</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Tags */}
      {report.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {report.tags.map(tag => (
            <span
              key={tag}
              className="text-xs px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(0,229,255,0.06)', color: 'rgba(0,229,255,0.6)', border: '1px solid rgba(0,229,255,0.1)' }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
