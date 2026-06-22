import React, { useState } from 'react';
import { Ticket } from '../types';
import { 
  Bot, 
  Send, 
  Cpu, 
  HelpCircle, 
  ChevronRight, 
  FileTerminal, 
  Wrench, 
  BookOpen, 
  Check, 
  Layers,
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AIAssistantProps {
  tickets: Ticket[];
  onDiagnoseTicket: (ticketId: string) => Promise<any>;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function AIAssistant({ tickets, onDiagnoseTicket }: AIAssistantProps) {
  // Selector state
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  
  // Diagnosis result
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnoseError, setDiagnoseError] = useState('');

  // Chatbot state
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'assistant', text: "Awaiting instructions. I am fully synchronized with CruiseDesk telemetry, SAT-Ku bands, POS mapping files, and Deck switches. Ask me anything!" }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Copied CLI code helper
  const [copiedCmd, setCopiedCmd] = useState(false);

  const activeVesselTickets = tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');

  // Trigger Gemini Diagnosis
  const handleDiagnose = async () => {
    if (!selectedTicketId) return;
    setIsDiagnosing(true);
    setDiagnostics(null);
    setDiagnoseError('');

    try {
      const data = await onDiagnoseTicket(selectedTicketId);
      if (data && data.success && data.diagnostics) {
        setDiagnostics(data.diagnostics);
      } else {
        setDiagnoseError('The analysis timed out or could not fetch Gemini context. Please review network.');
      }
    } catch (err) {
      setDiagnoseError('An unexpected error compromised communications with GenAI model.');
      console.error(err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Submit chat prompt
  const handleSendChat = async (presetText?: string) => {
    const textToSend = presetText || chatInput;
    if (!textToSend.trim()) return;

    // Append user message
    const userMsg: ChatMessage = { role: 'user', text: textToSend };
    setChatHistory(prev => [...prev, userMsg]);
    if (!presetText) setChatInput('');
    setIsTyping(true);

    try {
      const bodyPayload = {
        prompt: textToSend,
        history: chatHistory.slice(-6).map(h => ({ role: h.role, text: h.text })) // last 6 contexts
      };

      const res = await fetch("/api/ai/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();
      if (data && data.success && (data.reply || data.responseText)) {
        const replyText = data.reply || data.responseText;
        setChatHistory(prev => [...prev, { role: 'assistant', text: replyText }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'assistant', text: "Error: No response generated. Our server might be offline or undergoing satellite handshakes." }]);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', text: "Error: Comms failure. Please check if Express server is loaded." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  const chatPresetPills = [
    "WiFi address pool exhausted, what commands to run?",
    "How to re-register IPTV authentication?",
    "Verify satellite dome Heater relay current checklist",
    "Resolve Micros billing printer drift caliber"
  ];

  return (
    <div className="space-y-6" id="ai-troubleshooting-module">
      
      {/* Title */}
      <div className="flex select-none">
        <div>
          <h1 className="text-2xl font-light text-slate-200 flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-500" />
            CruiseDesk GenAI Flight Assistant
          </h1>
          <p className="text-slate-550 text-xs mt-0.5 font-sans">Maritime-fine-tuned telemetry advisor. Run full diagnostic traces and converse with shipboard AI.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Smart Incident Diagnosis Dashboard */}
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3">
              <h3 className="font-light text-slate-205 text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-500" />
                Select Incident for Deep Tracing
              </h3>
              <span className="text-[10px] font-mono text-emerald-450 bg-emerald-600/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-lg">
                MODEL: GEMINI-3.5-FLASH
              </span>
            </div>

            <div className="flex gap-3">
              <select
                value={selectedTicketId}
                onChange={e => setSelectedTicketId(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500 font-sans"
              >
                <option value="">-- Active Fleet Incidents --</option>
                {activeVesselTickets.map(ticket => (
                  <option key={ticket.id} value={ticket.id}>
                    {ticket.id} - {ticket.title.substring(0, 48)}...
                  </option>
                ))}
              </select>
              
              <button
                onClick={handleDiagnose}
                disabled={!selectedTicketId || isDiagnosing}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs disabled:opacity-40 select-none cursor-pointer transition-colors"
              >
                {isDiagnosing ? "DIAGNOSING..." : "ANALYZE"}
              </button>
            </div>

            {diagnoseError && (
              <div className="p-3 bg-red-950/20 border border-red-900/60 text-xs text-red-305 rounded-xl leading-relaxed">
                {diagnoseError}
              </div>
            )}

            {/* Generated diagnostics report panel */}
            <AnimatePresence>
              {diagnostics && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0 }}
                  className="space-y-4 pt-3 text-xs leading-relaxed"
                  id="gemini-telemetry-output"
                >
                  {/* Summary analysis card */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wide block">Dynamic Symptoms Analysis</span>
                    <p className="text-slate-300 text-xs leading-relaxed">{diagnostics.symptomsAnalysis}</p>
                    
                    <div className="pt-2 mt-2 border-t border-slate-850 grid grid-cols-2 gap-3 text-[10px] font-mono">
                      <div>
                        <span className="text-slate-550 block">Diagnosed Fail RootCause:</span>
                        <span className="text-blue-450 font-semibold">{diagnostics.diagnosedRootCause}</span>
                      </div>
                      <div>
                        <span className="text-slate-550 block">Assigned Support Group:</span>
                        <span className="text-orange-450 font-semibold">{diagnostics.targetDepartment}</span>
                      </div>
                    </div>
                  </div>

                  {/* Steps list */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2.5">
                    <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wide block flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5" /> Proposed Correction Action Plan
                    </span>
                    <div className="space-y-1.5 pl-1.5">
                      {diagnostics.stepByStepActionPlan?.map((step: string, i: number) => (
                        <div key={i} className="flex gap-2 text-slate-400">
                          <span className="text-blue-400 font-mono font-bold select-none">{i+1}.</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Manual indices */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-505 block uppercase font-mono text-[9px]">Manual Cross reference</span>
                        <span className="text-slate-300 font-semibold tracking-tight">{diagnostics.relevantManualSections || "Section 12.3: Satellite Redundancy"}</span>
                      </div>
                    </div>

                    {/* Copy CLI command card */}
                    <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1 flex flex-col justify-between">
                      <div>
                        <span className="text-slate-505 block uppercase font-mono text-[9px] flex items-center gap-1">
                          <FileTerminal className="w-3.5 h-3.5" /> Automated correction shell script
                        </span>
                        <code className="text-[10px] font-mono bg-slate-900/60 px-1.5 py-0.5 rounded text-emerald-450 block truncate border border-slate-850 mt-1">
                          {diagnostics.automatedFixCommand || "sys-calibration --port MDR-04 --factor-y 1"}
                        </code>
                      </div>
                      <button
                        onClick={() => copyToClipboard(diagnostics.automatedFixCommand || "sys-calibration --port MDR-04 --factor-y 1")}
                        className="text-right text-[10px] text-blue-400 hover:text-blue-300 block mt-1 leading-none cursor-pointer font-bold focus:outline-none"
                      >
                        {copiedCmd ? "Copied command!" : "Copy shell command"}
                      </button>
                    </div>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

            {!diagnostics && !isDiagnosing && (
              <div className="h-44 flex flex-col justify-center items-center border border-dashed border-slate-800 p-6 rounded-2xl text-center text-slate-500 select-none">
                <ClipboardList className="w-8 h-8 text-slate-600 mb-2" />
                <span className="text-xs">No traces compiled. Select an active incident profile from the list above to build an AI diagnosis.</span>
              </div>
            )}

            {isDiagnosing && (
              <div className="h-44 flex flex-col justify-center items-center text-center text-slate-400">
                <Bot className="w-8 h-8 text-blue-500 animate-spin mb-2" />
                <span className="text-xs font-mono">Running Shipboard AI Diagnostic sequence over ticket parameters...</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Support Chatbot Container */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl flex flex-col justify-between h-[525px] h-full" id="chatbot-panel">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-850 pb-2.5 h-10">
                <h3 className="font-light text-slate-205 text-sm flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-blue-500" />
                  Direct Comms: CruiseDesk Bot
                </h3>
                <span className="text-[9px] font-mono text-slate-500">AES-256 RED SECURE</span>
              </div>

              {/* Chat log thread bubble space */}
              <div className="space-y-3 h-[290px] overflow-y-auto pr-1" id="chat-thread-container">
                {chatHistory.map((msg, index) => (
                  <div 
                    key={index} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-br-none' 
                        : 'bg-slate-950 border border-slate-850/60 text-slate-300 rounded-bl-none'
                    }`}>
                    <div className="text-[9px] font-mono text-slate-500 mb-1">
                        {msg.role === 'user' ? 'CRU_TERM_B' : 'CRUISE_DESK_AI'}
                      </div>
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="p-3 rounded-2xl text-xs bg-slate-950/40 text-slate-400 border border-slate-850/60 rounded-bl-none animate-pulse">
                      In-Route satellite query processing...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom input area and pills */}
            <div className="space-y-3 pt-3 border-t border-slate-850 mt-2">
              {/* Preset suggestion pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
                {chatPresetPills.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendChat(p)}
                    className="px-2.5 py-1 bg-slate-950 border border-slate-850 rounded-lg text-[9px] text-blue-400 hover:border-slate-750 hover:bg-slate-900/60 whitespace-nowrap outline-none cursor-pointer transition-all"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Chat Input form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Ask a technical or hardware routing question..."
                  onKeyDown={e => { if (e.key === 'Enter') handleSendChat(); }}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-blue-500 font-sans"
                />
                
                <button
                  onClick={() => handleSendChat()}
                  disabled={!chatInput.trim()}
                  className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex justify-center items-center disabled:opacity-50 border border-transparent cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
