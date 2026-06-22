export interface Comments {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketStatus = 'Open' | 'In Progress' | 'Escalated' | 'Resolved' | 'Closed';
export type TicketCategory = 'Software' | 'Hardware' | 'Network' | 'Password Reset' | 'Guest Service' | 'Satelite TV';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  deck: string;
  cabinOrZone: string;
  reporterName: string;
  reporterRole: string; // e.g. Crew, Captain, Guest Service
  assignedTo?: string; // Technician Name
  createdAt: string;
  updatedAt: string;
  slaDeadline: string; // datetime string
  slaBreached: boolean;
  rootCause?: string;
  resolutionHistory?: string;
  comments: Comments[];
}

export type AssetCategory = 'Laptop' | 'Desktop' | 'Printer' | 'Router' | 'Switch' | 'Access Point';
export type AssetStatus = 'Active' | 'Maintenance' | 'Spare' | 'Decommissioned';

export interface Asset {
  id: string;
  name: string;
  serialNumber: string;
  tag: string; // e.g. CAD-1024
  category: AssetCategory;
  location: string; // e.g., Deck 4 Bridge, Deck 2 Server Room
  status: AssetStatus;
  assignedTo?: string;
  warrantyExpiry: string;
  lastMaintenance: string;
  nextMaintenance: string;
  ipAddress?: string;
}

export interface NetworkDevice {
  id: string;
  deviceName: string;
  ipAddress: string;
  type: 'Router' | 'Switch' | 'Access Point' | 'Satellite Terminal';
  status: 'Online' | 'Warning' | 'Offline';
  pingMs: number;
  uptimePct: number;
  cpuUsagePct: number;
  memoryUsagePct: number;
  throughputMbps: number;
  location: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  category: string;
  details: string;
}

export interface OperationalSummary {
  totalTickets: number;
  byPriority: Record<TicketPriority, number>;
  byStatus: Record<TicketStatus, number>;
  byCategory: Record<TicketCategory, number>;
  slaCompliancePct: number;
  avgResolutionTimeMins: number;
  networkUptimePct: number;
}
