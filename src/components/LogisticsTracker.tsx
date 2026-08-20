import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Truck, 
  MapPin, 
  Search, 
  Globe, 
  Navigation, 
  Package, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Plane,
  Anchor,
  Activity,
  Settings
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { authFetch } from '../lib/authFetch';

// Fix Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface TrackingStatus {
  id: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  lastUpdate: string;
  currentLat: string;
  currentLng: string;
  history: string; // JSON string
  location?: string;
}

const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 6);
  }, [center, map]);
  return null;
};

export const LogisticsTracker: React.FC<{ isAdmin?: boolean }> = ({ isAdmin }) => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeTracking, setActiveTracking] = useState<TrackingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Admin Update States
  const [newStatus, setNewStatus] = useState('');
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;

    setIsSearching(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/logistics/track/${trackingNumber}`);
      if (!response.ok) {
        throw new Error('ලුහුබැඳීමේ අංකය හමු නොවීය. කරුණාකර නැවත උත්සාහ කරන්න.');
      }
      const data = await response.json();
      setActiveTracking(data);
      if (isAdmin) {
        setNewStatus(data.status);
        setNewLat(data.currentLat);
        setNewLng(data.currentLng);
      }
    } catch (err: any) {
      setError(err.message);
      setActiveTracking(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAdminUpdate = async () => {
    if (!activeTracking) return;
    setIsUpdating(true);
    try {
      const history = JSON.parse(activeTracking.history || '[]');
      const newHistory = [
        { time: new Date().toISOString(), location: 'Admin Updated', event: `Status changed to ${newStatus}` },
        ...history
      ];

      const response = await authFetch('/api/admin/logistics/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingNumber: activeTracking.trackingNumber,
          status: newStatus,
          currentLat: newLat,
          currentLng: newLng,
          lastUpdate: new Date().toISOString(),
          history: JSON.stringify(newHistory.slice(0, 5))
        })
      });

      if (response.ok) {
        alert('ලොජිස්ටික් දත්ත සාර්ථකව යාවත්කාලීන කරන ලදී.');
        handleTrack({ preventDefault: () => {} } as any);
      }
    } catch (err) {
      alert('යාවත්කාලීන කිරීම අසාර්ථක විය.');
    } finally {
      setIsUpdating(false);
    }
  };

  let parsedHistory = [];
  try {
    parsedHistory = activeTracking?.history ? JSON.parse(activeTracking.history) : [];
  } catch (e) {
    console.warn("Failed to parse tracking history:", e);
  }

  const currentPos: [number, number] = activeTracking?.currentLat && activeTracking?.currentLng 
    ? [parseFloat(activeTracking.currentLat), parseFloat(activeTracking.currentLng)]
    : [6.9271, 79.8612]; // Default to Colombo

  const isDhlNumber = activeTracking?.trackingNumber?.toUpperCase().startsWith('DHL');

  return (
    <div className="flex-1 bg-black text-white p-6 md:p-12 min-h-screen overflow-y-auto">
      {isAdmin && (
        <div className="mb-8 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl">
          <h2 className="text-xs font-black uppercase text-indigo-400 mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4" /> Admin Controls (යාවත්කාලීන කිරීම්)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              type="text" 
              value={newStatus} 
              onChange={e => setNewStatus(e.target.value)} 
              placeholder="New Status"
              className="bg-black border border-white/10 rounded-xl px-4 py-2 text-xs font-mono outline-none"
            />
            <input 
              type="text" 
              value={newLat} 
              onChange={e => setNewLat(e.target.value)} 
              placeholder="Latitude"
              className="bg-black border border-white/10 rounded-xl px-4 py-2 text-xs font-mono outline-none"
            />
            <input 
              type="text" 
              value={newLng} 
              onChange={e => setNewLng(e.target.value)} 
              placeholder="Longitude"
              className="bg-black border border-white/10 rounded-xl px-4 py-2 text-xs font-mono outline-none"
            />
            <button 
              onClick={handleAdminUpdate}
              disabled={isUpdating || !activeTracking}
              className="bg-indigo-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-indigo-400 transition-all py-2"
            >
              {isUpdating ? 'යාවත්කාලීන වෙමින්...' : 'Update Matrix'}
            </button>
          </div>
        </div>
      )}
      <header className="mb-12 border-b border-white/5 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/20 text-cyan text-[10px] font-black uppercase tracking-widest mb-4">
           <Globe className="w-3 h-3" /> Global Logistics Surveillance
        </div>
        <h1 className="text-4xl font-black uppercase tracking-tight mb-2">
          Global <span className="text-cyan">Tracking</span> Matrix
        </h1>
        <p className="text-xs text-white/40 uppercase tracking-[0.25em] font-bold">DHL & Domestic Intra-Trade Logistics Hub</p>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Search Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan" /> පාර්සලය ලුහුබඳින්න
            </h3>
            
            <form onSubmit={handleTrack} className="space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Tracking Number (e.g. DHL-982...)"
                  className="w-full bg-black border border-white/10 rounded-2xl px-5 py-4 text-sm font-mono focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all outline-none"
                />
                {isSearching && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <RefreshCw className="w-5 h-5 text-cyan animate-spin" />
                  </div>
                )}
              </div>
              
              <button 
                type="submit"
                disabled={isSearching}
                className="w-full py-4 bg-cyan text-black font-black uppercase text-xs tracking-widest rounded-2xl shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                {isSearching ? 'පද්ධතිය පරීක්ෂා කරමින්...' : 'දත්ත ලබාගන්න (Search Matrix)'}
              </button>
            </form>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                <p className="text-[11px] text-rose-500 font-bold uppercase">{error}</p>
              </motion.div>
            )}

            <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center text-center">
                <div className="p-2 rounded-lg bg-yellow-500/10 mb-2">
                  <Plane className="w-4 h-4 text-yellow-500" />
                </div>
                <span className="text-[9px] text-white/30 uppercase font-black">Air Freight</span>
                <span className="text-[10px] text-white font-bold uppercase">DHL Global</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center text-center">
                <div className="p-2 rounded-lg bg-emerald-500/10 mb-2">
                  <Truck className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-[9px] text-white/30 uppercase font-black">Land Transport</span>
                <span className="text-[10px] text-white font-bold uppercase">Local Express</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-500/10 to-transparent border border-white/5 rounded-3xl p-8">
            <h4 className="text-xs font-black uppercase text-white/80 mb-3 italic">Enterprise Logistics Node</h4>
            <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-wider">
              Real-time synchronization with global customs and freight carriers. All shipments are monitored by NexGen AI for security and delivery precision.
            </p>
          </div>
        </div>

        {/* Live Map & Status Panel */}
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {activeTracking ? (
              <motion.div 
                key="tracking-data"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                {/* Real Live Map */}
                <div className="relative aspect-[16/9] w-full bg-[#111] rounded-3xl overflow-hidden border border-white/10 group shadow-2xl z-0">
                  <MapContainer 
                    center={currentPos} 
                    zoom={6} 
                    scrollWheelZoom={false}
                    className="w-full h-full"
                    zoomControl={false}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />
                    <Marker position={currentPos}>
                      <Popup>
                        <div className="text-black font-sans">
                          <strong className="block text-xs uppercase">{activeTracking.carrier}</strong>
                          <span className="text-[10px]">{activeTracking.status}</span>
                        </div>
                      </Popup>
                    </Marker>
                    <MapUpdater center={currentPos} />
                  </MapContainer>

                  {/* Radar Overlay */}
                  <div className="absolute top-6 right-6 flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 z-[1000]">
                    <div className="flex flex-col items-end">
                      <span className="text-[8px] text-white/40 uppercase font-black tracking-widest">Carrier Protocol</span>
                      <span className="text-[10px] text-cyan font-mono font-black">{activeTracking.carrier} CONNECTED</span>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center">
                      <Activity className="w-4 h-4 text-cyan animate-pulse" />
                    </div>
                  </div>

                  <div className="absolute bottom-6 left-6 text-white/30 text-[9px] font-mono uppercase tracking-[0.2em] font-bold z-[1000]">
                    GPS_SURVEILLANCE_MATRIX_v3.0 // SIGNAL_STRENGTH: 98%
                  </div>
                </div>

                {/* Tracking Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-cyan/10 rounded-2xl border border-cyan/20">
                        <Package className="w-6 h-6 text-cyan" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">Shipment Status</h4>
                        <p className="text-[10px] text-cyan font-bold uppercase tracking-widest">ධාවනය වෙමින් පවතී</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex justify-between items-center border-b border-white/5 pb-4">
                        <span className="text-[10px] text-white/40 uppercase font-black">Tracking ID</span>
                        <div className="flex items-center gap-2">
                          {isDhlNumber && (
                            <span className="px-1.5 py-0.5 bg-yellow-400 text-black text-[7px] font-black rounded uppercase">DHL PRO</span>
                          )}
                          <span className="text-xs font-mono font-black text-white">{activeTracking.trackingNumber}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-4">
                        <span className="text-[10px] text-white/40 uppercase font-black">Coordinates</span>
                        <span className="text-xs font-black text-white uppercase font-mono">{activeTracking.currentLat}, {activeTracking.currentLng}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-4">
                        <span className="text-[10px] text-white/40 uppercase font-black">Last Signal</span>
                        <span className="text-xs font-black text-cyan uppercase">{new Date(activeTracking.lastUpdate).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-white/40 uppercase font-black">Operational Status</span>
                        <div className="flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                           <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{activeTracking.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 overflow-hidden relative">
                    <h4 className="text-xs font-black uppercase text-white/60 mb-6 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan" /> ගමන් මග (Activity Logs)
                    </h4>
                    
                    <div className="space-y-8 relative">
                      {/* Timeline Line */}
                      <div className="absolute left-[11px] top-2 bottom-2 w-px bg-white/10"></div>
                      
                      {parsedHistory.map((item: any, idx: number) => (
                        <div key={idx} className="relative pl-8">
                          <div className={`absolute left-0 top-1.5 w-6 h-6 -translate-x-1/2 rounded-full border-2 border-black flex items-center justify-center ${idx === 0 ? 'bg-cyan' : 'bg-white/10'}`}>
                            {idx === 0 ? <CheckCircle2 className="w-3 h-3 text-black" /> : <div className="w-1.5 h-1.5 bg-white/40 rounded-full"></div>}
                          </div>
                          <div>
                            <div className="text-[8px] text-white/30 uppercase font-black mb-0.5">{new Date(item.time).toLocaleString()}</div>
                            <div className="text-[11px] text-white font-black uppercase mb-0.5">{item.event}</div>
                            <div className="text-[9px] text-cyan font-bold uppercase tracking-widest">{item.location}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Gradient Fade for decorative effect */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="aspect-[16/9] w-full bg-white/[0.02] border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-white/10 mb-6 border border-white/5">
                  <Globe className="w-10 h-10 animate-[spin_8s_linear_infinite]" />
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2 opacity-40">System Idle</h3>
                <p className="text-xs text-white/20 uppercase tracking-[0.2em] font-bold max-w-sm">
                  Enter a valid tracking number to establish a real-time surveillance link with the logistics matrix.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <footer className="mt-16 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-4">
          <ShieldCheck className="w-8 h-8 text-cyan/40" />
          <div>
            <div className="text-[10px] text-white/40 uppercase font-black mb-1 tracking-widest">Security Protocol</div>
            <div className="text-xs text-white font-mono font-bold tracking-tight">ENCRYPTED END-TO-END // DATA_VAULT_ACTIVE</div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2">
            <Anchor className="w-4 h-4" /> Port Access
          </button>
          <button className="px-6 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2">
            <ExternalLink className="w-4 h-4" /> Carrier API
          </button>
        </div>
      </footer>
    </div>
  );
};
