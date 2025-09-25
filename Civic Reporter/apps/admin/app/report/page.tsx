"use client";
import React from 'react';
import { useRouter } from 'next/navigation';

export default function ReportPage() {
  const router = useRouter();
  const [token, setToken] = React.useState<string>("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState("Pothole");
  const [lat, setLat] = React.useState(0);
  const [lng, setLng] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [reports, setReports] = React.useState<any[]>([]);
  
  // Debug: Track reports state changes
  React.useEffect(() => {
    console.log('Reports state updated:', reports);
    console.log('Reports count:', reports.length);
  }, [reports]);
  const [view, setView] = React.useState<'map' | 'form' | 'list'>('map');
  const [filterStatus, setFilterStatus] = React.useState("");
  const [filterCategory, setFilterCategory] = React.useState("");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [user, setUser] = React.useState<any>(null);
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [loginError, setLoginError] = React.useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = React.useState(false);

  React.useEffect(() => {
    const t = localStorage.getItem('auth_token');
    console.log('🔐 Auth token from localStorage:', t ? 'Found' : 'Not found');
    
    if (!t) {
      console.log('❌ No auth token, redirecting to login');
      router.push('/login');
      return;
    }
    
    // Try to decode the JWT to see user info (for debugging)
    try {
      const tokenParts = t.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        console.log('🎯 Token payload:', { sub: payload.sub, role: payload.role, exp: payload.exp });
        console.log('🕒 Token expires:', new Date(payload.exp * 1000));
        console.log('⏰ Current time:', new Date());
        console.log('🔍 Token valid:', payload.exp * 1000 > Date.now());
      }
    } catch (e) {
      console.error('❌ Failed to decode token:', e);
    }
    
    setToken(t);
    fetchMyReports(t);
    // Try to get current location (optional)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
      });
    }
    
    // Initialize map after component mounts
    setTimeout(() => {
      initMap();
    }, 100);
  }, [router]);

  const fetchMyReports = async (authToken: string) => {
    try {
      console.log('Fetching reports with token:', authToken ? 'Token exists' : 'No token');
      const res = await fetch('http://localhost:4000/api/reports/my-reports', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      console.log('API Response status:', res.status);
      if (!res.ok) {
        const errorText = await res.text();
        console.error('API Error:', errorText);
        throw new Error(`Failed to fetch reports: ${res.status} ${errorText}`);
      }
      const json = await res.json();
      console.log('API Response:', json);
      console.log('Reports data:', json.data?.reports);
      setReports(json.data?.reports || []);
    } catch (e: any) {
      console.error('Failed to fetch reports:', e.message);
    }
  };

  const onPhotoSelected = async (file?: File) => {
    try {
      const selected = file;
      if (!selected) return;
      setPhoto(selected);
      const exifr: any = (window as any).exifr;
      if (exifr && typeof exifr.gps === 'function') {
        const gps = await exifr.gps(selected).catch(() => null);
        if (gps && gps.latitude && gps.longitude) {
          setLat(gps.latitude);
          setLng(gps.longitude);
        }
      }
    } catch (_) {
      // Ignore EXIF failures; fallback to browser geolocation/manual entry
    }
  };

  const submitReport = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:4000/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          description,
          category,
          location: { lat, long: lng }
        })
      });
      if (!res.ok) throw new Error('Failed to submit report');
      alert('Report submitted!');
      setDescription("");
      setView('list');
      fetchMyReports(token);
    } catch (e: any) {
      alert(e.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'ACKNOWLEDGED':
      case 'InProgress': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
      case 'RESOLVED':
      case 'Resolved': return 'bg-emerald-100 text-emerald-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const filteredReports = reports.filter(r => 
    r && (!filterStatus || r.status === filterStatus) && 
    (!filterCategory || r.category === filterCategory)
  );

  React.useEffect(() => {
    // Update map markers when reports change
    if (window.map && reports.length > 0) {
      updateMapMarkers(filteredReports);
    }
  }, [reports, filteredReports]);

  // Map functions
  const initMap = () => {
    if (typeof window === 'undefined' || !window.L) return;
    
    const JHARKHAND_BOUNDS = [[21.0, 83.0], [25.0, 88.0]];
    window.map = window.L.map('map', {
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
    
    // Add new markers (category-colored icons)
    reportsToShow.forEach((report: any) => {
      if (!report.latitude || !report.longitude) return;
      const categoryColor: any = {
        'Pothole': 'red',
        'Street Light': 'yellow',
        'Garbage': 'green',
        'Water Leak': 'blue',
        'Sewage': 'purple',
        'Traffic Signal': 'orange',
        'Road Damage': 'red',
        'Tree Fall': 'green',
        'Electricity': 'blue',
        'Other': 'gray'
      };
      const color = categoryColor[report.category] || 'gray';
      const icon = window.L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 0 2px rgba(0,0,0,.15)"></div>`
      });

      const marker = window.L.marker([report.latitude, report.longitude], { icon })
        .addTo(window.map)
        .bindPopup(`
          <b>${report.category}</b><br>
          ${report.description || ''}<br>
          Status: ${report.status}<br>
          Priority: ${report.priority}
        `, { autoPan: true, className: 'animated-popup' });
      window.markers.push(marker);
    });
  };

  // Make functions globally available
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.updateMapMarkers = updateMapMarkers;
    }
  }, []);

  // Re-initialize map whenever user switches back to the map view
  React.useEffect(() => {
    if (view !== 'map') return;
    // Give DOM a tick to render the #map container
    const timer = setTimeout(() => {
      try {
        const container = document.getElementById('map');
        if (!container) return;
        // If a previous Leaflet map exists, remove it to avoid "Map container is already initialized" errors
        if ((window as any).map && typeof (window as any).map.remove === 'function') {
          (window as any).map.remove();
          (window as any).map = undefined;
        }
        initMap();
       // Ensure map sizes properly if container was hidden before
        setTimeout(() => {
          try { (window as any).map && (window as any).map.invalidateSize?.(); } catch {}
        }, 50);
        // After init, populate markers for the current (filtered) reports
        if ((window as any).updateMapMarkers) {
          (window as any).updateMapMarkers(filteredReports);
        }
      } catch (_) {
        // noop
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [view, filteredReports]);

  // Tear down any existing Leaflet map when leaving the map view to avoid overlay artifacts
  React.useEffect(() => {
    if (view === 'map') return;
    try {
      if ((window as any).map && typeof (window as any).map.remove === 'function') {
        (window as any).map.remove();
        (window as any).map = undefined;
      }
      // Remove any stray Leaflet control containers that might remain in the DOM
      const leftoverControls = document.querySelectorAll('.leaflet-control-container');
      leftoverControls.forEach((el) => el.parentElement?.classList.contains('leaflet-container') ? null : el.remove());
    } catch (_) {
      // noop
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-landmark text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Civic Reporter
                </h1>
                <p className="text-xs text-gray-500">Citizen Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="fas fa-bell text-lg"></i>
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
              
              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {user?.name?.charAt(0) || 'C'}
                  </span>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name || 'Citizen'}</p>
                  <p className="text-xs text-gray-500">{user?.email || 'demo@citizen.com'}</p>
                </div>
                <button 
                  onClick={() => { localStorage.removeItem('auth_token'); router.push('/login'); }}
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
        <div className={`${sidebarOpen ? 'w-80' : 'w-16'} transition-all duration-300 bg-white/70 backdrop-blur-sm border-r border-gray-200/50 min-h-screen`}>
          <div className="p-4">
            {/* Toggle Button */}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mb-4"
            >
              <i className={`fas fa-chevron-${sidebarOpen ? 'left' : 'right'} text-lg`}></i>
            </button>

            {sidebarOpen && (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-xl text-white">
                    <div className="text-2xl font-bold">{reports.length}</div>
                    <div className="text-xs opacity-90">Total Reports</div>
                  </div>
                  <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 rounded-xl text-white">
                    <div className="text-2xl font-bold">{reports.filter(r => r.status === 'RESOLVED').length}</div>
                    <div className="text-xs opacity-90">Resolved</div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-2 mb-6">
                  <button 
                    onClick={() => setView('form')}
                    className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <i className="fas fa-plus text-lg"></i>
                    <span className="font-semibold">New Report</span>
                  </button>
                  
                  <button 
                    onClick={() => setView('list')}
                    className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <i className="fas fa-list text-lg"></i>
                    <span>My Reports</span>
                  </button>

                  <button 
                    onClick={() => setView('map')}
                    className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <i className="fas fa-map text-lg"></i>
                    <span>Map</span>
                  </button>
                </div>

                {/* Filters */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Filters</h3>
                  
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Status</label>
                    <select 
                      value={filterStatus} 
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full p-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="">All Statuses</option>
                      <option value="SUBMITTED">Pending</option>
                      <option value="ACKNOWLEDGED">Acknowledged</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Category</label>
                    <select 
                      value={filterCategory} 
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full p-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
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
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Filter Chips above content when in map/list */}
          {view !== 'form' && (
            <div className="mb-4 flex flex-wrap gap-2">
              <button onClick={() => setFilterCategory('')} className={`px-3 py-1 rounded-full text-sm border ${filterCategory === '' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>All</button>
              {['Pothole','Street Light','Garbage','Water Leak','Sewage','Traffic Signal','Road Damage','Tree Fall','Electricity','Other'].map(c => (
                <button key={c} onClick={() => setFilterCategory(c)} className={`px-3 py-1 rounded-full text-sm border ${filterCategory === c ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>{c}</button>
              ))}
              <div className="ml-auto flex items-center gap-2">
                <select value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)} className="px-3 py-1 rounded-full text-sm border border-gray-300 bg-white">
                  <option value="">All Status</option>
                  <option value="SUBMITTED">Pending</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
            </div>
          )}

          {view === 'form' ? (
            <div className="space-y-6">
              {/* Report Form Card */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-plus text-white text-xl"></i>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Submit New Report</h2>
                    <p className="text-gray-600">Help improve your community by reporting issues</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Issue Description</label>
                    <textarea 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      rows={4} 
                      className="w-full border-2 border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 resize-none"
                      placeholder="Describe the issue in detail. Be specific about the location and severity..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                    <select 
                      value={category} 
                      onChange={(e) => setCategory(e.target.value)} 
                      className="w-full border-2 border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200"
                    >
                      <option>Pothole</option>
                      <option>Street Light</option>
                      <option>Garbage</option>
                      <option>Water Leak</option>
                      <option>Sewage</option>
                      <option>Traffic Signal</option>
                      <option>Road Damage</option>
                      <option>Tree Fall</option>
                      <option>Electricity</option>
                      <option>Other</option>
                    </select>
                  </div>
                  
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Photo (optional)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => onPhotoSelected(e.target.files?.[0] || undefined)}
                      className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                    />
                    <p className="text-xs text-gray-500 mt-2">If the image contains GPS EXIF data, latitude and longitude will auto-fill.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Location</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Latitude</label>
                        <input 
                          type="number" 
                          value={lat} 
                          onChange={(e) => setLat(parseFloat(e.target.value))} 
                          placeholder="Auto-detected"
                          className="w-full border-2 border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Longitude</label>
                        <input 
                          type="number" 
                          value={lng} 
                          onChange={(e) => setLng(parseFloat(e.target.value))} 
                          placeholder="Auto-detected"
                          className="w-full border-2 border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-2">
                    <button 
                      onClick={submitReport} 
                      disabled={loading || !description.trim()}
                      className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:shadow-none"
                    >
                      {loading ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Submitting Report...
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <i className="fas fa-paper-plane"></i>
                          Submit Report
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              </div>
          </div>
        ) : view === 'map' ? (
          <div className="space-y-6">
            {/* Map Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-map-marked-alt text-white"></i>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">My Reports Map</h2>
                    <p className="text-sm text-gray-600">Track your submitted issues across Jharkhand</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {filteredReports.length} Reports
                  </div>
                  <button 
                    onClick={() => {
                      if (window.updateMapMarkers) {
                        window.updateMapMarkers(filteredReports);
                      }
                    }}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Refresh Map"
                  >
                    <i className="fas fa-sync-alt"></i>
                  </button>
                </div>
              </div>
              <div id="map" className="rounded-xl overflow-hidden shadow-lg" style={{ height: '500px' }}></div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Reports List */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-list text-white"></i>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">My Reports</h2>
                    <p className="text-sm text-gray-600">Track the status of your submitted issues</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                    {filteredReports.length} of {reports.length}
                  </div>
                </div>
              </div>

              {filteredReports.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredReports.map((report, index) => (
                    <div key={report.id || `report-${index}`} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 hover:border-emerald-300">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            report.status === 'SUBMITTED' ? 'bg-yellow-400' :
                            report.status === 'ACKNOWLEDGED' ? 'bg-blue-400' :
                            report.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                            report.status === 'RESOLVED' ? 'bg-emerald-500' : 'bg-gray-400'
                          }`}></div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{report.category || 'Unknown Category'}</h3>
                            <p className="text-sm text-gray-500">{report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'Date unavailable'}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status || 'UNKNOWN')}`}>
                          {getDisplayStatus(report.status || 'UNKNOWN')}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {report.description || 'No description provided'}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          ID: {report.id ? report.id.slice(-8) : 'N/A'}
                        </div>
                        <div className="flex items-center gap-2">
                          <i className="fas fa-map-marker-alt text-gray-400 text-xs"></i>
                          <span className="text-xs text-gray-500">
                            {report.latitude?.toFixed(4) || '0.0000'}, {report.longitude?.toFixed(4) || '0.0000'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-inbox text-gray-400 text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No reports found</h3>
                  <p className="text-gray-600 mb-6">
                    {reports.length === 0 
                      ? "You haven't submitted any reports yet. Click 'New Report' to get started!"
                      : "No reports match your current filters. Try adjusting your filter settings."
                    }
                  </p>
                  {reports.length === 0 && (
                    <button 
                      onClick={() => setView('form')}
                      className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      <i className="fas fa-plus mr-2"></i>
                      Submit Your First Report
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setView('form')}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-center text-2xl hover:from-emerald-600 hover:to-teal-700"
        aria-label="New Report"
        title="New Report"
      >
        <i className="fas fa-plus"></i>
      </button>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="fixed top-16 right-4 w-80 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <button 
                onClick={() => setShowNotifications(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
          <div className="p-4">
            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notification, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-900">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-bell-slash text-gray-300 text-2xl mb-2"></i>
                <p className="text-gray-500 text-sm">No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


