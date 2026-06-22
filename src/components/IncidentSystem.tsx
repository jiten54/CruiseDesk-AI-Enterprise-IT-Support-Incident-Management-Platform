import React, { useState } from 'react';
import { Ticket, TicketStatus, TicketPriority, TicketCategory } from '../types';
import { 
  PlusCircle, 
  Search, 
  Filter, 
  MessageSquare, 
  Hammer, 
  Settings2, 
  AlertOctagon, 
  Send, 
  Workflow, 
  CheckCircle,
  FileCheck2,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IncidentSystemProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string | null) => void;
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket> & { additionComment?: string; author?: string }) => void;
  onCreateTicket: (ticket: any) => void;
  isUpdating: boolean;
}

export default function IncidentSystem({ 
  tickets, 
  selectedTicketId, 
  onSelectTicket, 
  onUpdateTicket, 
  onCreateTicket,
  isUpdating
}: IncidentSystemProps) {
  
  // Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Form states for adding tickets
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState<TicketCategory>('Hardware');
  const [newPriority, setNewPriority] = useState<TicketPriority>('Medium');
  const [newDeck, setNewDeck] = useState('Deck 6');
  const [newCabin, setNewCabin] = useState('Main Casino');
  const [newReporter, setNewReporter] = useState('Chief Purser Hans');
  const [newReporterRole, setNewReporterRole] = useState('Guest Service');

  // Action fields for selected ticket updates
  const [commentText, setCommentText] = useState('');
  const [rootCauseText, setRootCauseText] = useState('');
  const [resolutionText, setResolutionText] = useState('');
  const [selectedTech, setSelectedTech] = useState('');

  // Find currently active ticket
  const activeTicket = tickets.find(t => t.id === selectedTicketId) || null;

  // Available support crew list
  const techNames = [
    "Chief Tech Marcus Chen",
    "Network Eng Sarah Lin",
    "Communications Eng Sarah Lin",
    "Systems Eng Linus Wahlberg",
    "Hotel IT Lead David K."
  ];

  // Apply filters
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case 'Critical': return 'text-red-500 border border-red-500/20 bg-red-500/5';
      case 'High': return 'text-orange-400 border border-orange-400/20 bg-orange-400/5';
      case 'Medium': return 'text-blue-400 border border-blue-400/20 bg-blue-400/5';
      case 'Low': return 'text-slate-400 border border-slate-700 bg-slate-800/10';
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    onCreateTicket({
      title: newTitle,
      description: newDesc,
      category: newCat,
      priority: newPriority,
      deck: newDeck,
      cabinOrZone: newCabin,
      reporterName: newReporter,
      reporterRole: newReporterRole
    });

    // Reset form
    setNewTitle('');
    setNewDesc('');
    setIsCreating(false);
  };

  const handleUpdateAction = (updates: any) => {
    if (!selectedTicketId) return;
    onUpdateTicket(selectedTicketId, { ...updates, author: "Operator Term-B" });
  };

  const handleAddComment = () => {
    if (!commentText.trim() || !selectedTicketId) return;
    onUpdateTicket(selectedTicketId, {
      additionComment: commentText,
      author: "Chief Tech Marcus Chen"
    });
    setCommentText('');
  };

  const submitRCAAndResolution = () => {
    if (!selectedTicketId) return;
    onUpdateTicket(selectedTicketId, {
      rootCause: rootCauseText,
      resolutionHistory: resolutionText,
      status: 'Resolved'
    });
    setRootCauseText('');
    setResolutionText('');
  };

  return (
    <div className="space-y-6" id="incident-module">
      {/* Title */}
      <div className="flex justify-between items-center sm:flex-row flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
            <Workflow className="w-6 h-6 text-[#00b4d8]" />
            Incident Lifecyle & SLA Management
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">Diagnose, escalate, assign technicians, and track Root Cause Analysis (RCA) parameters.</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="px-4 py-2 text-xs font-semibold rounded-md bg-[#00b4d8] text-navy-950 hover:bg-[#30b3f7] flex items-center gap-2 transition-all outline-none shrink-0"
          id="btn-trigger-ticket-form"
        >
          <PlusCircle className="w-4 h-4" />
          {isCreating ? 'View Incident Board' : 'Log New Incident'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isCreating ? (
          /* Ticket Creation Form Container */
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-panel p-6 rounded-xl border border-navy-700 max-w-2xl mx-auto space-y-6"
            id="ticket-creation-container"
          >
            <div className="border-b border-navy-700 pb-3 flex justify-between items-center">
              <h3 className="font-display font-bold text-white text-lg">Log Vessel IT Incident Record</h3>
              <button onClick={() => setIsCreating(false)} className="text-xs text-slate-500 hover:text-slate-350">Cancel</button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase text-slate-400 mb-1.5">Reporting Officer / Crew</label>
                  <input 
                    type="text" 
                    value={newReporter}
                    onChange={e => setNewReporter(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded bg-navy-900 border border-navy-700 text-white outline-none focus:border-[#30b3f7] uppercase"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase text-slate-400 mb-1.5">Department / Role</label>
                  <select 
                    value={newReporterRole}
                    onChange={e => setNewReporterRole(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded bg-navy-900 border border-navy-700 text-white outline-none focus:border-[#30b3f7]"
                  >
                    <option value="Guest Service">Guest Service (Purser/Hotel)</option>
                    <option value="Crew">Crew (Bridge/Operations)</option>
                    <option value="Marine Tech">Marine Electrical</option>
                    <option value="Casino Office">Casino Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Incident Title</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="E.g., Deck 4 Dining Printer status jam / LAN port dropped"
                  className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Symptom Description / Technical Context</label>
                <textarea 
                  rows={3}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Provide precise indicators: flashing warnings, static, error code logs..."
                  className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500 resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Vessel Deck Location</label>
                  <input 
                    type="text" 
                    value={newDeck} 
                    onChange={e => setNewDeck(e.target.value)}
                    placeholder="E.g. Deck 6 Starboard"
                    className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Cabin No / Zone area</label>
                  <input 
                    type="text" 
                    value={newCabin} 
                    onChange={e => setNewCabin(e.target.value)}
                    placeholder="E.g. Cabin 6204 / Server closet A"
                    className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Incident Category</label>
                  <select 
                    value={newCat} 
                    onChange={e => setNewCat(e.target.value as TicketCategory)}
                    className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                  >
                    <option value="Hardware">Hardware Failure</option>
                    <option value="Software">Software/Middleware</option>
                    <option value="Network">Network/WiFi Redundancy</option>
                    <option value="Password Reset">Credentials reset</option>
                    <option value="Guest Service">Cabin IPTV / PMS System</option>
                    <option value="Satelite TV">Maritime Satellite Link</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1.5">Escalation Priority (SLA)</label>
                  <select 
                    value={newPriority} 
                    onChange={e => setNewPriority(e.target.value as TicketPriority)}
                    className="w-full px-3 py-2 text-sm rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                  >
                    <option value="Critical">Critical (1hr SLA - Bridge/Nav Impact)</option>
                    <option value="High">High (4hr SLA - Revenue / Ops Impact)</option>
                    <option value="Medium">Medium (12hr SLA - Standby issue)</option>
                    <option value="Low">Low (24hr SLA - Non-ops item)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-2.5 text-xs text-white font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 flex justify-center items-center gap-1.5 cursor-pointer transition-colors"
              >
                Assemble & Deploy to Flight Deck
              </button>
            </form>
          </motion.div>
        ) : (
          /* Dual-column Incident view and detail controller */
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            id="ticket-board-workspace"
          >
            {/* Left Column: Filter and Ticket list */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Filters Box */}
              <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl space-y-3">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search ID, keyword, symptoms..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-850 text-white outline-none placeholder-slate-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-505 uppercase mb-1">Status</span>
                    <select
                      value={statusFilter}
                      onChange={e => setStatusFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 text-[10px] py-1 px-1 rounded text-slate-300 outline-none"
                    >
                      <option value="ALL">All Status</option>
                      <option value="Open">Open</option>
                      <option value="In Progress">Active</option>
                      <option value="Escalated">Escalated</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-[10px] font-mono text-slate-505 uppercase mb-1">Priority</span>
                    <select
                      value={priorityFilter}
                      onChange={e => setPriorityFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 text-[10px] py-1 px-1 rounded text-slate-300 outline-none"
                    >
                      <option value="ALL">All Priority</option>
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-[10px] font-mono text-slate-505 uppercase mb-1">Category</span>
                    <select
                      value={categoryFilter}
                      onChange={e => setCategoryFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 text-[10px] py-1 px-1 rounded text-slate-300 outline-none hover:border-blue-500"
                    >
                      <option value="ALL">All Category</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Software">Software</option>
                      <option value="Network">Network</option>
                      <option value="Password Reset">Pass Reset</option>
                      <option value="Guest Service">Guest IPTV</option>
                      <option value="Satelite TV">Satellite</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Incidents Listing */}
              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1" id="tickets-scrolldecor">
                {filteredTickets.map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => onSelectTicket(ticket.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedTicketId === ticket.id 
                        ? 'bg-slate-800/60 border-blue-500/80 glow-cyan' 
                        : 'bg-slate-900/30 border-slate-800 hover:border-slate-700 hover:bg-slate-800/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-mono font-bold text-slate-450">{ticket.id}</span>
                      <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-mono font-bold ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-200 mt-1.5 group-hover:text-blue-400 truncate">
                      {ticket.title}
                    </h4>

                    <p className="text-slate-400 text-xs line-clamp-2 mt-1">
                      {ticket.description}
                    </p>

                    <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-800/20 text-[10px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {ticket.deck}
                      </span>
                      <span>By: {ticket.reporterName}</span>
                    </div>
                  </div>
                ))}

                {filteredTickets.length === 0 && (
                  <div className="p-8 text-center bg-slate-900/20 border border-dashed border-slate-800 rounded-lg text-slate-500 text-xs">
                    No active incident records found matching query parameters.
                  </div>
                )}
              </div>

            </div>

            {/* Right Column: Detailed Pane workspace / selected Incident controller */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {activeTicket ? (
                  <motion.div
                    key={activeTicket.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-slate-900/30 border border-slate-800/15 p-5 rounded-2xl space-y-6"
                    id="ticket-details-active-workspace"
                  >
                    {/* Header Controls */}
                    <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-light text-slate-200 uppercase">{activeTicket.id}</h2>
                          <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${getPriorityColor(activeTicket.priority)}`}>
                            {activeTicket.priority}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">SLA Deadline: {new Date(activeTicket.slaDeadline).toLocaleString()}</span>
                      </div>

                      {/* State update commands */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-500 font-bold uppercase">Status:</span>
                        <select
                          value={activeTicket.status}
                          onChange={e => handleUpdateAction({ status: e.target.value as TicketStatus })}
                          disabled={isUpdating}
                          className="px-2.5 py-1 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-500 font-semibold outline-none hover:border-blue-500 cursor-pointer"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">Active</option>
                          <option value="Escalated">Escalated</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    {/* Metadata fields */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-950/40 p-3 rounded-xl border border-slate-850/80 text-xs font-mono">
                      <div>
                        <span className="block text-slate-550 text-[10px] uppercase">Reporter</span>
                        <span className="text-slate-350 font-bold">{activeTicket.reporterName}</span>
                      </div>
                      <div>
                        <span className="block text-slate-550 text-[10px] uppercase">Group Role</span>
                        <span className="text-slate-400">{activeTicket.reporterRole}</span>
                      </div>
                      <div>
                        <span className="block text-slate-550 text-[10px] uppercase">Deck Location</span>
                        <span className="text-slate-350">{activeTicket.deck}</span>
                      </div>
                      <div>
                        <span className="block text-slate-550 text-[10px] uppercase">Zone / Cabin</span>
                        <span className="text-blue-400 font-semibold">{activeTicket.cabinOrZone}</span>
                      </div>
                    </div>

                    {/* Description Block */}
                    <div className="space-y-2">
                      <span className="text-xs uppercase font-mono tracking-wider font-bold text-slate-500">Incident Narrative</span>
                      <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line p-3 bg-slate-950/20 rounded-xl border border-slate-850">
                        {activeTicket.description}
                      </p>
                    </div>

                    {/* Assign technician panel */}
                    <div className="p-4 rounded-xl border border-slate-850 space-y-3 bg-slate-900/10">
                      <h4 className="text-xs font-bold font-mono uppercase text-slate-500 flex items-center gap-1">
                        <Settings2 className="w-3.5 h-3.5" />
                        Technician dispatch & Assignment
                      </h4>
                      <div className="flex sm:flex-row flex-col gap-3">
                        <select
                          value={selectedTech || activeTicket.assignedTo || ''}
                          onChange={e => setSelectedTech(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                        >
                          <option value="">-- Standby technicians --</option>
                          {techNames.map((name, idx) => (
                            <option key={idx} value={name}>{name}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            if (selectedTech) handleUpdateAction({ assignedTo: selectedTech });
                          }}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          Reassign Dispatch
                        </button>
                      </div>
                    </div>

                    {/* Root Cause Analysis (RCA) Form section */}
                    <div className="p-4 rounded-xl border border-slate-850 space-y-3 bg-slate-900/10">
                      <h4 className="text-xs font-bold font-mono uppercase text-slate-500 flex items-center gap-1">
                        <Hammer className="w-3.5 h-3.5" />
                        Root Cause Analysis (RCA) & Resolution Registry
                      </h4>
                      
                      <div className="space-y-2 text-xs">
                        {activeTicket.rootCause ? (
                          <div className="space-y-1 bg-emerald-950/20 border border-emerald-900/50 p-2.5 rounded text-emerald-300">
                            <span className="font-bold font-mono text-[10px] text-emerald-400 uppercase flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> Resolved RCA record:
                            </span>
                            <div className="font-semibold text-emerald-100 mt-1">Root Cause:</div>
                            <div className="text-slate-300">{activeTicket.rootCause}</div>
                            <div className="font-semibold text-emerald-100 mt-1">Resolution Strategy:</div>
                            <div className="text-slate-300">{activeTicket.resolutionHistory}</div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <p className="text-slate-500 text-xs font-sans">Register incident correction values once diagnostics are completed. This resolves the ticket automatically.</p>
                            <div>
                              <span className="block text-[10px] text-slate-500 uppercase font-mono mb-1">RCA Failure Mechanism</span>
                              <input 
                                type="text"
                                value={rootCauseText}
                                onChange={e => setRootCauseText(e.target.value)}
                                placeholder="E.g. Loose serial transceiver interface pin / corrupted touch driver memory segment"
                                className="w-full bg-slate-950 border border-slate-805 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
                              />
                            </div>
                            <div>
                              <span className="block text-[10px] text-slate-500 uppercase font-mono mb-1">Resolution Strategy Applied</span>
                              <textarea 
                                rows={2}
                                value={resolutionText}
                                onChange={e => setResolutionText(e.target.value)}
                                placeholder="E.g. Relocated touch sensor offset config, loaded default calibrations back into cache"
                                className="w-full bg-slate-950 border border-slate-805 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500 resize-none"
                              />
                            </div>
                            <button
                              onClick={submitRCAAndResolution}
                              disabled={!rootCauseText || !resolutionText}
                              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs leading-none cursor-pointer disabled:opacity-40 transition-colors"
                            >
                              Finalize & Resolve Ticket
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Operational Chat comments */}
                    <div className="space-y-4">
                      <span className="text-xs uppercase font-mono tracking-wider font-bold text-slate-500 flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4" />
                        Technician Activity log & Comments ({activeTicket.comments.length})
                      </span>

                      {/* Comments thread container */}
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {activeTicket.comments.map(comment => (
                          <div key={comment.id} className="p-3 bg-slate-950/40 rounded-xl border border-slate-900/50 space-y-1">
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-505">
                              <span className="font-bold text-slate-300">{comment.author}</span>
                              <span>{new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-slate-300 text-xs leading-relaxed font-sans">{comment.text}</p>
                          </div>
                        ))}

                        {activeTicket.comments.length === 0 && (
                          <div className="p-4 text-center text-slate-650 text-xs">
                            No log comments posted on this incident yet. Use standard logging below.
                          </div>
                        )}
                      </div>

                      {/* Comment Input */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          placeholder="Log updates / troubleshooting command results..."
                          onKeyDown={e => { if (e.key === 'Enter') handleAddComment(); }}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={handleAddComment}
                          className="p-1.5 bg-slate-905 hover:bg-slate-800 text-blue-400 rounded-lg border border-slate-800 flex justify-center items-center cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </motion.div>
                ) : (
                  <div className="h-[430px] flex flex-col justify-center items-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/5 p-6 text-center text-slate-500">
                    <AlertOctagon className="w-10 h-10 text-slate-650 mb-3" />
                    <h3 className="font-light text-slate-400 text-lg">Select an Incident Profile</h3>
                    <p className="text-xs text-slate-500 max-w-sm mt-1 font-sans">Pick an item from the live incidents listing to explore historical metrics, logs, technicians assignments, or to register root causes.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
