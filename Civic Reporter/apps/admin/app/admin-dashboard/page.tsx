"use client";
import React from 'react';

export default function Page() {
  const [token, setToken] = React.useState<string>("");
  const [status, setStatus] = React.useState<string>("");
  const [category, setCategory] = React.useState<string>("");
  const [reports, setReports] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [selectedReport, setSelectedReport] = React.useState<any>(null);
  const [showModal, setShowModal] = React.useState<boolean>(false);
  const [loadError, setLoadError] = React.useState<string>("");
  const chartCategoryRef = React.useRef<any>(null);
  const chartStatusRef = React.useRef<any>(null);
  const chartTimeRef = React.useRef<any>(null);

  React.useEffect(() => {
    const t = window.localStorage.getItem('admin_token') || '';
    setToken(t);
    if (t) fetchReports(t);
    
    // Initialize map after component mounts
    setTimeout(() => {
      initMap();
    }, 100);
  }, []);

  React.useEffect(() => {
    // Update map markers when reports change
    if (window.map && reports.length > 0) {
      updateMapMarkers(reports);
    }
    // Build charts
    try {
      const Chart = (window as any).Chart;
      if (!Chart) return;
      const byCategory: Record<string, number> = {};
      const byStatus: Record<string, number> = {};
      const byDate: Record<string, number> = {};
      reports.forEach((r: any) => {
        byCategory[r.category] = (byCategory[r.category] || 0) + 1;
        byStatus[r.status] = (byStatus[r.status] || 0) + 1;
        const d = new Date(r.createdAt).toLocaleDateString();
        byDate[d] = (byDate[d] || 0) + 1;
      });
      const catCtx = document.getElementById('chartCategory') as any;
      const statCtx = document.getElementById('chartStatus') as any;
      const timeCtx = document.getElementById('chartTime') as any;
      // Destroy previous instances to prevent growth/infinite scroll
      if (chartCategoryRef.current) { chartCategoryRef.current.destroy(); chartCategoryRef.current = null; }
      if (chartStatusRef.current) { chartStatusRef.current.destroy(); chartStatusRef.current = null; }
      if (chartTimeRef.current) { chartTimeRef.current.destroy(); chartTimeRef.current = null; }
      if (catCtx) chartCategoryRef.current = new Chart(catCtx, { type: 'bar', data: { labels: Object.keys(byCategory), datasets: [{ label: 'Reports', data: Object.values(byCategory), backgroundColor: '#6366f1' }] }, options: { plugins: { legend: { display: false } }, responsive: true, maintainAspectRatio: false } });
      if (statCtx) chartStatusRef.current = new Chart(statCtx, { type: 'doughnut', data: { labels: Object.keys(byStatus), datasets: [{ data: Object.values(byStatus), backgroundColor: ['#f59e0b','#3b82f6','#10b981','#ef4444'] }] }, options: { responsive: true, maintainAspectRatio: false } });
      if (timeCtx) chartTimeRef.current = new Chart(timeCtx, { type: 'line', data: { labels: Object.keys(byDate), datasets: [{ label: 'Reports', data: Object.values(byDate), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,.2)', fill: true }] }, options: { responsive: true, maintainAspectRatio: false } });
    } catch (_) {}
  }, [reports]);

  const fetchReports = async (authToken?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      const allowedStatus = new Set(['SUBMITTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED']);
      if (status && allowedStatus.has(status)) params.append('status', status);
      if (category) params.append('category', category);
      const res = await fetch(`http://localhost:4000/api/reports?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${authToken || token}` }
      });
      if (!res.ok) {
        let detail = '';
        try { const j = await res.json(); detail = j.error || JSON.stringify(j); } catch { detail = await res.text(); }
        throw new Error(`Failed to load reports (${res.status}): ${detail}`);
      }
      const json = await res.json();
      setReports(json.data.reports || []);
      setLoadError("");
    } catch (e: any) {
      console.error('Load reports error:', e);
      setLoadError(e.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (reportId: string, newStatus: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update report');
      fetchReports(); // Refresh the list
      setShowModal(false);
    } catch (e: any) {
      alert(e.message || 'Failed to update');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
      case 'Pending': return '#f59e0b';
      case 'ACKNOWLEDGED':
      case 'IN_PROGRESS':
      case 'InProgress': return '#3b82f6';
      case 'RESOLVED':
      case 'Resolved': return '#10b981';
      case 'Rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getDisplayStatus = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return 'Pending';
      case 'ACKNOWLEDGED': return 'Acknowledged';
      case 'IN_PROGRESS': return 'In Progress';
      case 'RESOLVED': return 'Resolved';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return '#dc2626';
      case 'High': return '#ea580c';
      case 'Medium': return '#d97706';
      case 'Low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  // Map functions
  const initMap = () => {
    if (typeof window === 'undefined' || !window.L) return;
    
    const JHARKHAND_BOUNDS = [[21.0, 83.0], [25.0, 88.0]];
    window.map = window.L.map('admin-map', {
      maxBounds: JHARKHAND_BOUNDS,
      maxBoundsViscosity: 1.0,
      minZoom: 7,
      maxZoom: 18
    }).setView([23.6102, 85.2799], 8);
    
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(window.map);
    
    window.markers = [];
  };

  const updateMapMarkers = (reportsToShow: any[]) => {
    if (typeof window === 'undefined' || !window.map || !window.L) return;
    
    // Clear existing markers
    if (window.markers) {
      window.markers.forEach((marker: any) => window.map.removeLayer(marker));
    }
    window.markers = [];
    
    // Add new markers
    reportsToShow.forEach((report: any) => {
      if (!report.latitude || !report.longitude) return;
      
      const marker = window.L.marker([report.latitude, report.longitude])
        .addTo(window.map)
        .bindPopup(`
          <b>${report.category}</b><br>
          ${report.description || ''}<br>
          Status: ${report.status}<br>
          Priority: ${report.priority}<br>
          <button onclick="window.selectReport('${report._id}')" style="margin-top: 8px; padding: 4px 8px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">
            View Details
          </button>
        `);
      window.markers.push(marker);
    });
  };

  // Make functions globally available
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.updateMapMarkers = updateMapMarkers;
      window.selectReport = (reportId: string) => {
        const report = reports.find(r => r._id === reportId);
        if (report) {
          setSelectedReport(report);
          setShowModal(true);
        }
      };
    }
  }, [reports]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Admin Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-landmark text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Civic Reporter Admin
                </h1>
                <p className="text-xs text-gray-500">Municipal Management Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{reports.length}</div>
                  <div className="text-xs text-gray-500">Total Reports</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-600">{reports.filter(r => r.status === 'SUBMITTED').length}</div>
                  <div className="text-xs text-gray-500">Pending</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-emerald-600">{reports.filter(r => r.status === 'RESOLVED').length}</div>
                  <div className="text-xs text-gray-500">Resolved</div>
                </div>
              </div>
              
              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">A</span>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-900">Administrator</p>
                  <p className="text-xs text-gray-500">admin@civic.local</p>
                </div>
                <button 
                  onClick={() => window.location.href = '/login'}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <i className="fas fa-sign-out-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-80 bg-white/70 backdrop-blur-sm border-r border-gray-200/50 min-h-screen">
          <div className="p-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-xl text-white">
                <div className="text-2xl font-bold">{reports.length}</div>
                <div className="text-xs opacity-90">Total Reports</div>
              </div>
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-4 rounded-xl text-white">
                <div className="text-2xl font-bold">{reports.filter(r => r.status === 'SUBMITTED').length}</div>
                <div className="text-xs opacity-90">Pending</div>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-4 rounded-xl text-white">
                <div className="text-2xl font-bold">{reports.filter(r => r.status === 'IN_PROGRESS').length}</div>
                <div className="text-xs opacity-90">In Progress</div>
              </div>
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4 rounded-xl text-white">
                <div className="text-2xl font-bold">{reports.filter(r => r.status === 'RESOLVED').length}</div>
                <div className="text-xs opacity-90">Resolved</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3 mb-8">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Quick Actions</h3>
              <button className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                <i className="fas fa-chart-bar text-lg"></i>
                <span className="font-semibold">Analytics</span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
                <i className="fas fa-users text-lg"></i>
                <span>Manage Users</span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
                <i className="fas fa-cog text-lg"></i>
                <span>Settings</span>
              </button>
            </div>

            {/* Filters */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Filters</h3>
              
              <div>
                <label className="block text-xs text-gray-500 mb-2">Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-3 text-sm border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                >
                  <option value="">All Statuses</option>
                  <option value="SUBMITTED">Pending</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-2">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 text-sm border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                >
                  <option value="">All Categories</option>
                  <option value="Pothole">Pothole</option>
                  <option value="Street Light">Street Light</option>
                  <option value="Garbage">Garbage</option>
                  <option value="Water Leak">Water Leak</option>
                  <option value="Sewage">Sewage</option>
                  <option value="Traffic Signal">Traffic Signal</option>
                  <option value="Road Damage">Road Damage</option>
                  <option value="Tree Fall">Tree Fall</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <button
                onClick={fetchReports}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:shadow-none"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Loading...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <i className="fas fa-sync-alt"></i>
                    Refresh Reports
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">

          {/* Map Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <i className="fas fa-map-marked-alt text-white"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">All Reports Map</h2>
                  <p className="text-sm text-gray-600">Monitor all reported issues across Jharkhand</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {reports.length} Reports
                </div>
                <button 
                  onClick={() => {
                    if (window.updateMapMarkers) {
                      window.updateMapMarkers(reports);
                    }
                  }}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Refresh Map"
                >
                  <i className="fas fa-sync-alt"></i>
                </button>
              </div>
            </div>
            <div id="admin-map" className="rounded-xl overflow-hidden shadow-lg" style={{ height: '500px' }}></div>
          </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6" style={{height:'280px'}}>
            <h3 className="font-semibold text-gray-900 mb-3">Reports per Category</h3>
            <div style={{position:'relative',height:'220px'}}>
              <canvas id="chartCategory"></canvas>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6" style={{height:'280px'}}>
            <h3 className="font-semibold text-gray-900 mb-3">Status Distribution</h3>
            <div style={{position:'relative',height:'220px'}}>
              <canvas id="chartStatus"></canvas>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6" style={{height:'280px'}}>
            <h3 className="font-semibold text-gray-900 mb-3">Reports Over Time</h3>
            <div style={{position:'relative',height:'220px'}}>
              <canvas id="chartTime"></canvas>
            </div>
          </div>
        </div>

        {/* Reports Table */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                  <i className="fas fa-list text-white"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Reports Management</h2>
                  <p className="text-sm text-gray-600">Manage and track all reported issues</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Search by id, category, citizen..."
                  onChange={(e) => {
                    const q = e.target.value.toLowerCase();
                    const filtered = reports.filter((r: any) =>
                      r.id.toLowerCase().includes(q) ||
                      (r.category||'').toLowerCase().includes(q) ||
                      (r.citizen?.name||'').toLowerCase().includes(q)
                    );
                    setReports(filtered.length ? filtered : reports);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <div className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  {reports.length} Total
                </div>
              </div>
            </div>
            {loadError && (
              <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
                {loadError}
              </div>
            )}

            {reports.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-4 font-semibold text-gray-700">ID</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Category</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Priority</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Created</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report, index) => (
                      <tr key={report.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-sm text-gray-600 font-mono">
                          {report.id.slice(-8)}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="font-medium text-gray-900">{report.category}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span 
                            className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                            style={{ backgroundColor: getStatusColor(report.status) }}
                          >
                            {getDisplayStatus(report.status)}
                          </span>
                        </td>
                        <td className="p-4">
                          <span 
                            className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                            style={{ backgroundColor: getPriorityColor(report.priority) }}
                          >
                            {report.priority || 'Medium'}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => { setSelectedReport(report); setShowModal(true); }}
                            className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-lg text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
                          >
                            <i className="fas fa-eye mr-1"></i>
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-inbox text-gray-400 text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No reports found</h3>
                <p className="text-gray-600">
                  {token ? 'No reports match your current filters. Try adjusting your filter settings.' : 'Please authenticate first'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '1rem',
            padding: '2rem',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                Report Details
              </h3>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '0.25rem' }}>Status</label>
                  <select
                    value={selectedReport.status}
                    onChange={(e) => setSelectedReport({...selectedReport, status: e.target.value})}
                    style={{
                      width: '100%',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '0.75rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="InProgress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '0.25rem' }}>Priority</label>
                  <select
                    value={selectedReport.priority}
                    onChange={(e) => setSelectedReport({...selectedReport, priority: e.target.value})}
                    style={{
                      width: '100%',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '0.75rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '0.25rem' }}>Description</label>
                <div style={{
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  background: '#f9fafb',
                  minHeight: '100px'
                }}>
                  {selectedReport.description || 'No description provided'}
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '0.25rem' }}>Category</label>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{selectedReport.category}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '0.25rem' }}>Created</label>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{new Date(selectedReport.createdAt).toLocaleString()}</div>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => updateReportStatus(selectedReport._id, selectedReport.status)}
                style={{
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


