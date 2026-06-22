import React, { useState } from 'react';
import { HelpCircle, Search, Info, CheckSquare, ChevronDown, CheckCircle } from 'lucide-react';
import { TicketCategory, TicketPriority } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SupportPortalProps {
  onSubmitTicket: (ticket: any) => void;
  isSubmitting: boolean;
}

interface KBArticle {
  title: string;
  category: string;
  problem: string;
  fix: string;
}

export default function SupportPortal({ onSubmitTicket, isSubmitting }: SupportPortalProps) {
  // Search query
  const [kbSearch, setKbSearch] = useState('');
  const [expandedKbIndex, setExpandedKbIndex] = useState<number | null>(null);

  // Quick ticket creation
  const [ticketLoggedAlert, setTicketLoggedAlert] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCat, setPCat] = useState<TicketCategory>('Hardware');
  const [pPriority, setPPriority] = useState<TicketPriority>('Medium');
  const [pDeck, setPDeck] = useState('Deck 4 Midship');
  const [pCabin, setPCabin] = useState('Crew Mess');

  // Interactive Checklist states (Self service diagnostics)
  const [checklistChecks, setChecklistChecks] = useState([
    { id: 1, text: "Wait 15 seconds after terminal hard reset", done: false },
    { id: 2, text: "Verify power cables are completely screwed into standard marine outlet", done: false },
    { id: 3, text: "Check room router link LED lights are green (No blinking amber)", done: false },
    { id: 4, text: "Clear cookie storage or POS middleware state cache if prompted", done: false }
  ]);

  // Knowledge base mock articles
  const kbArticles: KBArticle[] = [
    {
      title: "Interactive IPTV auth missing / registration failing",
      category: "Guest Service",
      problem: "Cabin TVs displaying 'Authentication Required' or stuck on loading logo.",
      fix: "Log in to primary Hotel PMS. Select cabin number. Trigger PMS Guest Reload signal. On the TV, press Red + Green buttons on remote simultaneously for 5 seconds to clear IP cached cookies."
    },
    {
      title: "Micros Galley touch terminal is register-offset",
      category: "Software",
      problem: "Waitstaff register incorrect items due to calibration coordinate scaling issues.",
      fix: "Power off the terminal. Hold fingers on any screen corner during boot up. Select 'Touchscreen Calibrate'. Click exactly on targets. If drift persists, remote restart the local terminal daemon."
    },
    {
      title: "Crew WiFi - No IP address allocated",
      category: "Network",
      problem: "Smartphones connect to crew WiFi, but state 'No internet connection' and stay unregistered.",
      func: "This indicates address lease exhaustion on DHCP pool 10.120.8.0. Request IT support to purge expired lease buffers of crew VLAN."
    } as any,
    {
      title: "Double Order Printer print failure / Red light flashing",
      category: "Hardware",
      problem: "POS printer has blinking error LED, print queue backlog rising.",
      fix: "Ensure thermal paper roll direction is correct. Open top lid, clean the micro-switch sensor with a dry cloth. Ensure physical serial-over-LAN transceiver is completely locked. Reboot to flush buffers."
    }
  ];

  const handlePortalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle || !pDesc) return;

    onSubmitTicket({
      title: pTitle,
      description: pDesc,
      category: pCat,
      priority: pPriority,
      deck: pDeck,
      cabinOrZone: pCabin,
      reporterName: "Crew Self-Service Portal",
      reporterRole: "Crew Member"
    });

    setTicketLoggedAlert(true);
    setPTitle('');
    setPDesc('');
    setTimeout(() => setTicketLoggedAlert(false), 5000);
  };

  const toggleChecklist = (id: number) => {
    setChecklistChecks(prev => prev.map(c => c.id === id ? { ...c, done: !c.done } : c));
  };

  const filteredArticles = kbArticles.filter(art => 
    art.title.toLowerCase().includes(kbSearch.toLowerCase()) ||
    art.problem.toLowerCase().includes(kbSearch.toLowerCase()) ||
    art.fix.toLowerCase().includes(kbSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in" id="support-portal-module">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-light text-slate-200 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-500" />
          Self-Service Portal <span className="text-slate-500 font-normal">— Crew Diagnostics</span>
        </h1>
        <p className="text-slate-550 text-xs mt-0.5 font-sans">Instant crew diagnostics manuals, quick action FAQs, and decentralized ticket submissions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Quick Ticket Logger Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl">
            <h3 className="font-light text-slate-250 mb-4 flex items-center gap-1.5 text-md">
              <Info className="w-4 h-4 text-blue-500" />
              Submit Issue Dispatch to Operations center
            </h3>

            {ticketLoggedAlert && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-3 bg-emerald-950/20 border border-emerald-900/65 rounded-lg text-xs text-emerald-300 flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4 text-emerald-400 animate-bounce" />
                Your ticket has been queued! The IT Command Center has received your telemetry and dispatched a stand-by engineer.
              </motion.div>
            )}

            <form onSubmit={handlePortalSubmit} className="space-y-4 font-sans">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Issue Overview</label>
                <input 
                  type="text" 
                  value={pTitle}
                  onChange={e => setPTitle(e.target.value)}
                  placeholder="E.g., Cabin 8104 remote touch responsive lag"
                  className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-805 text-white outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Action symptoms / detailed description</label>
                <textarea 
                  rows={3}
                  value={pDesc}
                  onChange={e => setPDesc(e.target.value)}
                  placeholder="Describe what occurred. Include light indicators, error codes, and what specific hotel or maritime machine is impacted..."
                  className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-805 text-white outline-none focus:border-blue-500 resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Deck Location</label>
                  <input 
                    type="text" 
                    value={pDeck}
                    onChange={e => setPDeck(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-805 text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Cabin No / Compartment</label>
                  <input 
                    type="text" 
                    value={pCabin}
                    onChange={e => setPCabin(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-805 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Incident Category</label>
                  <select
                    value={pCat}
                    onChange={e => setPCat(e.target.value as TicketCategory)}
                    className="w-full bg-slate-950 border border-slate-805 text-xs py-1.5 px-2 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    <option value="Hardware" className="bg-slate-950">Hardware Failure</option>
                    <option value="Software" className="bg-slate-950">POS Software Failure</option>
                    <option value="Network" className="bg-slate-950">Vessel WiFi / Access Point</option>
                    <option value="Password Reset" className="bg-slate-950">Deck Credentials Reset</option>
                    <option value="Guest Service" className="bg-slate-950 font-sans">Cabin IPTV smart television</option>
                    <option value="Satelite TV" className="bg-slate-950">Satellite Redundancy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Incident Severity</label>
                  <select
                    value={pPriority}
                    onChange={e => setPPriority(e.target.value as TicketPriority)}
                    className="w-full bg-slate-950 border border-slate-805 text-xs py-1.5 px-2 rounded-lg text-white outline-none focus:border-blue-500"
                  >
                    <option value="High" className="bg-slate-950">Operations Stalled (High Priority)</option>
                    <option value="Medium" className="bg-slate-950">Operations Active with Lag (Medium)</option>
                    <option value="Low" className="bg-slate-950">Request / Inquiry (Low Priority)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-555 text-white text-xs font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Connecting to Bridge Ops..." : "Dispatch Incident Ticket"}
              </button>
            </form>
          </div>
        </div>        {/* Right Column: KB and Checklists */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Diagnostic Checklists */}
          <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl">
            <h3 className="font-light text-slate-200 text-sm mb-3 flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-blue-500" />
              Onboard Basic Verification Protocol
            </h3>
            <p className="text-slate-500 text-xs mb-3 font-sans">Please verify standard diagnostics before elevating tickets to bridge network command.</p>
            <div className="space-y-2 font-sans">
              {checklistChecks.map(check => (
                <div 
                  key={check.id}
                  onClick={() => toggleChecklist(check.id)}
                  className="flex items-start gap-2.5 p-2 bg-slate-950/40 hover:bg-slate-900/40 rounded-xl transition-all cursor-pointer border border-slate-850"
                >
                  <input 
                    type="checkbox" 
                    checked={check.done}
                    readOnly
                    className="mt-0.5 pointer-events-none accent-blue-500"
                  />
                  <span className={`text-xs ${check.done ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                    {check.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* KB Manual Database search */}
          <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl space-y-4">
            <h3 className="font-light text-slate-200 text-sm flex items-center gap-1.5">
              <Search className="w-4 h-4 text-blue-500" />
              IT Operations Flight-Deck Manual
            </h3>

            <input 
              type="text" 
              value={kbSearch}
              onChange={e => setKbSearch(e.target.value)}
              placeholder="Search KB manual keywords..."
              className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-850 text-white outline-none focus:border-blue-500 placeholder-slate-500 font-sans"
            />

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {filteredArticles.map((art, idx) => (
                <div key={idx} className="bg-slate-950/30 border border-slate-850 rounded-xl font-sans">
                  <button
                    onClick={() => setExpandedKbIndex(expandedKbIndex === idx ? null : idx)}
                    className="w-full text-left p-2.5 text-xs font-semibold text-slate-300 flex justify-between items-center outline-none cursor-pointer"
                  >
                    <span>{art.title}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${expandedKbIndex === idx ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {expandedKbIndex === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-slate-850"
                      >
                        <div className="p-2.5 text-[11px] text-slate-400 space-y-1 bg-slate-950/20">
                          <div><span className="font-semibold text-xs text-slate-300">Symptoms: </span>{art.problem}</div>
                          <div className="text-emerald-400 mt-1"><span className="font-semibold text-xs text-emerald-300 font-sans">Procedure: </span>{art.fix}</div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
