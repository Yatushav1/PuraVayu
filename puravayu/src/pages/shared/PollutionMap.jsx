import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { dummyReports, getSeverityColor, getAQILevel } from '../../data/dummyData';
import { RiMapPinLine, RiFilterLine, RiTimeLine } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const createCustomIcon = (color, size = 30) => L.divIcon({
  className: '',
  html: `
    <div style="
      width: ${size}px; height: ${size}px;
      background: ${color};
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid rgba(255,255,255,0.4);
      box-shadow: 0 4px 12px ${color}60;
    "></div>
  `,
  iconSize: [size, size],
  iconAnchor: [size / 2, size],
});

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 5);
  }, [center]);
  return null;
}

export default function PollutionMap() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  const severities = ['All', 'Critical', 'High', 'Medium', 'Low'];

  const filteredReports = filter === 'All'
    ? dummyReports
    : dummyReports.filter(r => r.severity === filter);

  const defaultCenter = [22.5937, 78.9629];

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
            Pollution Map
          </h2>
          <p className="text-white/40 text-sm mt-0.5">
            Real-time hyperlocal pollution monitoring
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={`btn-ghost px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 ${showHeatmap ? 'border-cyan-500/30 text-cyan-400' : ''}`}
            onClick={() => setShowHeatmap(!showHeatmap)}
          >
            Heatmap
          </button>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap">
        {severities.map(s => {
          const color = s === 'All' ? '#00E5FF' : getSeverityColor(s);
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
              style={{
                background: filter === s ? `${color}20` : 'rgba(255,255,255,0.04)',
                color: filter === s ? color : 'rgba(255,255,255,0.4)',
                border: filter === s ? `1px solid ${color}30` : '1px solid transparent',
              }}
            >
              {s} {s !== 'All' && `(${dummyReports.filter(r => r.severity === s).length})`}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-4 gap-4" style={{ height: 'calc(100vh - 280px)' }}>
        {/* Map */}
        <div className="lg:col-span-3 rounded-2xl overflow-hidden" style={{ minHeight: '500px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={5}
            style={{ width: '100%', height: '100%', minHeight: '500px', borderRadius: '16px' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Heatmap circles */}
            {showHeatmap && filteredReports.map(report => {
              const color = getSeverityColor(report.severity);
              return (
                <CircleMarker
                  key={`heat_${report.id}`}
                  center={[report.location.lat, report.location.lng]}
                  radius={40}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.12,
                    color: color,
                    weight: 0,
                  }}
                />
              );
            })}

            {/* Markers */}
            {filteredReports.map(report => {
              const color = getSeverityColor(report.severity);
              const aqiInfo = getAQILevel(report.estimatedAQI);
              return (
                <Marker
                  key={report.id}
                  position={[report.location.lat, report.location.lng]}
                  icon={createCustomIcon(color, 28)}
                  eventHandlers={{ click: () => setSelectedReport(report) }}
                >
                  <Popup>
                    <div style={{ minWidth: '240px', fontFamily: 'Inter, sans-serif' }}>
                      {report.imageUrl && (
                        <img
                          src={report.imageUrl}
                          alt=""
                          style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <div style={{ fontWeight: 600, color: '#fff', fontSize: '13px', marginBottom: '4px' }}>
                        {report.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>
                        📍 {report.location.address}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: `${color}20`, color }}>
                          {report.severity}
                        </span>
                        <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: `${aqiInfo.bg}`, color: aqiInfo.color }}>
                          AQI ~{report.estimatedAQI}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', marginBottom: '8px', lineHeight: '1.4' }}>
                        {report.aiSummary?.slice(0, 100)}...
                      </div>
                      <button
                        onClick={() => navigate(`/app/report/${report.id}`)}
                        style={{
                          width: '100%', padding: '6px', borderRadius: '8px', border: 'none',
                          background: 'linear-gradient(135deg, #00E5FF, #00C853)',
                          color: '#101828', fontWeight: 600, fontSize: '12px', cursor: 'pointer',
                        }}
                      >
                        View Full Report →
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Sidebar */}
        <div className="space-y-3 overflow-y-auto">
          <div className="glass-card p-4">
            <h3 className="font-semibold text-white text-xs mb-3">Active Reports</h3>
            <div className="space-y-1">
              {['Critical', 'High', 'Medium', 'Low'].map(sev => {
                const count = dummyReports.filter(r => r.severity === sev).length;
                const color = getSeverityColor(sev);
                return (
                  <div key={sev} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                      <span className="text-xs text-white/60">{sev}</span>
                    </div>
                    <span className="text-xs font-semibold" style={{ color }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent pins */}
          <div className="glass-card p-4">
            <h3 className="font-semibold text-white text-xs mb-3">Recent Reports</h3>
            <div className="space-y-3">
              {filteredReports.slice(0, 5).map(r => {
                const color = getSeverityColor(r.severity);
                return (
                  <motion.div
                    key={r.id}
                    className="cursor-pointer hover:bg-white/3 p-2 rounded-lg transition-all"
                    onClick={() => navigate(`/app/report/${r.id}`)}
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ background: color }} />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white/80 line-clamp-1">{r.title}</div>
                        <div className="text-xs text-white/30 flex items-center gap-1 mt-0.5">
                          <RiMapPinLine size={10} />
                          <span className="truncate">{r.location?.address?.split(',')[0]}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
