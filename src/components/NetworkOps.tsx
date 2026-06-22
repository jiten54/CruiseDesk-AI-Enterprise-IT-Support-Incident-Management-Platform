import React, { useState } from 'react';
import { NetworkDevice } from '../types';
import { 
  Network, 
  Activity, 
  Wifi, 
  TrendingUp, 
  Cpu, 
  Terminal, 
  Play, 
  CheckCircle, 
  AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NetworkOpsProps {
  devices: NetworkDevice[];
  onRefresh: () => void;
}

export default function NetworkOps({ devices, onRefresh }: NetworkOpsProps) {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('NET-SAT-KU02');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  const selectedDevice = devices.find(d => d.id === selectedDeviceId) || devices[0];

  const getStatusIcon = (status: 'Online' | 'Warning' | 'Offline') => {
    switch (status) {
      case 'Online': return <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />;
      case 'Warning': return <span className="h-2 w-2 rounded-full bg-orange-400 ring-4 ring-orange-400/20 animate-pulse" />;
      case 'Offline': return <span className="h-2 w-2 rounded-full bg-red-650 ring-4 ring-red-500/20" />;
    }
  };

  const getUptimesAverage = () => {
    const sum = devices.reduce((acc, d) => acc + d.uptimePct, 0);
    return (sum / devices.length).toFixed(2);
  };

  // Simulated traceroute diagnostic trigger
  const runDiagnosticConsole = () => {
    if (isDiagnosing) return;
    setIsDiagnosing(true);
    setConsoleLogs([]);

    const deviceName = selectedDevice.deviceName;
    const ip = selectedDevice.ipAddress;
    
    const logs = [
      `CRUISE-DESK-NET-DAEMON ~ ssh root@${ip}`,
      `[AUTH] SSH Handshake established. TLS-v1.3 AES-256 GCM...`,
      `[CONN] Probing network interface parameters on ${deviceName}...`,
      `[PING] ping -c 4 ${ip}`,
      `PING ${ip} (10.120.x.x) 56(84) bytes of data.`,
      `64 bytes from ${ip}: icmp_seq=1 ttl=64 time=${selectedDevice.pingMs} ms`,
      `64 bytes from ${ip}: icmp_seq=2 ttl=64 time=${selectedDevice.pingMs + (Math.floor(Math.random() * 5) - 2)} ms`,
      `64 bytes from ${ip}: icmp_seq=3 ttl=64 time=${selectedDevice.pingMs + (Math.floor(Math.random() * 5) - 2)} ms`,
      `[INFO] Running DNS Reverse Lookup Sweep...`,
      `[DNS] PTR resolved: ${deviceName}.satellite.marine-ops.local`,
      `[DHCP] Lease state: ACTIVE. Subnet scope: 10.120.0.0/16`,
      `[ALARM] Diagnostic sweep complete. Health state: ${selectedDevice.status === 'Warning' ? 'WARNING: HIGH INTERFERENCE DETECTED' : 'EXCELLENT'}`
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setConsoleLogs(prev => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setIsDiagnosing(false);
      }
    }, 450);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="network-ops-module">
      
      {/* Title */}
      <div className="flex justify-between items-center sm:flex-row flex-col gap-4">
        <div>
          <h1 className="text-2xl font-light text-slate-200 flex items-center gap-2">
            <Network className="w-5 h-5 text-blue-500" />
            Network Ops <span className="text-slate-500 font-normal">— Connectivity Desk</span>
          </h1>
          <p className="text-slate-550 text-xs mt-0.5 font-sans">Diagnose satellite latency, monitor core VLAN configurations, examine DNS zones, and run traceroutes.</p>
        </div>
        <button
          onClick={onRefresh}
          className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer outline-none"
        >
          Force Ping Sweep
        </button>
      </div>

      {/* Health metrics bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="net-metrics-bar">
        {[
          { title: "Average Marine Ping", val: "135 ms", sub: "Satellite delay included", col: "text-blue-400", icon: <Activity className="w-4 h-4 text-blue-500" /> },
          { title: "Consolidated Uptime Ratio", val: `${getUptimesAverage()}%`, sub: "All Deck Core Switches", col: "text-emerald-400", icon: <TrendingUp className="w-4 h-4 text-emerald-500" /> },
          { title: "Satellite Dome redundant gain", val: "Ku-Band RED", sub: "Auto-transition failover active", col: "text-orange-400", icon: <Wifi className="w-4 h-4 text-orange-500" /> }
        ].map((card, i) => (
          <div key={i} className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl flex justify-between items-center">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-550 block mb-1">{card.title}</span>
              <span className={`text-2xl font-semibold ${card.col}`}>{card.val}</span>
              <span className="text-[10px] text-slate-500 block mt-1">{card.sub}</span>
            </div>
            <div className="p-2 bg-slate-950 rounded-xl border border-slate-850">
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Network device grid & Live Tracing workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Network nodes listing */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl space-y-3">
            <h3 className="font-light text-slate-200 text-sm flex items-center gap-1.5">
              <Network className="w-4 h-4 text-blue-500" />
              Onboard Core Nodes Registry
            </h3>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 font-sans">
              {devices.map(node => (
                <div 
                  key={node.id}
                  onClick={() => setSelectedDeviceId(node.id)}
                  className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${
                    selectedDeviceId === node.id 
                      ? 'bg-slate-900/40 border-blue-500 shadow-sm shadow-blue-500/10' 
                      : 'bg-slate-950/40 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(node.status)}
                      <span className="font-mono text-xs font-bold text-slate-300">{node.deviceName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 block">IP: {node.ipAddress} | {node.location}</span>
                  </div>

                  <div className="text-right text-[10px] font-mono whitespace-nowrap text-slate-400">
                    <div className="text-emerald-450 font-bold">{node.uptimePct}% Uptime</div>
                    <div>Lat: {node.pingMs} ms</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Diagnostics terminal container */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl flex flex-col justify-between self-stretch h-full">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-850 pb-3 h-10">
                <h3 className="font-light text-slate-205 text-sm flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-blue-500" />
                  Active Connectivity Diagnostic swept: {selectedDevice.deviceName}
                </h3>
                
                <button
                  onClick={runDiagnosticConsole}
                  disabled={isDiagnosing}
                  className="px-3.5 py-1.5 text-[11px] font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  <Play className="w-3 h-3 text-white fill-current" />
                  {isDiagnosing ? "PROBING..." : "RUN TRACE"}
                </button>
              </div>

              {/* Node specifications detail */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950/40 p-3 rounded-xl border border-slate-850 font-mono">
                <div>
                  <span className="block text-slate-550 text-[10px] uppercase">Node Type</span>
                  <span className="text-slate-300">{selectedDevice.type}</span>
                </div>
                <div>
                  <span className="block text-slate-550 text-[10px] uppercase">Load Rate (CPU)</span>
                  <span className="text-orange-400 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" />
                    {selectedDevice.cpuUsagePct}%
                  </span>
                </div>
                <div>
                  <span className="block text-slate-550 text-[10px] uppercase">Throughput</span>
                  <span className="text-blue-400">{selectedDevice.throughputMbps} Mbps</span>
                </div>
                <div>
                  <span className="block text-slate-550 text-[10px] uppercase">Alarm Profile</span>
                  <span className="flex items-center gap-1">
                    {selectedDevice.status === 'Warning' ? (
                      <span className="text-orange-400 flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" /> Warning</span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-0.5"><CheckCircle className="w-3 h-3" /> Nominal</span>
                    )}
                  </span>
                </div>
              </div>

              {/* UNIX Simulated Shell Terminal display */}
              <div className="rounded-xl bg-slate-950 border border-slate-850 p-4 space-y-1.5 h-[240px] overflow-y-auto font-mono text-xs text-emerald-400">
                {consoleLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed">
                    {log.startsWith('CRUISE-DESK-NET-DAEMON') ? (
                      <span className="text-slate-400 font-bold">{log}</span>
                    ) : log.startsWith('[ALARM]') ? (
                      <span className="text-orange-400 font-bold">{log}</span>
                    ) : log.startsWith('[PING]') || log.startsWith('[INFO]') ? (
                      <span className="text-blue-400 font-semibold">{log}</span>
                    ) : (
                      <span>{log}</span>
                    )}
                  </div>
                ))}

                {consoleLogs.length === 0 && (
                  <div className="text-slate-550 h-full flex items-center justify-center text-xs italic">
                    Terminal ready. Select terminal trigger above to execute ping sweeps on {selectedDevice.deviceName}.
                  </div>
                )}
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-550 pt-2 border-t border-slate-850/40 text-center mt-3">
              DNS primary zone: ns1.rccl-ops.marine.dhcp-range: 10.120.0.100 - 10.120.254.254
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
