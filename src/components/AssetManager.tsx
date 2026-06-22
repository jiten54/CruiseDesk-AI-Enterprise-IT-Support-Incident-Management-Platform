import React, { useState } from 'react';
import { Asset, AssetCategory, AssetStatus } from '../types';
import { 
  Laptop, 
  Search, 
  Wrench, 
  Cpu, 
  Barcode, 
  Calendar, 
  ShieldCheck, 
  Tag, 
  User, 
  PlusSquare,
  Network
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AssetManagerProps {
  assets: Asset[];
  onCreateAsset: (asset: any) => void;
  onUpdateAsset: (assetId: string, updates: Partial<Asset>) => void;
}

export default function AssetManager({ assets, onCreateAsset, onUpdateAsset }: AssetManagerProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Form toggles
  const [isAdding, setIsAdding] = useState(false);
  
  // New Asset form states
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [serial, setSerial] = useState('');
  const [category, setCategory] = useState<AssetCategory>('Laptop');
  const [location, setLocation] = useState('Deck 2 Storage');
  const [status, setStatus] = useState<AssetStatus>('Spare');
  const [ipAddress, setIpAddress] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  // Editing state for maintenance actions
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case 'Active': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Active</span>;
      case 'Maintenance': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 animate-pulse">In Maintenance</span>;
      case 'Spare': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">Spare Pool</span>;
      case 'Decommissioned': return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-800 text-slate-500 border border-slate-700">Decommissioned</span>;
    }
  };

  const filteredAssets = assets.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !tag || !serial) return;

    onCreateAsset({
      name, tag, serialNumber: serial, category, location, status, ipAddress, assignedTo
    });

    // Reset Form
    setName('');
    setTag('');
    setSerial('');
    setIpAddress('');
    setAssignedTo('');
    setIsAdding(false);
  };

  const triggerMaintenanceCycle = (id: string, currentStatus: AssetStatus) => {
    const nextStatus: AssetStatus = currentStatus === 'Maintenance' ? 'Active' : 'Maintenance';
    onUpdateAsset(id, { status: nextStatus });
  };

  return (
    <div className="space-y-6" id="asset-manager-module">
      
      {/* Title */}
      <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-light text-slate-200 flex items-center gap-2">
            <Laptop className="w-5 h-5 text-blue-500" />
            Hardware Desk <span className="text-slate-500 font-normal">— Fleet Register</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-sans">Asset lifecycle tracking, serial logs, hardware deployments, and maintenance schedules.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 transition-all outline-none cursor-pointer"
          id="toggle-add-asset-btn"
        >
          <PlusSquare className="w-4 h-4" />
          {isAdding ? "Cancel Registration" : "Register Onboard Asset"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isAdding ? (
          /* Create Asset Form */
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-slate-900/45 backdrop-blur-xl p-6 rounded-2xl border border-slate-800/60 max-w-xl mx-auto space-y-6"
            id="asset-creation-form-container"
          >
            <div className="border-b border-slate-850 pb-3">
              <h3 className="font-light text-slate-200 text-md">Register Hardware Asset</h3>
            </div>

            <form onSubmit={handleCreateAsset} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Asset Model Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="E.g. Zebra Label Printer Z-120"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Fleet Tag ID</label>
                  <input 
                    type="text" 
                    value={tag}
                    onChange={e => setTag(e.target.value)}
                    placeholder="E.g. PRN-GAL-05"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Serial Number</label>
                  <input 
                    type="text" 
                    value={serial}
                    onChange={e => setSerial(e.target.value)}
                    placeholder="E.g. SN-ZEB-9281"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">IP Address (Optional)</label>
                  <input 
                    type="text" 
                    value={ipAddress}
                    onChange={e => setIpAddress(e.target.value)}
                    placeholder="E.g. 10.120.4.52"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1 font-sans">Asset Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as AssetCategory)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-1.5 px-2 rounded-lg text-white outline-none"
                  >
                    <option value="Laptop" className="bg-slate-950">Laptop / Portable</option>
                    <option value="Desktop" className="bg-slate-950">Desktop Console</option>
                    <option value="Printer" className="bg-slate-950">POS/Laser Printer</option>
                    <option value="Router" className="bg-slate-950">Gateway / Router</option>
                    <option value="Switch" className="bg-slate-950">Switch Rack Node</option>
                    <option value="Access Point" className="bg-slate-950 font-sans">Wireless AP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">State Lifecycle</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as AssetStatus)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-1.5 px-2 rounded-lg text-white outline-none"
                  >
                    <option value="Active" className="bg-slate-950">Operational (Active)</option>
                    <option value="Spare" className="bg-slate-950">Spare Inventory</option>
                    <option value="Maintenance" className="bg-slate-950">Under Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">Deployment Location</label>
                  <input 
                    type="text" 
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="E.g. Deck 6 Bridge Office"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-slate-205 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">User Assignment</label>
                  <input 
                    type="text" 
                    value={assignedTo}
                    onChange={e => setAssignedTo(e.target.value)}
                    placeholder="E.g. Casino Host Slot Pool"
                    className="w-full px-3 py-1.5 text-xs rounded bg-slate-950 border border-slate-800 text-slate-205 outline-none"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-2 bg-emerald-650 hover:bg-emerald-550 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Log Registry Record
              </button>
            </form>
          </motion.div>
        ) : (
          /* Default Resource Listing */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
            id="asset-listing-container"
          >
            {/* Filtering Deck */}
            <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="relative w-full md:w-80">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Filter resource serial, tag, model..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-850 text-white outline-none placeholder-slate-500"
                />
              </div>

              <div className="flex gap-4 w-full md:w-auto shrink-0 justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-550 uppercase">Category:</span>
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-850 text-[10px] py-1 px-1.5 rounded text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Laptop">Laptop</option>
                    <option value="Desktop">Desktop</option>
                    <option value="Printer">Printer</option>
                    <option value="Router">Router/Gateway</option>
                    <option value="Switch">Switch Node</option>
                    <option value="Access Point">Wireless AP</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-550 uppercase">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-850 text-[10px] py-1 px-1.5 rounded text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Spare">Spare</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Asset bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" id="assets-cards-grid">
              {filteredAssets.map(asset => (
                <div 
                  key={asset.id}
                  className="bg-slate-900/30 border border-slate-855/80 p-5 rounded-2xl hover:border-slate-700/80 hover:bg-slate-900/40 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className="p-1 px-1.5 bg-slate-950 rounded border border-slate-850">
                          <Cpu className="w-4 h-4 text-blue-500" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 block">ID: {asset.id}</span>
                          <span className="text-xs font-mono font-bold text-slate-400">{asset.category}</span>
                        </div>
                      </div>
                      {getStatusBadge(asset.status)}
                    </div>

                    <h3 className="font-semibold text-sm text-slate-200 group-hover:text-blue-500 uppercase tracking-wide">
                      {asset.name}
                    </h3>

                    {/* Metadata lines */}
                    <div className="space-y-1 text-xs text-slate-400 font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-550 flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-slate-600" /> Fleet Tag:
                        </span>
                        <span className="text-slate-350 py-0.5 px-1.5 bg-slate-950 rounded border border-slate-850">{asset.tag}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-550 flex items-center gap-1">
                          <Barcode className="w-3.5 h-3.5 text-slate-600" /> Serial No:
                        </span>
                        <span className="text-slate-350">{asset.serialNumber}</span>
                      </div>
                      {asset.ipAddress && (
                        <div className="flex justify-between">
                          <span className="text-slate-550 flex items-center gap-1">
                            <Network className="w-3.5 h-3.5 text-slate-600" /> Host IP:
                          </span>
                          <span className="text-blue-400 font-semibold">{asset.ipAddress}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-550 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-600" /> Deploy Seat:
                        </span>
                        <span className="text-slate-352 truncate max-w-40">{asset.assignedTo || 'Unassigned pool'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & maintenance footer */}
                  <div className="pt-3 border-t border-slate-850 space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono">
                      <div>
                        <span>Last Maint:</span>
                        <div className="text-slate-405 flex items-center gap-0.5">
                          <Calendar className="w-3 h-3" /> {asset.lastMaintenance}
                        </div>
                      </div>
                      <div>
                        <span>Next Maint Scheduled:</span>
                        <div className="text-orange-400 flex items-center gap-0.5 font-semibold">
                          <Wrench className="w-3 h-3" /> {asset.nextMaintenance}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => triggerMaintenanceCycle(asset.id, asset.status)}
                        className={`flex-1 py-1 px-2 text-center font-mono rounded text-[10px] uppercase font-bold border transition-colors outline-none cursor-pointer ${
                          asset.status === 'Maintenance' 
                            ? 'bg-emerald-950/20 border-emerald-800 text-[#06d6a0] hover:bg-emerald-900/35' 
                            : 'bg-orange-950/20 border-orange-900 text-orange-400 hover:bg-orange-900/35'
                        }`}
                      >
                        {asset.status === 'Maintenance' ? 'Complete Audit Maint' : 'Trigger Maint Lockout'}
                      </button>
                      <button 
                        onClick={() => setSelectedAssetId(selectedAssetId === asset.id ? null : asset.id)}
                        className="p-1 text-slate-450 hover:text-white bg-slate-950 rounded-lg border border-slate-850 text-[10px] cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                    </div>

                    {selectedAssetId === asset.id && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="p-2.5 bg-slate-950/45 rounded-xl border border-slate-850 text-[10px] space-y-1 font-mono"
                      >
                        <div className="text-[#06d6a0] font-bold uppercase">Warranty Registry Status</div>
                        <div className="text-slate-400">Coverage Exp: {asset.warrantyExpiry}</div>
                        <div className="text-slate-500">Service Group: Carrier Marine Enterprise Contract</div>
                      </motion.div>
                    )}
                  </div>
                </div>
              ))}

              {filteredAssets.length === 0 && (
                <div className="col-span-3 p-12 text-center bg-slate-900/5 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-sm">
                  No registered assets matching your filtering query profile.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
