import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Workflow, 
  HelpCircle, 
  Laptop, 
  Network, 
  Bot, 
  BarChart3, 
  Clock, 
  Anchor, 
  Ship, 
  Compass,
  AlertCircle
} from 'lucide-react';
import { Ticket, Asset, NetworkDevice, AuditLog } from './types';

// Importing Modular Components
import CommandCenter from './components/CommandCenter';
import IncidentSystem from './components/IncidentSystem';
import SupportPortal from './components/SupportPortal';
import AssetManager from './components/AssetManager';
import NetworkOps from './components/NetworkOps';
import AIAssistant from './components/AIAssistant';
import ExecutiveAnalytics from './components/ExecutiveAnalytics';

export default function App() {
  const [activeTab, setActiveTab] = useState('command');
  
  // Enterprise states
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [network, setNetwork] = useState<NetworkDevice[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  // Detailed selected ticket ID for quick jumping to Incident desk
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Loaders
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [apiError, setApiError] = useState('');

  // ---------------- STATE SYNC OPERATIONS ----------------

  const loadVesselData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    setApiError('');

    try {
      // Parallel routing fetches
      const [resTickets, resAssets, resNetwork, resLogs] = await Promise.all([
        fetch("/api/tickets").then(r => r.json()),
        fetch("/api/assets").then(r => r.json()),
        fetch("/api/network").then(r => r.json()),
        fetch("/api/logs").then(r => r.json())
      ]);

      if (Array.isArray(resTickets)) setTickets(resTickets);
      if (Array.isArray(resAssets)) setAssets(resAssets);
      if (Array.isArray(resNetwork)) setNetwork(resNetwork);
      if (Array.isArray(resLogs)) setLogs(resLogs);

    } catch (err) {
      console.error("Failed to load CruiseDesk telemetry data: ", err);
      setApiError('The support operations backend could not be reached. Ensure the server.ts is booting.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadVesselData();

    // Set polling trigger for simulated real-time telemetry updates (every 20s)
    const interval = setInterval(() => {
      loadVesselData(true);
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  // Operation Jump callback
  const handleSelectTicketAndTab = (ticketId: string, targetTab: string) => {
    setSelectedTicketId(ticketId);
    setActiveTab(targetTab);
  };

  // 1. Submit Ticket
  const handleCreateTicket = async (newTicket: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTicket)
      });
      if (res.ok) {
        await loadVesselData(true);
      } else {
        setApiError('Failed to append new ticket to maritime log.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Assign / Update states
  const handleUpdateTicket = async (ticketId: string, updates: any) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await loadVesselData(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  // 3. Register Assset
  const handleCreateAsset = async (newAsset: any) => {
    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAsset)
      });
      if (res.ok) {
        await loadVesselData(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 4. Update Asset maintenance/status
  const handleUpdateAsset = async (assetId: string, updates: any) => {
    try {
      const res = await fetch(`/api/assets/${assetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await loadVesselData(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 5. Trigger AI Diagnostics (runs the sever-side Gemini model or returns fine-tuned manual routines)
  const handleDiagnoseTicketDetails = async (ticketId: string) => {
    try {
      const res = await fetch("/api/ai/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId })
      });
      return await res.json();
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  // Render Section Selector
  const renderContentModule = () => {
    switch (activeTab) {
      case 'command':
        return (
          <CommandCenter 
            tickets={tickets} 
            onSelectTicket={handleSelectTicketAndTab}
            onRefresh={() => loadVesselData(true)}
            isRefreshing={isRefreshing}
          />
        );
      case 'incident':
        return (
          <IncidentSystem 
            tickets={tickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={setSelectedTicketId}
            onUpdateTicket={handleUpdateTicket}
            onCreateTicket={handleCreateTicket}
            isUpdating={isUpdating}
          />
        );
      case 'portal':
        return (
          <SupportPortal 
            onSubmitTicket={handleCreateTicket}
            isSubmitting={isSubmitting}
          />
        );
      case 'assets':
        return (
          <AssetManager 
            assets={assets}
            onCreateAsset={handleCreateAsset}
            onUpdateAsset={handleUpdateAsset}
          />
        );
      case 'network':
        return (
          <NetworkOps 
            devices={network}
            onRefresh={() => loadVesselData(true)}
          />
        );
      case 'ai':
        return (
          <AIAssistant 
            tickets={tickets}
            onDiagnoseTicket={handleDiagnoseTicketDetails}
          />
        );
      case 'analytics':
        return (
          <ExecutiveAnalytics 
            tickets={tickets}
            auditLogs={logs}
          />
        );
      default:
        return null;
    }
  };

  // Sea-operational navigation index
  const navigationItems = [
    { id: 'command', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'incident', label: 'Incidents Board', icon: <Workflow className="w-4 h-4" /> },
    { id: 'portal', label: 'Crew Portal', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'assets', label: 'Hardware Register', icon: <Laptop className="w-4 h-4" /> },
    { id: 'network', label: 'Network Operations', icon: <Network className="w-4 h-4" /> },
    { id: 'ai', label: 'AI Diagnosis Desk', icon: <Bot className="w-4 h-4" /> },
    { id: 'analytics', label: 'Executive Analytics', icon: <BarChart3 className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-[#020617] bg-gradient-to-br from-[#020617] via-[#050b1d] to-[#020617] flex flex-col font-sans text-slate-100" id="cruisedesk-dashboard-app">
      
      {/* Top Cockpit Command Header */}
      <header className="glass-panel border-b border-slate-800/60 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-40 shrink-0 sticky top-0 bg-[#020617]/80">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/10 rounded-lg border border-blue-500/20 flex items-center justify-center glow-cyan">
            <Anchor className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold tracking-tight text-white italic text-sm">CRUISEDESK<span className="text-blue-500 font-light">AI</span></span>
              <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[9px] text-[#10b981] font-bold">V2.4</span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">MARITIME IT HELPDESK & REDUNDANCY COMMAND</p>
          </div>
        </div>

        {/* Diagnostic Status Box */}
        <div className="flex items-center gap-6 text-xs text-slate-400 font-mono self-stretch justify-between md:justify-end">
          <div className="hidden sm:flex items-center gap-2">
            <Ship className="w-4 h-4 text-slate-500" />
            <span>FLEET CARRIER: ROYAL MARINER</span>
          </div>
          
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-800/60 pl-6">
            <Compass className="w-4 h-4 text-slate-500" />
            <span>STATUS: OCEAN IN-ROUTE</span>
          </div>

          <div className="flex items-center gap-2 border-l border-slate-800/60 pl-0 sm:pl-6 leading-none md:justify-center">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>UTC TIME: {new Date().toISOString().substring(11, 19)}</span>
          </div>
        </div>
      </header>

      {/* Primary Dashboard layout */}
      <div className="flex-1 flex flex-col lg:flex-row h-full min-h-0">
        
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-64 glass-panel border-r border-[#1e293b]/60 p-4 lg:py-6 shrink-0 z-30 lg:h-[calc(100vh-73px)] lg:sticky lg:top-[73px]">
          <div className="mb-4 hidden lg:block">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block pl-2 font-bold select-none">Navigation Deck</span>
          </div>
          
          <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none" id="dashboard-sidebar-nav">
            {navigationItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'incident') setSelectedTicketId(null);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-lg flex items-center gap-2.5 transition-all text-left whitespace-nowrap outline-none cursor-pointer flex-1 lg:flex-none ${
                  activeTab === item.id 
                    ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-l-none' 
                    : 'text-slate-450 hover:text-white hover:bg-slate-800/30'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Master Content Stage */}
        <main className="flex-1 p-6 overflow-y-auto lg:max-h-[calc(100vh-73px)]" id="dashboard-viewport-stage">
          
          {apiError && (
            <div className="mb-6 p-4 bg-red-950/20 border border-red-900/60 rounded-xl text-xs text-red-400 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <span className="font-bold">System Connection Intercepted:</span> {apiError}
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="h-[400px] flex flex-col justify-center items-center gap-3 text-sm text-slate-500 font-mono">
              <Anchor className="w-10 h-10 text-blue-500 animate-spin" />
              <span>Acquiring CruiseDesk Satellite link...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {renderContentModule()}
              </motion.div>
            </AnimatePresence>
          )}

        </main>

      </div>
    </div>
  );
}
