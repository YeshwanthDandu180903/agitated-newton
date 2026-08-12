'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import GoogleLiveMap from '../components/GoogleLiveMap';
import {
  Users,
  MapPin,
  Building2,
  Layers,
  Fuel,
  ShieldAlert,
  Battery,
  Clock,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  FileCheck,
  Check,
  X,
  Phone,
  Calendar,
} from 'lucide-react';

const API_BASE = 'http://localhost:4000/api';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [salespeople, setSalespeople] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [reimbursements, setReimbursements] = useState<any[]>([]);
  const [antiCheatEvents, setAntiCheatEvents] = useState<any[]>([]);
  const [selectedSalespersonId, setSelectedSalespersonId] = useState<string | null>('sp-1');
  const [routePoints, setRoutePoints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch initial & periodic data from backend API
  useEffect(() => {
    async function fetchData() {
      try {
        const [spRes, visitsRes, leadsRes, reimbRes, acRes] = await Promise.all([
          fetch(`${API_BASE}/salespersons`).then((r) => r.json()),
          fetch(`${API_BASE}/visits`).then((r) => r.json()),
          fetch(`${API_BASE}/leads`).then((r) => r.json()),
          fetch(`${API_BASE}/reimbursements`).then((r) => r.json()),
          fetch(`${API_BASE}/anti-cheat`).then((r) => r.json()),
        ]);

        if (spRes.success) setSalespeople(spRes.data);
        if (visitsRes.success) setVisits(visitsRes.data);
        if (leadsRes.success) setLeads(leadsRes.data);
        if (reimbRes.success) setReimbursements(reimbRes.data);
        if (acRes.success) setAntiCheatEvents(acRes.data);
      } catch (err) {
        console.error('Error fetching admin data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();

    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);


  // Fetch route when selected salesperson changes
  useEffect(() => {
    if (selectedSalespersonId) {
      fetch(`${API_BASE}/routes/${selectedSalespersonId}`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success) setRoutePoints(res.data);
        })
        .catch((err) => console.error('Route fetch error:', err));
    }
  }, [selectedSalespersonId]);

  const handleApproveReimbursement = (id: string, status: string) => {
    fetch(`${API_BASE}/reimbursements/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setReimbursements((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status } : item))
          );
        }
      });
  };

  const handleReviewAntiCheat = (id: string) => {
    fetch(`${API_BASE}/anti-cheat/${id}/review`, { method: 'POST' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setAntiCheatEvents((prev) =>
            prev.map((item) => (item.id === id ? { ...item, reviewed: true } : item))
          );
        }
      });
  };

  const activeAntiCheatCount = antiCheatEvents.filter((e) => !e.reviewed).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        antiCheatCount={activeAntiCheatCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 1. DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Top KPI Cards Row */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-emerald-500">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Salespeople</div>
                <div className="text-2xl font-black text-white mt-1">8 Total</div>
                <div className="text-[11px] text-emerald-400 font-semibold mt-1">🟢 6 Active • 1 Out</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-teal-500">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Visits</div>
                <div className="text-2xl font-black text-white mt-1">34 / 35</div>
                <div className="text-[11px] text-teal-400 font-semibold mt-1">🎯 97% Target (+4 Extra)</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-blue-500">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Distance</div>
                <div className="text-2xl font-black text-white mt-1">421 km</div>
                <div className="text-[11px] text-blue-400 font-semibold mt-1">⚡ Verified GPS Filtered</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-indigo-500">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Leads Created</div>
                <div className="text-2xl font-black text-white mt-1">27 Leads</div>
                <div className="text-[11px] text-indigo-400 font-semibold mt-1">📈 5 Hot Opportunities</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-amber-500">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Follow-ups Due</div>
                <div className="text-2xl font-black text-white mt-1">19 Pending</div>
                <div className="text-[11px] text-amber-400 font-semibold mt-1">🕒 12 Scheduled Today</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-l-4 border-l-emerald-400">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Won Deals</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">3 Won</div>
                <div className="text-[11px] text-emerald-300 font-semibold mt-1">💰 ₹3.4L Revenue</div>
              </div>
            </div>

            {/* Live Map Preview Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" /> Live Field Sales Map & Telemetry
                </h3>
                <button
                  onClick={() => setActiveTab('live-map')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700"
                >
                  Expand Full Screen Map <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <GoogleLiveMap
                salespeople={salespeople}
                selectedSalespersonId={selectedSalespersonId}
                routePoints={routePoints}
                onSelectSalesperson={(id) => setSelectedSalespersonId(id)}
              />
            </div>

            {/* Salespeople Cards Grid */}
            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" /> Today's Salesperson Cards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {salespeople.map((sp) => {
                  const isSelected = selectedSalespersonId === sp.id;
                  const statusBadge =
                    sp.status === 'ACTIVE'
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      : sp.status === 'STATIONARY'
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400';

                  return (
                    <div
                      key={sp.id}
                      onClick={() => setSelectedSalespersonId(sp.id)}
                      className={`glass-card glass-card-hover p-5 rounded-2xl cursor-pointer border relative transition-all ${
                        isSelected ? 'border-emerald-500 bg-slate-900/90 shadow-xl' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={sp.avatarUrl}
                            alt={sp.name}
                            className="w-12 h-12 rounded-xl object-cover border-2 border-slate-700"
                          />
                          <div>
                            <h4 className="font-bold text-white text-sm">{sp.name}</h4>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border mt-1 ${statusBadge}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                              {sp.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                          <Battery className="w-3.5 h-3.5 text-emerald-400" /> {sp.batteryPercentage}%
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800 text-center">
                        <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Visits</div>
                          <div className="text-sm font-black text-emerald-400">
                            {sp.todayVisitsCount}/{sp.targetVisits}
                          </div>
                        </div>
                        <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Distance</div>
                          <div className="text-sm font-black text-white">{sp.todayDistanceKm} km</div>
                        </div>
                        <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Leads</div>
                          <div className="text-sm font-black text-indigo-400">{sp.todayLeadsCount}</div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                        <span className="text-[11px]">Last ping: {sp.lastPingTime}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSalespersonId(sp.id);
                            setActiveTab('live-map');
                          }}
                          className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-0.5 text-[11px]"
                        >
                          View Route <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2. LIVE MAP & ROUTES TAB */}
        {activeTab === 'live-map' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white">Live Field Map & Route Playback</h2>
                <p className="text-xs text-slate-400">
                  Monitor live salesperson telemetry and inspect verified GPS route trails with photo evidence.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={selectedSalespersonId || ''}
                  onChange={(e) => setSelectedSalespersonId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-white text-xs font-bold px-4 py-2 rounded-xl focus:outline-none focus:border-emerald-500"
                >
                  {salespeople.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} — ({sp.todayVisitsCount}/5 Visits, {sp.todayDistanceKm} km)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <GoogleLiveMap
              salespeople={salespeople}
              selectedSalespersonId={selectedSalespersonId}
              routePoints={routePoints}
              onSelectSalesperson={(id) => setSelectedSalespersonId(id)}
            />

            {/* Route Playback Trail Breakdown */}
            <div className="glass-card p-6 rounded-2xl border border-slate-800">
              <h3 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" /> Sequential Today's Route Trail
              </h3>
              <div className="space-y-4 relative before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
                {routePoints.map((pt, idx) => (
                  <div key={idx} className="relative pl-10 flex items-start justify-between">
                    <span
                      className={`absolute left-2.5 top-1.5 w-3.5 h-3.5 rounded-full transform -translate-x-1/2 border-2 ${
                        pt.type === 'CHECK_IN'
                          ? 'bg-emerald-500 border-slate-950'
                          : pt.type === 'VISIT'
                          ? 'bg-amber-500 border-slate-950'
                          : 'bg-blue-500 border-slate-950'
                      }`}
                    ></span>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        {pt.title || `GPS Ping (${pt.lat.toFixed(4)}, ${pt.lng.toFixed(4)})`}{' '}
                        <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800">
                          {pt.time}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Coordinates: {pt.lat}, {pt.lng}
                      </div>
                    </div>
                    {pt.photoUrl && (
                      <img
                        src={pt.photoUrl}
                        alt="Visit Proof"
                        className="w-16 h-12 object-cover rounded-lg border border-slate-700 shadow-md"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. GARAGE VISITS TAB */}
        {activeTab === 'visits' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white">Garage Visits & Validation Log</h2>
                <p className="text-xs text-slate-400">
                  Verified visits backed by Owner Phone + Camera Photo Proof + GPS Metadata.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-400 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
                ✅ Total Validated Visits Today: {visits.length}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visits.map((visit) => (
                <div key={visit.id} className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-slate-800 flex flex-col">
                  <div className="relative h-48 w-full bg-slate-900">
                    <img src={visit.photoUrl} alt={visit.garageName} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 bg-emerald-500 text-slate-950 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {visit.status}
                    </div>
                    {/* Photo Stamp Overlay Simulation */}
                    <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-emerald-300">
                      <div>🕒 {visit.checkInTime} • GPS: {visit.latitude}, {visit.longitude}</div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-black text-white text-base">{visit.garageName}</h3>
                      <div className="text-xs font-bold text-slate-400 mt-1 flex items-center gap-2">
                        <span>👤 {visit.ownerName}</span> • <span className="text-emerald-400">📞 {visit.ownerPhone}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Check-In / Out</div>
                        <div className="font-bold text-white text-xs">{visit.checkInTime} - {visit.checkOutTime}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Duration</div>
                        <div className="font-bold text-emerald-400 text-xs">{visit.durationMinutes} minutes</div>
                      </div>
                    </div>

                    {visit.notes && (
                      <div className="text-xs text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 italic">
                        "{visit.notes}"
                      </div>
                    )}

                    <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800/80 pt-3">
                      <span>Salesperson: <strong className="text-white">{visit.salespersonName}</strong></span>
                      <span className="text-emerald-400 font-semibold">100% Validated</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. LEADS PIPELINE TAB */}
        {activeTab === 'leads' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl font-black text-white">Leads Pipeline & Ownership</h2>
              <p className="text-xs text-slate-400">
                Track field lead acquisition across stages: New → Contacted → Interested → Follow-up → Demo → Trial → Won / Lost.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {['NEW', 'INTERESTED', 'DEMO', 'WON'].map((stage) => {
                const stageLeads = leads.filter((l) => l.status === stage);
                return (
                  <div key={stage} className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                      <h3 className="font-extrabold text-sm text-white">{stage}</h3>
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-emerald-400 text-xs font-black flex items-center justify-center border border-slate-700">
                        {stageLeads.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1">
                      {stageLeads.map((lead) => (
                        <div key={lead.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 hover:border-emerald-500/50 transition">
                          <h4 className="font-bold text-sm text-white">{lead.garageName}</h4>
                          <p className="text-xs text-slate-400">Owner: {lead.ownerName} • {lead.phone}</p>
                          <p className="text-xs text-slate-300 italic bg-slate-950 p-2 rounded-lg">{lead.notes}</p>
                          <div className="text-[11px] text-emerald-400 font-semibold pt-1 border-t border-slate-800/60 flex items-center justify-between">
                            <span>Rep: {lead.salespersonName}</span>
                            {lead.scheduledFollowup && <span>📅 {lead.scheduledFollowup}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. PETROL REIMBURSEMENTS TAB */}
        {activeTab === 'reimbursements' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white">Petrol & Distance Reimbursement</h2>
                <p className="text-xs text-slate-400">
                  Calculated automatically from verified GPS routes (drift & mock locations filtered). Configured at ₹8.00/km.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-400 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
                Global Rate: ₹8.00 / km
              </div>
            </div>

            <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 font-bold uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-4">Salesperson</th>
                    <th className="p-4">Verified Distance</th>
                    <th className="p-4">Reimbursement Rate</th>
                    <th className="p-4">Total Payout (₹)</th>
                    <th className="p-4">Visits & Time</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {reimbursements.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-900/60 transition">
                      <td className="p-4 font-bold text-white">{r.salespersonName}</td>
                      <td className="p-4 font-extrabold text-emerald-400">{r.distanceKm} km</td>
                      <td className="p-4 text-slate-300">₹{r.ratePerKm.toFixed(2)} / km</td>
                      <td className="p-4 font-black text-white text-sm">₹{r.totalAmount.toFixed(2)}</td>
                      <td className="p-4 text-slate-400">
                        {r.visitsCount} visits • {Math.round(r.travelTimeMinutes / 60)}h travel
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                            r.status === 'APPROVED'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {r.status === 'PENDING' ? (
                          <>
                            <button
                              onClick={() => handleApproveReimbursement(r.id, 'APPROVED')}
                              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-lg text-xs transition shadow-md shadow-emerald-500/20"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleApproveReimbursement(r.id, 'REJECTED')}
                              className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold rounded-lg text-xs transition border border-rose-500/40"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-500 font-bold text-[11px]">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. ANTI-CHEAT AUDIT TAB */}
        {activeTab === 'anti-cheat' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl font-black text-white">Anti-Cheat Audit Log & Review</h2>
              <p className="text-xs text-slate-400">
                Flagged telemetry anomalies (Mock GPS, tracking gaps, teleportation jumps). These are flagged for human review.
              </p>
            </div>

            <div className="space-y-4">
              {antiCheatEvents.map((e) => (
                <div
                  key={e.id}
                  className={`glass-card p-5 rounded-2xl border flex items-start justify-between ${
                    e.reviewed ? 'border-slate-800 opacity-75' : 'border-rose-500/40 bg-slate-900/90 shadow-xl'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 font-bold">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-white text-sm">{e.salespersonName}</h4>
                        <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 uppercase">
                          {e.eventType}
                        </span>
                        <span className="text-xs text-slate-500">• {e.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">{e.details}</p>
                    </div>
                  </div>

                  <div>
                    {!e.reviewed ? (
                      <button
                        onClick={() => handleReviewAntiCheat(e.id)}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs border border-slate-700 transition"
                      >
                        Mark Reviewed
                      </button>
                    ) : (
                      <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Reviewed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
