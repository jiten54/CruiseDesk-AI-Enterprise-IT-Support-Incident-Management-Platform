import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { Ticket, AuditLog, TicketPriority, TicketStatus } from '../types';
import { 
  BarChart4, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  History, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  AlertOctagon,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';

interface ExecutiveAnalyticsProps {
  tickets: Ticket[];
  auditLogs: AuditLog[];
}

export default function ExecutiveAnalytics({ tickets, auditLogs }: ExecutiveAnalyticsProps) {
  const [logSearch, setLogSearch] = useState('');

  // 1. Compute Category counts
  const categoryCounts: Record<string, number> = {};
  tickets.forEach(t => {
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });
  
  const categoryChartData = Object.entries(categoryCounts).map(([name, value]) => ({
    name, value
  }));

  // 2. Compute Priority counts
  const priorityCounts: Record<TicketPriority, number> = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  tickets.forEach(t => {
    priorityCounts[t.priority]++;
  });

  const priorityChartData = Object.entries(priorityCounts).map(([name, value]) => ({
    name, value
  }));

  // 3. Simulated SLA compliance timeline values
  const timelineSlaData = [
    { day: "Jun 15", compliance: 96 },
    { day: "Jun 16", compliance: 95 },
    { day: "Jun 17", compliance: 98 },
    { day: "Jun 18", compliance: 94 },
    { day: "Jun 19", compliance: 97 },
    { day: "Jun 20", compliance: 98 },
    { day: "Jun 21", compliance: 100 - Math.round((tickets.filter(t => t.slaBreached).length / (tickets.length || 1)) * 100) }
  ];

  // Global counts
  const total = tickets.length;
  const resolved = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
  const Open = tickets.filter(t => t.status === 'Open').length;
  const escalated = tickets.filter(t => t.status === 'Escalated').length;
  const active = tickets.filter(t => t.status === 'In Progress').length;
  const breached = tickets.filter(t => t.slaBreached).length;

  const slaPct = total > 0 ? Math.round(((total - breached) / total) * 105) : 100;
  const finalSlaPct = slaPct > 100 ? 100 : slaPct;

  // Chart Color Palettes - Sleek Corporate Colors
  const COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'];
  const PRIORITY_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  // PDF Report simulation download trigger
  const triggerPDFDownload = () => {
    const reportText = `
CRUISEDESK AI IT SUPPORT PLATFORM
=========================================
EXECUTIVE OPERATIONS SUMMARY: ${new Date().toLocaleDateString()}
=========================================
TOTAL ACTIVE INCIDENTS ACCIDENT LOGS: ${total}
RESOLVED INCIDENTS STATE PRE-COMM: ${resolved}
SLA COMPLIANCE STATUS REGISTRY: ${finalSlaPct}%
SATELLITE DOMES NOMINAL TELEMETRY: 99.82% Average

CATEGORY SUMMARY:
${Object.entries(categoryCounts).map(([cat, val]) => `- ${cat}: ${val}`).join("\n")}

PRIORITY DISPATCH LEVEL LOGS:
- Critical: ${priorityCounts.Critical}
- High: ${priorityCounts.High}
- Medium: ${priorityCounts.Medium}
- Low: ${priorityCounts.Low}

=========================================
LOGS GENERATIVE SIGN OFF: CruiseDesk AI Command Center
    `;
    
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CruiseDesk_Executive_Summary_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // CSV Report download trigger
  const triggerCSVDownload = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Incident ID,Title,Category,Priority,Status,Location,Reporter,Created At\n";
    
    tickets.forEach(t => {
      csvContent += `"${t.id}","${t.title.replace(/"/g, '""')}","${t.category}","${t.priority}","${t.status}","${t.deck} - ${t.cabinOrZone}","${t.reporterName}","${t.createdAt}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encodedUri;
    link.download = `CruiseDesk_All_Incidents_${Date.now()}.csv`;
    link.click();
  };

  // Filter audit records
  const filteredLogs = auditLogs.filter(log => 
    log.user.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.details.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.category.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div className="space-y-6" id="analytics-reporting-module">
      {/* Title */}
      <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-light text-slate-200 flex items-center gap-2">
            <BarChart4 className="w-5 h-5 text-blue-500" />
            Operations Center <span className="text-slate-500 font-normal">— Analytics Desk</span>
          </h1>
          <p className="text-slate-550 text-xs mt-0.5 font-sans">Vessel analytics dashboards, SLA trends, category indices, and downloadable incident manifests.</p>
        </div>

        {/* Action downloads */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={triggerPDFDownload}
            className="px-3.5 py-1.5 bg-slate-950 border border-slate-800 hover:border-slate-750 text-blue-400 uppercase tracking-wide rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1.5 focus:outline-none cursor-pointer transition-colors"
          >
            <FileText className="w-4 h-4" />
            Vessel Summary (.TXT)
          </button>
          
          <button
            onClick={triggerCSVDownload}
            className="px-3.5 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-450 uppercase tracking-wide border border-emerald-500/20 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1.5 focus:outline-none cursor-pointer transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            CSV raw manifest
          </button>
        </div>
      </div>

      {/* Grid count cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="agg-count-cards">
        {[
          { title: "SLA compliance ratio", val: `${finalSlaPct}%`, status: finalSlaPct > 90 ? 'nominal' : 'congested', col: "text-emerald-400", sub: "Goal threshold > 92%", icon: <CheckCircle className="w-4 h-4 text-emerald-500" /> },
          { title: "Avg Resolution period", val: "38 mins", status: 'congested', col: "text-blue-400", sub: "Bridge criteria under 1hr", icon: <Clock className="w-4 h-4 text-blue-500" /> },
          { title: "Unresolved backlog", val: Open + active + escalated, status: 'warning', col: "text-orange-450", sub: "Priority queued tasks", icon: <AlertOctagon className="w-4 h-4 text-orange-500" /> },
          { title: "Escalated to carrier", val: escalated, status: 'danger', col: "text-red-550", sub: "Maritime engineering", icon: <TrendingUp className="w-4 h-4 text-red-500" /> }
        ].map((card, i) => (
          <div key={i} className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl">
            <div className="flex justify-between">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">{card.title}</span>
              {card.icon}
            </div>
            <div className="text-2xl font-light my-1.5 text-white">{card.val}</div>
            <div className="text-[10px] text-slate-550 font-mono">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Main charting grid row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Breakdown (Pie) */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl h-[340px] flex flex-col justify-between">
          <h3 className="text-slate-205 text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5 select-none h-6">
            Incident categories breakdown
          </h3>
          
          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name }) => `${name.substring(0, 10)}`}
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#090d16', border: '1px solid #1e293b', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-slate-550 h-full flex items-center justify-center text-xs">No Categories to plot</span>
            )}
          </div>
          <div className="text-center text-[10px] font-mono text-slate-550 h-5">
            Total classified records: {total}
          </div>
        </div>

        {/* Priority Volumes (Bar) */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl h-[340px] flex flex-col justify-between">
          <h3 className="text-slate-205 text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5 select-none h-6">
            Incident Priority distribution
          </h3>

          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="98%">
              <BarChart data={priorityChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#090d16', border: '1px solid #1e293b', color: '#fff' }} />
                <Bar dataKey="value" fill="#3b82f6">
                  {priorityChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center text-[10px] font-mono text-slate-550 h-5">
            Bridge Critical SLA Limit: 1 HR
          </div>
        </div>

        {/* SLA Timeline Tracking (Line) */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl h-[340px] flex flex-col justify-between">
          <h3 className="text-slate-205 text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5 select-none h-6">
            Compliance timeline ratio
          </h3>

          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="98%">
              <LineChart data={timelineSlaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                <YAxis domain={[80, 100]} stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#090d16', border: '1px solid #1e293b', color: '#fff' }} />
                <Line type="monotone" dataKey="compliance" stroke="#10b981" strokeWidth={3} dot={{ fill: '#090d16', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center text-[10px] font-mono text-slate-550 h-5">
            Target SLA compliance baseline: 92%
          </div>
        </div>

      </div>

      {/* Operational Logs & Audits Browser */}
      <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <h3 className="font-light text-slate-200 text-sm flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-500" />
            Recent Shipboard System Audit manifestations
          </h3>
          
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-500">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input 
              type="text" 
              value={logSearch}
              onChange={e => setLogSearch(e.target.value)}
              placeholder="Search logs details / actors..."
              className="w-full pl-7 pr-3 py-1.5 text-[11px] rounded-lg bg-slate-950 border border-slate-850 text-white outline-none placeholder-slate-500 font-sans"
            />
          </div>
        </div>

        {/* Tabular logs listing */}
        <div className="overflow-x-auto border border-slate-850 rounded-xl" id="audit-log-tabular-space font-sans">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead className="bg-slate-950/80 font-mono text-slate-400 border-b border-slate-850 uppercase text-[10px]">
              <tr>
                <th className="p-2.5">Date / Time</th>
                <th className="p-2.5">User Daemon</th>
                <th className="p-2.5">Action Code</th>
                <th className="p-2.5">System Group</th>
                <th className="p-2.5">Action Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-slate-300 font-mono">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-900/10">
                  <td className="p-2.5 whitespace-nowrap text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-2.5 whitespace-nowrap font-bold text-slate-205">{log.user}</td>
                  <td className="p-2.5 whitespace-nowrap">
                    <span className="px-1.5 py-0.5 rounded bg-blue-950/40 border border-blue-900 text-blue-400 uppercase font-semibold text-[9px] tracking-wide">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-2.5 whitespace-nowrap text-slate-450">{log.category}</td>
                  <td className="p-2.5 text-slate-400">{log.details}</td>
                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500 italic">
                    No matching audit records indexed under current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
