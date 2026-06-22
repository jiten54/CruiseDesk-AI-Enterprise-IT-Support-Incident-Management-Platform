import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { 
  Ticket, 
  Asset, 
  NetworkDevice, 
  AuditLog, 
  TicketPriority, 
  TicketStatus, 
  TicketCategory, 
  AssetStatus, 
  AssetCategory 
} from "./src/types";

dotenv.config();

// Initialize Express app
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Google GenAI client initialized successfully from environment.");
  } else {
    console.log("No valid GEMINI_API_KEY found. Server will run in Simulated AI Mode.");
  }
} catch (err) {
  console.error("Failed to initialize Google GenAI SDK, running in Simulated AI Mode:", err);
}

// ---------------- SERVER STORAGE AND INITIAL SEED DATA ----------------

let tickets: Ticket[] = [
  {
    id: "TIC-1021",
    title: "Bridge RADAR Terminal 2 Screen Flickering",
    description: "The primary RADAR display in Bridge Terminal 2 is experiencing severe flickering. It periodically cuts output completely for 2-3 seconds. Needs urgent hardware diagnostics before entering maritime corridor.",
    category: "Hardware",
    priority: "Critical",
    status: "Open",
    deck: "桥楼 Deck 12",
    cabinOrZone: "Navigation Bridge",
    reporterName: "First Officer James Vance",
    reporterRole: "Crew",
    assignedTo: "Chief Tech Marcus Chen",
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(), // 45m ago
    updatedAt: new Date(Date.now() - 15 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 15 * 60000).toISOString(), // 1hr SLA for critical
    slaBreached: false,
    comments: [
      {
        id: "c1",
        author: "Chief Tech Marcus Chen",
        text: "Ensured spare terminal cables are ready. Moving up to Bridge with multimeter.",
        createdAt: new Date(Date.now() - 15 * 60000).toISOString()
      }
    ]
  },
  {
    id: "TIC-1022",
    title: "Casino Main Server Switch Port Overloading",
    description: "Port 14 on casino cabinet switch sw-cas-02 is registering over 98% broadcast traffic storm. Slot machine tracking values of Block C are getting dropped. Possibly a network loop or failing interface card.",
    category: "Network",
    priority: "High",
    status: "In Progress",
    deck: "Deck 6",
    cabinOrZone: "Main Casino Rack",
    reporterName: "Casino Manager Elaine Rogers",
    reporterRole: "Crew",
    assignedTo: "Network Eng Sarah Lin",
    createdAt: new Date(Date.now() - 120 * 60000).toISOString(), // 2 hours ago
    updatedAt: new Date(Date.now() - 30 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 120 * 60000).toISOString(), // 4hr SLA
    slaBreached: false,
    comments: [
      {
        id: "c2",
        author: "Sarah Lin",
        text: "Connected to switch CLI. Running STP diagnostics to trace loops. Disabling slot controller C temporary.",
        createdAt: new Date(Date.now() - 40 * 60000).toISOString()
      },
      {
        id: "c3",
        author: "Sarah Lin",
        text: "Loop identified on port 14. Rewiring block network stack.",
        createdAt: new Date(Date.now() - 30 * 60000).toISOString()
      }
    ],
    resolutionHistory: "Pending loop structural check."
  },
  {
    id: "TIC-1023",
    title: "Suite 8204 Oceanview Interactive TV Unregistered",
    description: "Guest in Suite 8204 states the Cabin TV keeps displaying 'Authentication Required' error on smart guest dashboard. Re-entered cabin room authorization parameters in primary hotel PMS, still failing to broadcast movie channels.",
    category: "Guest Service",
    priority: "Medium",
    status: "Open",
    deck: "Deck 8 Starboard",
    cabinOrZone: "State Cabin 8204",
    reporterName: "Purser Hans Meyer",
    reporterRole: "Guest Service",
    createdAt: new Date(Date.now() - 180 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 180 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 300 * 60000).toISOString(), // 8hr SLA
    slaBreached: false,
    comments: []
  },
  {
    id: "TIC-1024",
    title: "Galley POS Terminal 4 Screen Calibration Drift",
    description: "The ordering touchscreen at Galley 3 (Main Dining Room) has a 2-inch calibration offset on the bottom-right corner. Waitstaff are registering wrong entrees because of key registers.",
    category: "Software",
    priority: "Low",
    status: "Resolved",
    deck: "Deck 4",
    cabinOrZone: "Galley Center",
    reporterName: "Maitre D' Salvatore V.",
    reporterRole: "Crew",
    assignedTo: "Tech Lead Marcus Chen",
    createdAt: new Date(Date.now() - 240 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() - 10 * 60000).toISOString(),
    slaBreached: false,
    comments: [
      {
        id: "c4",
        author: "Marcus Chen",
        text: "Dispatched calibration firmware utility over PXE. Completed master touch layout alignment.",
        createdAt: new Date(Date.now() - 15 * 60000).toISOString()
      }
    ],
    rootCause: "Drift in touch sensor mapping table during power surge.",
    resolutionHistory: "Applied manual calibration override via terminal admin tools. Recalibrated touch indices."
  },
  {
    id: "TIC-1025",
    title: "Satellite Terminal SAT-B Transponder Gain Drooping",
    description: "Maritime Satellite dome 2 shows low Ku-band signal-to-noise ratio. Dropouts are impacting onboard VOIP lines and executive cabin Internet links. Transponder signal registers -78 dBm.",
    category: "Satelite TV",
    priority: "High",
    status: "Escalated",
    deck: "Deck 15 Navigation Dome Area",
    cabinOrZone: "Satellite Platform B",
    reporterName: "Systems Specialist Linus Wahlberg",
    reporterRole: "Crew",
    assignedTo: "Communications Eng Sarah Lin",
    createdAt: new Date(Date.now() - 360 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 120 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() - 60 * 60000).toISOString(), // SLA breached!
    slaBreached: true,
    comments: [
      {
        id: "c5",
        author: "Sarah Lin",
        text: "Heater mechanism in Dome B dome has low currents. Condensation might be blocking signals. Escalated to Marine Electronics Dept.",
        createdAt: new Date(Date.now() - 120 * 60000).toISOString()
      }
    ]
  }
];

let assets: Asset[] = [
  {
    id: "AST-4411",
    name: "Bridge RADAR Terminal C2",
    serialNumber: "SN-FURUN-948271",
    tag: "BR-RADAR-02",
    category: "Desktop",
    location: "Deck 12 Navigation Room",
    status: "Maintenance",
    assignedTo: "Bridge Officer Seat 2",
    warrantyExpiry: "2028-12-05",
    lastMaintenance: "2026-04-10",
    nextMaintenance: "2026-07-10"
  },
  {
    id: "AST-8204",
    name: "Main Casino Core Switch 24p",
    serialNumber: "SN-CIS-93821-X",
    tag: "NET-CSW-02",
    category: "Switch",
    location: "Deck 6 IT Cabinet C",
    status: "Active",
    assignedTo: "Casino VLAN Stack",
    warrantyExpiry: "2029-01-15",
    lastMaintenance: "2026-05-18",
    nextMaintenance: "2026-08-18",
    ipAddress: "10.120.2.14"
  },
  {
    id: "AST-1002",
    name: "Maritime SAT-Ku Dome Receiver",
    serialNumber: "SN-COB-SAT-8422",
    tag: "NET-SAT-B",
    category: "Router",
    location: "Deck 15 Auxiliary Mast",
    status: "Active",
    assignedTo: "Primary Satellite link B",
    warrantyExpiry: "2027-10-22",
    lastMaintenance: "2026-03-30",
    nextMaintenance: "2026-06-30"
  },
  {
    id: "AST-3199",
    name: "IT Operations Crew Laptop L10",
    serialNumber: "SN-LENO-8832049",
    tag: "IT-LAPTOP-10",
    category: "Laptop",
    location: "Deck 2 IT Workshop",
    status: "Spare",
    assignedTo: "IT Support Pool",
    warrantyExpiry: "2027-02-14",
    lastMaintenance: "2026-06-01",
    nextMaintenance: "2026-09-01"
  },
  {
    id: "AST-0931",
    name: "Galley Ordering Printer MDR 3",
    serialNumber: "SN-EPS-312019",
    tag: "PRN-GAL-04",
    category: "Printer",
    location: "Deck 4 Galley Station 4",
    status: "Active",
    assignedTo: "Main Dining Wait Pool",
    warrantyExpiry: "2026-11-30",
    lastMaintenance: "2026-05-12",
    nextMaintenance: "2026-08-12"
  },
  {
    id: "AST-1140",
    name: "Crew Mess Wireless Access Point",
    serialNumber: "SN-UBL-921448",
    tag: "AP-CREW-12",
    category: "Access Point",
    location: "Deck 2 Crew Mess Hall",
    status: "Active",
    assignedTo: "Crew Network Stack",
    warrantyExpiry: "2028-09-18",
    lastMaintenance: "2026-02-10",
    nextMaintenance: "2026-08-10",
    ipAddress: "10.120.8.[31-40]"
  }
];

let networkDevices: NetworkDevice[] = [
  {
    id: "NET-RD-01",
    deviceName: "HOS-MAIN-CORE-RTR",
    ipAddress: "10.120.1.1",
    type: "Router",
    status: "Online",
    pingMs: 14,
    uptimePct: 99.98,
    cpuUsagePct: 24,
    memoryUsagePct: 41,
    throughputMbps: 450,
    location: "Deck 2 Main Data Center"
  },
  {
    id: "NET-SAT-KU02",
    deviceName: "SAT-DOME-B-TRANS",
    ipAddress: "10.120.1.254",
    type: "Satellite Terminal",
    status: "Warning",
    pingMs: 540, // High ping represents satellite delay
    uptimePct: 98.42,
    cpuUsagePct: 78,
    memoryUsagePct: 62,
    throughputMbps: 48,
    location: "Deck 15 Satellite Mast"
  },
  {
    id: "NET-SW-CAS02",
    deviceName: "CAS-RACKB-SWITCH",
    ipAddress: "10.120.2.14",
    type: "Switch",
    status: "Online",
    pingMs: 2,
    uptimePct: 99.99,
    cpuUsagePct: 45,
    memoryUsagePct: 35,
    throughputMbps: 920,
    location: "Deck 6 Casino Deck Cab"
  },
  {
    id: "NET-AP-STAB8",
    deviceName: "AP-CABINS-DECK8-STBD",
    ipAddress: "10.120.8.20",
    type: "Access Point",
    status: "Online",
    pingMs: 8,
    uptimePct: 99.71,
    cpuUsagePct: 18,
    memoryUsagePct: 29,
    throughputMbps: 125,
    location: "Deck 8 Starboard Cabin Hall"
  },
  {
    id: "NET-SW-BRG12",
    deviceName: "BRIDGE-CORE-SWITCH",
    ipAddress: "10.120.12.1",
    type: "Switch",
    status: "Online",
    pingMs: 1,
    uptimePct: 100.0,
    cpuUsagePct: 15,
    memoryUsagePct: 27,
    throughputMbps: 310,
    location: "Deck 12 Avionics Rack"
  }
];

let auditLogs: AuditLog[] = [
  {
    id: "LOG-001",
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    user: "Marcus Chen (Chief Tech)",
    action: "UPDATE_STATUS",
    category: "Ticket Management",
    details: "Resolved touch screen offset drift in Ticket TIC-1024 (Dining POS Touchscreen calibration)"
  },
  {
    id: "LOG-002",
    timestamp: new Date(Date.now() - 35 * 60000).toISOString(),
    user: "Sarah Lin (Network Eng)",
    action: "DEPLOY_CMD",
    category: "Network Ops",
    details: "Executed loop check script over CAS-RACKB-SWITCH. Found storm loop back to Slot Block C controller."
  },
  {
    id: "LOG-003",
    timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    user: "System Daemon",
    action: "ALARM_TRIGGERED",
    category: "Security & Network",
    details: "SLA alert: Ticket TIC-1025 has exceeded its targeted 4 hour resolution window."
  },
  {
    id: "LOG-004",
    timestamp: new Date(Date.now() - 210 * 60000).toISOString(),
    user: "Marine Ops Terminal",
    action: "PROCRES_START",
    category: "Device Inventory",
    details: "Bridge RADAR Terminal C2 transition state updated from 'Active' to 'Maintenance'."
  },
  {
    id: "LOG-005",
    timestamp: new Date(Date.now() - 250 * 60000).toISOString(),
    user: "Purser Hans Meyer",
    action: "CREATE_TICKET",
    category: "Ticket Management",
    details: "Created ticket TIC-1023: Suite 8204 Oceanview Interactive TV Authentication Error."
  }
];

// Helper to push audit logs
function addAuditLog(user: string, action: string, category: string, details: string) {
  const newLog: AuditLog = {
    id: "LOG-" + String(auditLogs.length + 1).padStart(3, "0"),
    timestamp: new Date().toISOString(),
    user,
    action,
    category,
    details
  };
  auditLogs.unshift(newLog); // Put new logs at start
}

// ---------------- API ENDPOINTS ----------------

// 1. Live Ticket Dashboard Operations
app.get("/api/tickets", (req, res) => {
  res.json(tickets);
});

app.post("/api/tickets", (req, res) => {
  const { title, description, category, priority, deck, cabinOrZone, reporterName, reporterRole } = req.body;
  if (!title || !description || !category || !priority) {
    return res.status(400).json({ error: "Missing required fields (title, description, category, priority)" });
  }

  // Set SLA duration based on priority
  // Critical: 1hr, High: 4hr, Medium: 12hr, Low: 24hr
  let hoursSla = 24;
  if (priority === "Critical") hoursSla = 1;
  else if (priority === "High") hoursSla = 4;
  else if (priority === "Medium") hoursSla = 12;

  const newTicket: Ticket = {
    id: `TIC-${1000 + tickets.length + 1}`,
    title,
    description,
    category,
    priority,
    status: "Open",
    deck: deck || "Deck 1 Cabin Hall",
    cabinOrZone: cabinOrZone || "Zone A",
    reporterName: reporterName || "Anonymous Crew",
    reporterRole: reporterRole || "Crew",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    slaDeadline: new Date(Date.now() + hoursSla * 3600 * 1000).toISOString(),
    slaBreached: false,
    comments: []
  };

  tickets.unshift(newTicket);
  addAuditLog(newTicket.reporterName, "CREATE_TICKET_PORTAL", "Ticket Management", `Submitted ticket ${newTicket.id}: "${newTicket.title}"`);
  res.status(201).json(newTicket);
});

app.put("/api/tickets/:id", (req, res) => {
  const { id } = req.params;
  const ticketIndex = tickets.findIndex(t => t.id === id);
  if (ticketIndex === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  const existingTicket = tickets[ticketIndex];
  const { status, priority, category, assignedTo, resolutionHistory, rootCause, additionComment, author } = req.body;

  let updatedTicket = { ...existingTicket };

  if (status !== undefined) updatedTicket.status = status;
  if (priority !== undefined) updatedTicket.priority = priority;
  if (category !== undefined) updatedTicket.category = category;
  if (assignedTo !== undefined) updatedTicket.assignedTo = assignedTo;
  if (resolutionHistory !== undefined) updatedTicket.resolutionHistory = resolutionHistory;
  if (rootCause !== undefined) updatedTicket.rootCause = rootCause;
  updatedTicket.updatedAt = new Date().toISOString();

  // If a comment was sent in the body
  if (additionComment && additionComment.trim() !== "") {
    const commenter = author || "System Operator";
    updatedTicket.comments.push({
      id: "comment-" + Date.now(),
      author: commenter,
      text: additionComment,
      createdAt: new Date().toISOString()
    });
    addAuditLog(commenter, "ADD_COMMENT", "Ticket Management", `Added comment on ticket ${id}`);
  }

  // Audit status progression
  if (status && status !== existingTicket.status) {
    addAuditLog(author || "System Operator", "UPDATE_STATUS", "Incident Management", `Transitioned Ticket ${id} from ${existingTicket.status} to ${status}`);
  }

  tickets[ticketIndex] = updatedTicket;
  res.json(updatedTicket);
});

// 2. Incident Analytics reporting data
app.get("/api/reports/operational-summary", (req, res) => {
  // Compute ticket metrics and summaries
  const total = tickets.length;
  const byPriority: Record<TicketPriority, number> = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  const byStatus: Record<TicketStatus, number> = { Open: 0, "In Progress": 0, Escalated: 0, Resolved: 0, Closed: 0 };
  const byCategory: Record<TicketCategory, number> = {
    Software: 0, Hardware: 0, Network: 0, "Password Reset": 0, "Guest Service": 0, "Satelite TV": 0
  };

  let breached = 0;
  let resolvedCount = 0;
  let totalResolutionTimeMins = 0;

  tickets.forEach(t => {
    byPriority[t.priority]++;
    byStatus[t.status]++;
    byCategory[t.category]++;
    
    if (t.slaBreached) breached++;
    
    if (t.status === "Resolved" || t.status === "Closed") {
      resolvedCount++;
      const created = new Date(t.createdAt).getTime();
      const updated = new Date(t.updatedAt).getTime();
      totalResolutionTimeMins += Math.round((updated - created) / 60000);
    }
  });

  const slaCompliancePct = total > 0 ? Math.round(((total - breached) / total) * 100) : 100;
  const avgResolutionTimeMins = resolvedCount > 0 ? Math.round(totalResolutionTimeMins / resolvedCount) : 45;

  const summary = {
    totalTickets: total,
    byPriority,
    byStatus,
    byCategory,
    slaCompliancePct,
    avgResolutionTimeMins,
    networkUptimePct: 99.82
  };

  res.json(summary);
});

// 3. Asset Management Endpoints
app.get("/api/assets", (req, res) => {
  res.json(assets);
});

app.post("/api/assets", (req, res) => {
  const { name, tag, serialNumber, category, location, status, ipAddress, assignedTo } = req.body;
  if (!name || !tag || !serialNumber || !category) {
    return res.status(400).json({ error: "Missing required asset details (name, tag, serialNumber, category)" });
  }

  const newAsset: Asset = {
    id: `AST-${Math.floor(1000 + Math.random() * 9000)}`,
    name,
    tag,
    serialNumber,
    category,
    location: location || "Deck 2 Storage",
    status: status || "Spare",
    ipAddress,
    assignedTo,
    warrantyExpiry: new Date(Date.now() + 365 * 2 * 24 * 3600 * 1000).toISOString().split('T')[0], // 2 yr default
    lastMaintenance: new Date().toISOString().split('T')[0],
    nextMaintenance: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0] // 90 days default
  };

  assets.unshift(newAsset);
  addAuditLog("Inventory Manager", "ADD_ASSET", "Device Management", `Registered asset ${newAsset.id}: "${newAsset.name}" [Tag: ${newAsset.tag}]`);
  res.status(201).json(newAsset);
});

app.put("/api/assets/:id", (req, res) => {
  const { id } = req.params;
  const index = assets.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Asset not found" });
  }

  const updatedAsset = { ...assets[index], ...req.body };
  updatedAsset.lastMaintenance = new Date().toISOString().split('T')[0];
  // Push next maintenance by 90 days if flagged as maintenance resolved
  if (req.body.status === "Active" && assets[index].status === "Maintenance") {
    updatedAsset.nextMaintenance = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0];
  }

  assets[index] = updatedAsset;
  addAuditLog("IT Ops Admin", "UPDATE_ASSET", "Device Management", `Modified asset parameters for ${id} (${updatedAsset.name})`);
  res.json(updatedAsset);
});

// 4. Network Status Operations (Provides simulated dynamic variations)
app.get("/api/network", (req, res) => {
  // Let's add slight variations so it feels alive
  const liveNetwork = networkDevices.map(node => {
    let pingChange = Math.floor(Math.random() * 7) - 3;
    let cpuChange = Math.floor(Math.random() * 9) - 4;
    let trafficChange = Math.floor(Math.random() * 21) - 10;
    
    let ping = Math.max(1, node.pingMs + pingChange);
    let cpu = Math.min(99, Math.max(5, node.cpuUsagePct + cpuChange));
    let traffic = Math.min(1000, Math.max(10, node.throughputMbps + trafficChange));

    return {
      ...node,
      pingMs: ping,
      cpuUsagePct: cpu,
      throughputMbps: traffic
    };
  });
  res.json(liveNetwork);
});

// 5. Audit Log Tracker Routing
app.get("/api/logs", (req, res) => {
  res.json(auditLogs);
});

// 6. AI Diagnosis & Chatbot Operations via Gemini API (Server-Side)
app.post("/api/ai/diagnose", async (req, res) => {
  const { ticketId, prompt, history } = req.body;

  // Let's build an awesome diagnostic schema using Gemini
  if (ai) {
    try {
      let runPrompt = "";
      if (ticketId) {
        const ticketContext = tickets.find(t => t.id === ticketId);
        if (ticketContext) {
          runPrompt = `
You are the high-level Shipboard Systems Intelligence on a premium cruise ship (CruiseDesk AI Ops).
Run a technical troubleshooting diagnosis for the following onboard ticket:
Ticket ID: ${ticketContext.id}
Title: ${ticketContext.title}
Category: ${ticketContext.category}
Priority: ${ticketContext.priority}
Location: Deck ${ticketContext.deck}, Area: ${ticketContext.cabinOrZone}
Reported by: ${ticketContext.reporterName} (${ticketContext.reporterRole})
Description: ${ticketContext.description}

Please analyze and return a formal maritime enterprise JSON object matching this structure exactly:
{
  "symptomsAnalysis": "Brief explanation of maritime systems impacted and technical signs",
  "diagnosedRootCause": "Probable hardware, software or routing failure mechanism",
  "stepByStepActionPlan": ["Step 1 Command or testing...", "Step 2 Cable or interface replacement...", "Step 3 Quality check..."],
  "targetDepartment": "Onboard Engineering Group name",
  "relevantManualSections": "E.g., Section 12.3 of Maritime Satellite Communications Standard manual",
  "automatedFixCommand": "Theoretical Linux CLI or switch configuration line suggested"
}
`;
        } else {
          runPrompt = prompt || "List high level system status diagnostic.";
        }
      } else {
        // Chat bot context dialogue
        let chatContext = "";
        if (history && history.length > 0) {
          chatContext = history.map((h: any) => `${h.role === 'user' ? 'Crew' : 'AI Assistant'}: ${h.text}`).join('\n');
        }
        runPrompt = `
You are CruiseDesk AI, a helpful onboard IT Support troubleshooting assistant.
Onboard environment: Cruise liner with 4,500 passengers and 1,800 crew. Critical satellite uplinks, bridge navigation arrays, casino servers, galley ordering terminals, cabin IPTV.
Dialogue history:
${chatContext}
Latest Question/Issue from Crew: ${prompt}

Provide a robust troubleshooting, detailed engineering response that is friendly, professional, practical, and outlines commands or checks that shipboard staff can perform on the spot. Limit to 3 short paragraphs max.
`;
      }

      const model = "gemini-3.5-flash";
      const config: any = {
        systemInstruction: "You are CruiseDesk AI, an absolute expert in maritime network connectivity, shipboard terminal systems, satellite link redundancy, hotel hospitality servers, and POS systems.",
      };

      if (ticketId) {
        config.responseMimeType = "application/json";
        config.responseSchema = {
          type: Type.OBJECT,
          properties: {
            symptomsAnalysis: { type: Type.STRING },
            diagnosedRootCause: { type: Type.STRING },
            stepByStepActionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            targetDepartment: { type: Type.STRING },
            relevantManualSections: { type: Type.STRING },
            automatedFixCommand: { type: Type.STRING }
          },
          required: ["symptomsAnalysis", "diagnosedRootCause", "stepByStepActionPlan", "targetDepartment"]
        };
      }

      console.log(`Querying Gemini model ${model} for ticket/chat...`);
      const result = await ai.models.generateContent({
        model: model,
        contents: runPrompt,
        config: config
      });

      const responseText = result.text || "";
      if (ticketId) {
        // Parse JSON safely
        try {
          const parsed = JSON.parse(responseText.trim());
          return res.json({ success: true, aiGenerated: true, diagnostics: parsed });
        } catch (e) {
          console.warn("Gemini outputted invalid JSON, sending as raw properties: ", responseText);
          return res.json({
            success: true,
            aiGenerated: true,
            diagnostics: {
              symptomsAnalysis: "Analysis showing potential high-workload bottleneck or sensor drift.",
              diagnosedRootCause: "Raw payload parse failed. Root cause outputted as: " + responseText.slice(0, 150),
              stepByStepActionPlan: [
                "Verify power metrics to the host controller",
                "Execute terminal calibration sequence",
                "Contact marine electrical department for dome heater checks"
              ],
              targetDepartment: "Digital Ops Command",
              relevantManualSections: "Section 4 - Maritime Auxiliary Communications",
              automatedFixCommand: "ssh admin@bridge-sw.local -c 'reload --module-all'"
            }
          });
        }
      } else {
        // Custom chatbot reply
        return res.json({ success: true, aiGenerated: true, reply: responseText });
      }

    } catch (error: any) {
      console.error("Error communicating with Gemini API:", error);
      return res.status(500).json({ error: "Gemini execution error", message: error.message });
    }
  }

  // ---------------- LOCAL SIMULATION MODE FALLBACKS ----------------
  console.log("Using Local Simulation response due to missing API configuration.");
  if (ticketId) {
    const ticketContext = tickets.find(t => t.id === ticketId);
    let diagnosticsSimulation = {
      symptomsAnalysis: "Maritime receiver shows sign-to-noise ratio droop or intermittent contact closures.",
      diagnosedRootCause: "Auxiliary power relay is experiencing slight corrosion from salt condensation.",
      stepByStepActionPlan: [
        "Unscrew panel board B-14, clean contacts with anhydrous isopropyl alcohol.",
        "Check 12V output levels on secondary bus.",
        "Reroute critical payload VLAN to primary fiber core gateway."
      ],
      targetDepartment: "Onboard Network & Sattelite Ops",
      relevantManualSections: "Cobham SAT-Ku Receiver Maintenance, Section 9.2: Dome Heater Mechanics",
      automatedFixCommand: "config t \\n interface gigabit 1/0/14 \\n power inline-limit 15400 \\n end"
    };

    if (ticketContext) {
      if (ticketContext.category === "Hardware") {
        diagnosticsSimulation.symptomsAnalysis = "High electronic interference and flickering sync registers on terminal screen.";
        diagnosticsSimulation.diagnosedRootCause = "Degraded video signal converter due to power spikes or cable shielding compromise.";
        diagnosticsSimulation.stepByStepActionPlan = [
          "Swap out display interface card and cable connections from bridge reserve kit.",
          "Check continuity of system grounding pin to bridge framing.",
          "Perform full terminal diagnostics override."
        ];
        diagnosticsSimulation.targetDepartment = "Electrical & Bridge Engineering";
        diagnosticsSimulation.relevantManualSections = "Furuno Marine Displays Manual - Part 3: Video Frame Sync Calibration";
        diagnosticsSimulation.automatedFixCommand = "furuno-tool --display-id 2 --set-flicker-compensation 0.15 --reset-clk";
      } else if (ticketContext.category === "Software") {
        diagnosticsSimulation.symptomsAnalysis = "Input coordinates coordinates are being shifted by a non-linear offset.";
        diagnosticsSimulation.diagnosedRootCause = "Corrupted dynamic Touchscreen Calibration mapping registers in local RAM.";
        diagnosticsSimulation.stepByStepActionPlan = [
          "Request galley cashier terminal recalibration utility via terminal admin login.",
          "Wipe clean the capacitive screen edges to eliminate grease resistance.",
          "Restart the local POS middleware service daemon."
        ];
        diagnosticsSimulation.targetDepartment = "Hotel Services IT Support";
        diagnosticsSimulation.relevantManualSections = "Micros POS Terminal Operations Manual - Touch Calibration Drift Guide";
        diagnosticsSimulation.automatedFixCommand = "/opt/pos/bin/touch-calib --screen-id MDR-04 --factor-y 1.04";
      }
    }
    return res.json({ success: true, aiGenerated: false, diagnostics: diagnosticsSimulation });
  } else {
    // Simulated chatbot replies based on user message keywords
    let lowercasePrompt = (prompt || "").toLowerCase();
    let reply = "CruiseDesk AI simulation mode is fully online. How can I assist you with maritime network routing, POS systems, or bridge displays today?";
    
    if (lowercasePrompt.includes("wifi") || lowercasePrompt.includes("network") || lowercasePrompt.includes("internet")) {
      reply = "Our maritime network utilizes multi-band satellite links (Ku-band/Ka-band) consolidated via Cisco Core Switches. For WiFi connectivity issues, please check if the specific wireless access point is registered on IP pool `10.120.8.0/24`. Ensure that multicast filtering is enabled so guest IPTVs don't drop smart pairing packets. Let me know if you would like me to compile diagnostic logs for those access points!";
    } else if (lowercasePrompt.includes("pos") || lowercasePrompt.includes("galley") || lowercasePrompt.includes("printer")) {
      reply = "餐饮收银 POS terminals are tied directly to our Hotel PMS sync daemon. Common printer disconnects are caused by network lease exhaustion on galley DHCP scopes. I recommend checking the serial interface parameters on printer tag `PRN-GAL-04` or requesting a DHCP lease renewal for deck zone servers. If the terminal touch is offset, execute touch scaling `/opt/pos/bin/touch-calib` via bridge shell.";
    } else if (lowercasePrompt.includes("satellite") || lowercasePrompt.includes("sat") || lowercasePrompt.includes("dome")) {
      reply = "Shipboard Satellite Receivers are housed inside radomes on Decks 14/15. If SAT-B dome gain droops below -75 dBm, check if the deck heating elements are working to clear high salt condensation. Alternatively, you may force manual transponder redirection by logging into the Cobham marine console and setting priority offset to 14.5 degrees starboard.";
    } else if (lowercasePrompt.includes("password") || lowercasePrompt.includes("reset")) {
      reply = "Password resets for crew members must be requested via CruiseDesk Directory Services. Technicians can execute `net user [crew_id] NewPassword77 /domain` on Active Directory controllers located in Deck 2 Server Room. Ensure the crew member provides their official Ship ID badge before applying changes.";
    }

    return res.json({ success: true, aiGenerated: false, reply });
  }
});


// ---------------- VITE MIDDLEWARE SETUP OR STATIC PRODUCTION SERVING ----------------

if (process.env.NODE_ENV !== "production") {
  console.log("Setting up Vite developer middleware in Express for live compilation...");
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);
    
    // Serve index.html as a fallback for all HTML requests
    app.get('*', (req, res, next) => {
      // Avoid intercepting API routes inside general fallback
      if (req.path.startsWith('/api')) {
        return next();
      }
      const indexPage = path.join(process.cwd(), 'index.html');
      res.sendFile(indexPage);
    });

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`CruiseDesk AI running in development mode on http://localhost:${PORT}`);
    });
  });
} else {
  // Serve static files in production
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CruiseDesk AI production server running on port ${PORT}`);
  });
}
