'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Battery, CheckCircle2, AlertTriangle, ShieldCheck, Key, Map, AlertCircle } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

export interface MapSalesperson {
  id: string;
  name: string;
  status: 'ACTIVE' | 'STATIONARY' | 'OFFLINE' | 'CHECKED_OUT';
  batteryPercentage: number;
  currentLat: number;
  currentLng: number;
  todayDistanceKm: number;
  todayVisitsCount: number;
  targetVisits: number;
  lastPingTime: string;
  avatarUrl: string;
}

export interface RoutePoint {
  type: 'CHECK_IN' | 'POINT' | 'VISIT' | 'CURRENT';
  title?: string;
  lat: number;
  lng: number;
  time: string;
  photoUrl?: string;
}

interface GoogleLiveMapProps {
  apiKey?: string;
  salespeople: MapSalesperson[];
  selectedSalespersonId?: string | null;
  routePoints?: RoutePoint[];
  onSelectSalesperson?: (id: string) => void;
}

export default function GoogleLiveMap({
  apiKey,
  salespeople,
  selectedSalespersonId,
  routePoints,
  onSelectSalesperson,
}: GoogleLiveMapProps) {
  const googleMapRef = useRef<HTMLDivElement>(null);
  const googleMapInstanceRef = useRef<any>(null);
  const googleMarkersRef = useRef<any[]>([]);
  const googlePolylineRef = useRef<any>(null);
  const leafletMapRef = useRef<HTMLDivElement>(null);
  const leafletInstance = useRef<any>(null);

  const initialKey = apiKey || (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY : '') || '';
  const [inputKey, setInputKey] = useState<string>(initialKey);
  const [activeApiKey, setActiveApiKey] = useState<string>(initialKey);
  const [mapEngine, setMapEngine] = useState<'google' | 'leaflet'>(initialKey ? 'google' : 'leaflet');
  const [googleMapLoaded, setGoogleMapLoaded] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [showKeyInputModal, setShowKeyInputModal] = useState(false);

  useEffect(() => {
    const key = apiKey || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
    if (key && !activeApiKey) {
      setActiveApiKey(key);
      setInputKey(key);
      setMapEngine('google');
    }
  }, [apiKey]);

  const activeSalesperson = salespeople.find((s) => s.id === selectedSalespersonId) || salespeople[0];

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let L: any;
    try {
      L = require('leaflet');
    } catch (e) {
      console.error('Leaflet load error:', e);
      return;
    }

    if (!leafletMapRef.current) return;

    if (!leafletInstance.current) {
      try {
        const map = L.map(leafletMapRef.current, {
          center: [17.4401, 78.3489],
          zoom: 13,
          zoomControl: false,
        });

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19,
        }).addTo(map);

        leafletInstance.current = map;
      } catch (err) {
        console.error('Error initializing Leaflet:', err);
      }
    }

    const map = leafletInstance.current;
    if (!map) return;

    if (map._layerGroup) {
      try {
        map.removeLayer(map._layerGroup);
      } catch (e) {}
    }

    const layerGroup = L.layerGroup().addTo(map);
    map._layerGroup = layerGroup;

    const bounds: [number, number][] = [];

    salespeople.forEach((sp) => {
      const lat = sp.currentLat || 17.4401;
      const lng = sp.currentLng || 78.3489;
      bounds.push([lat, lng]);

      const isSelected = selectedSalespersonId === sp.id;
      const statusColor =
        sp.status === 'ACTIVE'
          ? '#22c55e'
          : sp.status === 'STATIONARY'
          ? '#f59e0b'
          : '#64748b';

      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 4px 10px;
            background: rgba(15, 23, 42, 0.95);
            border: 2px solid ${isSelected ? '#10b981' : '#334155'};
            border-radius: 9999px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.5);
            color: #f8fafc;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            transform: translate(-50%, -100%);
            white-space: nowrap;
          ">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusColor};"></span>
            <span>${sp.name}</span>
            <span style="color: #94a3b8; font-size: 10px;">${sp.todayVisitsCount}/${sp.targetVisits}</span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(layerGroup);
      marker.on('click', () => {
        if (onSelectSalesperson) onSelectSalesperson(sp.id);
      });
    });

    if (routePoints && routePoints.length > 0) {
      const routeLatLngs: [number, number][] = routePoints.map((pt) => [pt.lat, pt.lng]);
      L.polyline(routeLatLngs, {
        color: '#10b981',
        weight: 4,
        dashArray: '6, 8',
        opacity: 0.85,
      }).addTo(layerGroup);

      routePoints.forEach((pt) => {
        const pointIcon = L.divIcon({
          className: 'route-point-marker',
          html: `<div style="width: 10px; height: 10px; border-radius: 50%; background: ${
            pt.type === 'CHECK_IN' ? '#3b82f6' : pt.type === 'VISIT' ? '#10b981' : '#f59e0b'
          }; border: 2px solid #ffffff; transform: translate(-50%, -50%);"></div>`,
          iconSize: [0, 0],
        });
        L.marker([pt.lat, pt.lng], { icon: pointIcon }).addTo(layerGroup);
      });
    }

    if (bounds.length > 0 && selectedSalespersonId) {
      const activeSp = salespeople.find((s) => s.id === selectedSalespersonId);
      if (activeSp) {
        map.setView([activeSp.currentLat, activeSp.currentLng], 14, { animate: true });
      }
    }
  }, [salespeople, selectedSalespersonId, routePoints, mapEngine]);

  // 2. Load Google Maps Script & Instantiate Map ONCE
  useEffect(() => {
    const key = activeApiKey || apiKey || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key || mapEngine !== 'google' || !googleMapRef.current) return;

    setGoogleError(null);

    (window as any).gm_authFailure = () => {
      console.warn('Google Maps API Key Authentication Failure.');
      setGoogleError('Invalid Google Maps API Key or restricted permissions. Switched back to OpenStreetMap tiles.');
      setMapEngine('leaflet');
    };

    if ((window as any).google && (window as any).google.maps) {
      initMapInstance((window as any).google);
      return;
    }

    let script = document.getElementById('google-maps-js-script') as HTMLScriptElement;
    if (!script) {
      script = document.createElement('script');
      script.id = 'google-maps-js-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.onload = () => {
      if ((window as any).google && (window as any).google.maps) {
        initMapInstance((window as any).google);
      }
    };

    script.onerror = () => {
      setGoogleError('Failed to load Google Maps script. Switched back to OpenStreetMap tiles.');
      setMapEngine('leaflet');
    };

    function initMapInstance(google: any) {
      if (googleMapInstanceRef.current) return;
      try {
        setGoogleMapLoaded(true);
        const map = new google.maps.Map(googleMapRef.current, {
          center: { lat: 17.4401, lng: 78.3489 },
          zoom: 14,
          disableDefaultUI: false,
          zoomControl: true,
          styles: [
            { elementType: 'geometry', stylers: [{ color: '#1d2c4d' }] },
            { elementType: 'labels.text.fill', stylers: [{ color: '#8ec3b9' }] },
            { elementType: 'labels.text.stroke', stylers: [{ color: '#1a3646' }] },
            { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#304a7d' }] },
          ],
        });
        googleMapInstanceRef.current = map;
      } catch (err: any) {
        console.error('Error rendering Google Map instance:', err);
        setGoogleError('Error creating Google Map instance.');
        setMapEngine('leaflet');
      }
    }
  }, [activeApiKey, apiKey, mapEngine]);

  // 3. Smoothly Update Google Maps Markers without Reloading Map Instance
  useEffect(() => {
    if (mapEngine !== 'google' || !googleMapInstanceRef.current || typeof (window as any).google === 'undefined') return;

    const google = (window as any).google;
    const map = googleMapInstanceRef.current;

    // Clear old markers
    googleMarkersRef.current.forEach((m) => m.setMap(null));
    googleMarkersRef.current = [];

    if (googlePolylineRef.current) {
      googlePolylineRef.current.setMap(null);
    }

    salespeople.forEach((sp) => {
      const isSelected = sp.id === selectedSalespersonId;
      const marker = new google.maps.Marker({
        position: { lat: sp.currentLat, lng: sp.currentLng },
        map,
        title: `${sp.name} (${sp.status})`,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: isSelected ? 12 : 8,
          fillColor: sp.status === 'ACTIVE' ? '#10b981' : sp.status === 'STATIONARY' ? '#f59e0b' : '#ef4444',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: isSelected ? 3 : 2,
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 6px 10px; font-family: system-ui; color: #0f172a;">
            <div style="font-weight: 800; font-size: 13px; margin-bottom: 2px;">📍 ${sp.name}</div>
            <div style="font-size: 11px; color: #475569;">Status: <strong>${sp.status}</strong> | Battery: <strong>${sp.batteryPercentage}%</strong></div>
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Visits: ${sp.todayVisitsCount}/${sp.targetVisits} | Dist: ${sp.todayDistanceKm} km</div>
          </div>
        `,
      });

      if (isSelected) {
        infoWindow.open(map, marker);
      }

      marker.addListener('click', () => {
        if (onSelectSalesperson) onSelectSalesperson(sp.id);
        infoWindow.open(map, marker);
      });

      googleMarkersRef.current.push(marker);
    });

    if (routePoints && routePoints.length > 0) {
      const path = routePoints.map((pt) => ({ lat: pt.lat, lng: pt.lng }));
      const polyline = new google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#10b981',
        strokeOpacity: 0.9,
        strokeWeight: 4,
      });
      polyline.setMap(map);
      googlePolylineRef.current = polyline;
    }

    if (selectedSalespersonId) {
      const activeSp = salespeople.find((s) => s.id === selectedSalespersonId);
      if (activeSp && activeSp.currentLat && activeSp.currentLng) {
        map.panTo({ lat: activeSp.currentLat, lng: activeSp.currentLng });
      }
    }
  }, [salespeople, selectedSalespersonId, routePoints, mapEngine]);


  return (
    <div className="relative w-full h-[540px] rounded-2xl overflow-hidden glass-card shadow-2xl border border-slate-700/50 flex flex-col">
      {/* Top Status & Controls Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700 shadow-lg text-xs font-semibold">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-400">
            {mapEngine === 'google' ? 'Google Maps API Active' : 'OpenStreetMap Live Tiles Active'}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300">{salespeople.length} Sales Reps Monitored</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMapEngine(mapEngine === 'leaflet' ? 'google' : 'leaflet')}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              mapEngine === 'google'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            {mapEngine === 'google' ? 'Google Maps' : 'OpenStreetMap'}
          </button>

          <button
            onClick={() => setShowKeyInputModal(!showKeyInputModal)}
            className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-400 border border-slate-700 text-xs font-bold flex items-center gap-1.5 shadow-lg"
          >
            <Key className="w-3.5 h-3.5" /> API Key Config
          </button>
        </div>
      </div>

      {/* Error Alert Bar (if API key fails) */}
      {googleError && (
        <div className="absolute top-16 left-4 right-4 z-30 bg-amber-500/10 border border-amber-500/40 text-amber-300 px-4 py-2.5 rounded-xl backdrop-blur-md text-xs flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{googleError}</span>
          </div>
          <button
            onClick={() => setGoogleError(null)}
            className="text-slate-400 hover:text-white text-xs font-bold px-2 py-0.5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Google API Key Input Modal Overlay */}
      {showKeyInputModal && (
        <div className="absolute top-16 right-4 z-40 bg-slate-900/95 border border-slate-700 p-4 rounded-2xl shadow-2xl w-84 backdrop-blur-xl animate-fadeIn">
          <h4 className="text-xs font-extrabold text-white flex items-center gap-1.5 mb-2">
            <Key className="w-4 h-4 text-amber-400" /> Enter Google Maps API Key
          </h4>
          <p className="text-[11px] text-slate-400 mb-3">
            Enter your Google Maps JavaScript API key below to activate Google satellite view & vector tiles.
          </p>
          <input
            type="text"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 mb-3 font-mono"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (!inputKey.trim()) return;
                setActiveApiKey(inputKey.trim());
                setMapEngine('google');
                setShowKeyInputModal(false);
              }}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-xl border border-emerald-400 shadow-lg"
            >
              Activate Google Maps
            </button>
            <button
              onClick={() => setShowKeyInputModal(false)}
              className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs py-2 rounded-xl border border-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Google Maps Container */}
      <div
        ref={googleMapRef}
        className={`w-full h-full absolute inset-0 transition-opacity ${
          mapEngine === 'google' ? 'opacity-100 z-10' : 'opacity-0 -z-10 pointer-events-none'
        }`}
      />

      {/* Real Interactive Leaflet / OpenStreetMap Container */}
      <div
        ref={leafletMapRef}
        className={`w-full h-full absolute inset-0 z-0 ${
          mapEngine === 'leaflet' ? 'block' : 'hidden'
        }`}
      />

      {/* Selected Salesperson Detail Card Floating Overlay */}
      {activeSalesperson && (
        <div className="absolute bottom-4 right-4 z-20 bg-slate-900/95 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl shadow-2xl max-w-sm">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <img
                src={activeSalesperson.avatarUrl}
                alt={activeSalesperson.name}
                className="w-10 h-10 rounded-full border-2 border-emerald-500 object-cover"
              />
              <div>
                <h4 className="text-sm font-bold text-white">{activeSalesperson.name}</h4>
                <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {activeSalesperson.status} • {activeSalesperson.lastPingTime}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
              <Battery className="w-3.5 h-3.5 text-emerald-400" />
              {activeSalesperson.batteryPercentage}%
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Distance</div>
              <div className="text-sm font-extrabold text-white">{activeSalesperson.todayDistanceKm} km</div>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Visits Completed</div>
              <div className="text-sm font-extrabold text-emerald-400">
                {activeSalesperson.todayVisitsCount} / {activeSalesperson.targetVisits}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

