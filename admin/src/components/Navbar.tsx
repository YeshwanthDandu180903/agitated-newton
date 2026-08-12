'use client';

import React from 'react';
import { LayoutDashboard, MapPin, Building2, Layers, Fuel, ShieldAlert, CheckCircle } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  antiCheatCount: number;
}

export default function Navbar({ activeTab, setActiveTab, antiCheatCount }: NavbarProps) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live-map', label: 'Live Map & Routes', icon: MapPin },
    { id: 'visits', label: 'Garage Visits', icon: Building2 },
    { id: 'leads', label: 'Leads Pipeline', icon: Layers },
    { id: 'reimbursements', label: 'Petrol Reimbursements', icon: Fuel },
    { id: 'anti-cheat', label: 'Anti-Cheat Audit', icon: ShieldAlert, badge: antiCheatCount },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <MapPin className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white">AUTOSALES <span className="text-emerald-400">TRACK</span></span>
              <span className="text-[10px] block font-bold text-slate-400 tracking-wider">FIELD SALES MANAGEMENT V1</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex space-x-1 bg-slate-800/60 p-1.5 rounded-xl border border-slate-700/60">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 relative ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.badge && tab.badge > 0 ? (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-black rounded-full bg-rose-500 text-white">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-white">Admin Controller</div>
              <div className="text-[10px] text-emerald-400 font-semibold">🟢 8 Reps Online</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-emerald-400">
              AD
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
