import React from 'react';
import { motion } from 'motion/react';
import { Ticket, TicketStatus, TicketPriority } from '../types';
import { 
  ShieldAlert, 
  Activity, 
  Clock, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCcw, 
  Users, 
  Layers, 
  ArrowUpRight 
} from 'lucide-react';

interface CommandCenterProps {
  tickets: Ticket[];
  onSelectTicket: (ticketId: string, tab: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function CommandCenter({ tickets, onSelectTicket, onRefresh, isRefreshing }: CommandCenterProps) {
  // Count states
  const total = tickets.length;
  const countByStatus = (status: TicketStatus) => tickets.filter(t => t.status === status).length;
  
  const countOpen = countByStatus('Open');
  const countInProgress = countByStatus('In Progress');
  const countEscalated = countByStatus('Escalated');
  const countResolved = countByStatus('Resolved') + countByStatus('Closed');

  // SLA tracking counts
  const criticalSlaBreaches = tickets.filter(t => t.priority === 'Critical' && t.slaBreached).length;
  const totalSlaBreaches = tickets.filter(t => t.slaBreached).length;
  
  // Compute technician workloads
  const technicianStats: Record<string, { total: number; active: number; resolved: number }> = {};
  
  tickets.forEach(ticket => {
    const tech = ticket.assignedTo || "Unassigned";
    if (!technicianStats[tech]) {
      technicianStats[tech] = { total: 0, active: 0, resolved: 0 };
    }
    technicianStats[tech].total++;
    if (ticket.status === 'In Progress' || ticket.status === 'Open' || ticket.status === 'Escalated') {
      technicianStats[tech].active++;
    } else {
      technicianStats[tech].resolved++;
    }
  });

  // Calculate SLA compliance ratio
  const slaCompliancePct = total > 0 ? Math.round(((total - totalSlaBreaches) / total) * 100) : 100;

  // Helper for priority badges
  const getPriorityBadgeClass = (priority: TicketPriority) => {
    switch (priority) {
      case 'Critical': return 'bg-rose-950/40 text-rose-400 border-rose-800/50 glow-red';
      case 'High': return 'bg-amber-950/40 text-amber-400 border-amber-800/50';
      case 'Medium': return 'bg-blue-950/40 text-blue-400 border-blue-800/50';
      case 'Low': return 'bg-slate-800/40 text-slate-400 border-slate-700/50';
    }
  };

  // Helper for status badges
  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'Open': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">Open</span>;
      case 'In Progress': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse">Active</span>;
      case 'Escalated': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">Escalated</span>;
      case 'Resolved': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Resolved</span>;
      case 'Closed': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-800 text-slate-500 border border-slate-700">Closed</span>;
    }
  };

  // Humanize time remaining
  const getTimeRemaining = (deadlineStr: string, isBreached: boolean) => {
    if (isBreached) return { text: "SLA BREACHED", color: "text-rose-500" };
    const diff = new Date(deadlineStr).getTime() - Date.now();
    if (diff <= 0) return { text: "SLA BREACHED", color: "text-rose-500" };
    
    const mins = Math.floor(diff / 60000);
    if (mins < 60) {
      return { text: `${mins}m left`, color: "text-amber-500 font-semibold" };
    }
    const hrs = Math.floor(mins / 60);
    return { text: `${hrs}h ${mins % 60}m left`, color: "text-slate-300" };
  };

  return (
    <div className="space-y-6" id="command-center-module">
      {/* Module Title Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-light text-slate-200">
            Command Center <span className="text-slate-500 font-normal">— Operations Deck</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Real-time IT operations telemetry and active marine network incident control center.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={onRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white inline-flex items-center gap-1.5 transition-all outline-none cursor-pointer"
            id="refresh-telemetry-btn"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </button>
          <div className="px-3 py-1 bg-slate-900/60 border border-slate-800/60 rounded-xl text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            SYS STATUS: ONLINE
          </div>
        </div>
      </div>

      {/* Grid of Command Telemetry Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" id="telemetry-cards-row">
        {[
          { title: "Total Incidents", val: total, color: "text-blue-400", bg: "bg-slate-900/40 backdrop-blur-xl", border: "border-slate-800/50", icon: <Layers className="w-4 h-4 text-blue-400" /> },
          { title: "Active Tickets", val: countOpen, color: "text-blue-400", bg: "bg-slate-900/40 backdrop-blur-xl", border: "border-slate-800/50", icon: <Clock className="w-4 h-4 text-blue-400" /> },
          { title: "In Progress", val: countInProgress, color: "text-amber-500", bg: "bg-slate-900/40 backdrop-blur-xl", border: "border-slate-800/50", icon: <Activity className="w-4 h-4 text-amber-500" /> },
          { title: "Escalated Dept", val: countEscalated, color: "text-rose-500", bg: "bg-slate-900/40 backdrop-blur-xl", border: "border-slate-800/50", icon: <AlertTriangle className="w-4 h-4 text-rose-500" /> },
          { title: "Resolved Items", val: countResolved, color: "text-emerald-400", bg: "bg-slate-900/40 backdrop-blur-xl", border: "border-slate-800/50", icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" /> }
        ].map((card, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`p-4 rounded-2xl border ${card.border} ${card.bg} flex flex-col justify-between`}
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">{card.title}</span>
              {card.icon}
            </div>
            <div className="mt-4">
              <span className={`text-2xl font-semibold ${card.color}`}>{card.val}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Section - Live SLA Status Dashboard & Onboard Tech Workloads */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* SLA & active tickets lane */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl p-5 glow-cyan">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-blue-500" />
                Live Incident SLA Alert Grid
              </h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                SLA Compliance: {slaCompliancePct}%
              </span>
            </div>

            {/* SLA Compliance Alert Box if breaches exist */}
            {totalSlaBreaches > 0 && (
              <div className="mb-4 p-3 bg-rose-950/25 border border-rose-900/50 rounded-lg text-xs flex items-center gap-3 text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <div>
                  <span className="font-semibold text-rose-450">Security Alert:</span> {totalSlaBreaches} tickets currently violating onboard maritime SLA thresholds. {criticalSlaBreaches} Critical Bridge systems delayed.
                </div>
              </div>
            )}

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1" id="sla-ticket-grid">
              {tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').map((ticket, idx) => {
                const limit = getTimeRemaining(ticket.slaDeadline, ticket.slaBreached);
                // Calculate SLA progress pct
                const createdTime = new Date(ticket.createdAt).getTime();
                const deadlineTime = new Date(ticket.slaDeadline).getTime();
                const totalSlaMs = deadlineTime - createdTime;
                const elapsedMs = Date.now() - createdTime;
                const ratio = Math.min(100, Math.max(0, (elapsedMs / totalSlaMs) * 100));

                return (
                  <div 
                    key={ticket.id}
                    onClick={() => onSelectTicket(ticket.id, "incident")}
                    className="p-3.5 rounded-lg bg-slate-800/30 border border-slate-850/60 hover:border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-all duration-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 group"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800">
                          {ticket.id}
                        </span>
                        <span className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border ${getPriorityBadgeClass(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                        {getStatusBadge(ticket.status)}
                        <span className="text-slate-500 text-xs font-mono">{ticket.deck}</span>
                      </div>
                      <h4 className="font-semibold text-slate-200 group-hover:text-blue-400 text-sm truncate transition-colors">
                        {ticket.title}
                      </h4>
                      {/* SLA Progress Bar */}
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-2">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            ticket.slaBreached ? 'bg-rose-500' : ratio > 80 ? 'bg-amber-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 md:pl-4 self-stretch md:self-auto justify-between md:justify-center">
                      <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span className={limit.color}>{limit.text}</span>
                      </div>
                      <span className="text-xs text-blue-400 group-hover:underline inline-flex items-center gap-0.5 font-semibold mt-1">
                        Inspect
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}

              {tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length === 0 && (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No active incidents. The vessel is currently sailing pristine.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Technician workloads & Marine dispatch updates */}
        <div className="space-y-6">
          
          {/* Workload */}
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-emerald-400" />
              Technician Assignment Deck
            </h3>
            <div className="space-y-4" id="tech-workloads">
              {Object.entries(technicianStats).map(([tech, stats], i) => (
                <div key={i} className="p-3 bg-slate-800/30 border border-slate-800/60 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      {tech}
                    </span>
                    <span className="text-xs font-mono text-slate-405">
                      {stats.active} Active / {stats.resolved} Closed
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-505">
                    <span>Task Load Level</span>
                    <span>{stats.active > 2 ? 'High' : stats.active > 0 ? 'Optimal' : 'Standby'}</span>
                  </div>
                  {/* Visual mini progress stacked */}
                  <div className="w-full h-2 bg-slate-800 rounded-full flex overflow-hidden">
                    <div className="bg-blue-500 h-full" style={{ width: `${(stats.active / (stats.total || 1)) * 100}%` }} title="Active tickets" />
                    <div className="bg-emerald-500 h-full" style={{ width: `${(stats.resolved / (stats.total || 1)) * 100}%` }} title="Resolved tickets" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Marine Operations summary card */}
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl p-5 text-xs space-y-3">
            <h4 className="text-slate-300 font-display flex items-center gap-1.5 uppercase font-semibold text-xs tracking-wider">
              <RefreshCcw className="w-3.5 h-3.5 text-amber-500" />
              Onboard Security Protocols
            </h4>
            <p className="text-slate-400 leading-relaxed font-sans">
              All technician logs require verification by Chief Officer or IT Lead. Active SLA durations are hardcoded under the marine logistics protocols.
            </p>
            <div className="pt-2 border-t border-slate-800/40 flex justify-between text-slate-505 font-mono text-[10px]">
              <span>VESSEL DEPART: SUZHOU</span>
              <span>GEO: IN-ROUTE</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
