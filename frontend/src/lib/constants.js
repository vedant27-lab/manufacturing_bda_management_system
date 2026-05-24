export const STATUS_OPTIONS = [
  "NEW",
  "CONTACTED",
  "NEGOTIATION",
  "QUOTATION_SENT",
  "WON",
  "LOST",
];

export const STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  NEGOTIATION: "Negotiation",
  QUOTATION_SENT: "Quotation Sent",
  WON: "Won",
  LOST: "Lost",
};

export const ROLE_LABELS = {
  admin: "Admin",
  bda: "BDA",
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "value_desc", label: "Highest Value" },
  { value: "value_asc", label: "Lowest Value" },
  { value: "followup_asc", label: "Upcoming Follow-Ups" },
];

export const KPI_META = [
  {
    key: "totalLeads",
    label: "Total Leads",
    accent: "from-sky-500/20 to-cyan-500/10",
  },
  {
    key: "activeLeads",
    label: "Active Leads",
    accent: "from-amber-500/20 to-yellow-500/10",
  },
  {
    key: "wonDeals",
    label: "Won Deals",
    accent: "from-emerald-500/20 to-teal-500/10",
  },
  {
    key: "lostDeals",
    label: "Lost Deals",
    accent: "from-rose-500/20 to-orange-500/10",
  },
];

