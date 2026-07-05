import { create } from 'zustand';

const useAppStore = create((set, get) => ({
  // Reports
  reports: [],
  filteredReports: [],
  selectedReport: null,
  
  // Map
  mapCenter: [20.5937, 78.9629],
  mapZoom: 5,
  
  // Alerts
  alerts: [],
  unreadAlerts: 0,
  
  // Notifications
  notifications: [],
  
  // UI State
  sidebarOpen: true,
  chatOpen: false,
  theme: 'dark',
  
  // Filters
  filters: {
    area: '',
    severity: '',
    source: '',
    dateFrom: '',
    dateTo: '',
    status: '',
  },

  // Stats
  stats: {
    totalReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
    avgAQI: 0,
  },

  // Actions
  setReports: (reports) => set({ 
    reports,
    stats: {
      totalReports: reports.length,
      resolvedReports: reports.filter(r => r.status === 'resolved').length,
      pendingReports: reports.filter(r => r.status === 'pending').length,
      avgAQI: reports.length > 0 
        ? Math.round(reports.reduce((sum, r) => sum + (r.estimatedAQI || 0), 0) / reports.length)
        : 0
    }
  }),
  
  setFilteredReports: (reports) => set({ filteredReports: reports }),
  setSelectedReport: (report) => set({ selectedReport: report }),
  setMapCenter: (center) => set({ mapCenter: center }),
  setMapZoom: (zoom) => set({ mapZoom: zoom }),
  setAlerts: (alerts) => set({ 
    alerts, 
    unreadAlerts: alerts.filter(a => !a.read).length 
  }),
  setNotifications: (notifications) => set({ notifications }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  clearFilters: () => set({ 
    filters: { area: '', severity: '', source: '', dateFrom: '', dateTo: '', status: '' }
  }),
  
  addReport: (report) => set((state) => ({
    reports: [report, ...state.reports]
  })),
  
  updateReport: (id, updates) => set((state) => ({
    reports: state.reports.map(r => r.id === id ? { ...r, ...updates } : r)
  })),
  
  markAlertRead: (id) => set((state) => ({
    alerts: state.alerts.map(a => a.id === id ? { ...a, read: true } : a),
    unreadAlerts: Math.max(0, state.unreadAlerts - 1)
  })),
}));

export default useAppStore;
