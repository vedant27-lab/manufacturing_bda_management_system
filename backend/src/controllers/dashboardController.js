import { Activity } from "../models/Activity.js";
import { Lead, LEAD_STATUSES } from "../models/Lead.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ACTIVE_STATUSES = ["NEW", "CONTACTED", "NEGOTIATION", "QUOTATION_SENT"];

const formatMonthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const monthLabel = (date) =>
  date.toLocaleString("en-US", { month: "short", year: "2-digit" });

const getLastMonths = (count = 6) => {
  const months = [];
  const now = new Date();

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    months.push({
      key: formatMonthKey(date),
      label: monthLabel(date),
    });
  }

  return months;
};

const computeTeamPerformance = (leads, users) => {
  const base = new Map(
    users.map((user) => [
      String(user._id),
      {
        userId: user._id,
        name: user.name,
        role: user.role,
        assignedLeads: 0,
        convertedLeads: 0,
        revenueGenerated: 0,
        conversionRate: 0,
      },
    ])
  );

  for (const lead of leads) {
    if (!lead.assignedTo) {
      continue;
    }

    const key = String(lead.assignedTo._id || lead.assignedTo);
    const entry = base.get(key);

    if (!entry) {
      continue;
    }

    entry.assignedLeads += 1;

    if (lead.status === "WON") {
      entry.convertedLeads += 1;
      entry.revenueGenerated += lead.expectedDealValue;
    }
  }

  return Array.from(base.values())
    .map((entry) => ({
      ...entry,
      conversionRate: entry.assignedLeads
        ? Number(((entry.convertedLeads / entry.assignedLeads) * 100).toFixed(1))
        : 0,
    }))
    .sort((a, b) => b.revenueGenerated - a.revenueGenerated);
};

export const getDashboard = asyncHandler(async (req, res) => {
  const leadFilters = req.user.role === "admin" ? {} : { assignedTo: req.user._id };
  const leads = await Lead.find(leadFilters).populate("assignedTo", "name role");
  const bdas = await User.find({ role: "bda" }).select("name role");

  const totalLeads = leads.length;
  const activeLeads = leads.filter((lead) => ACTIVE_STATUSES.includes(lead.status)).length;
  const wonDeals = leads.filter((lead) => lead.status === "WON");
  const lostDeals = leads.filter((lead) => lead.status === "LOST").length;
  const revenueForecast = leads
    .filter((lead) => ACTIVE_STATUSES.includes(lead.status))
    .reduce((sum, lead) => sum + lead.expectedDealValue, 0);
  const conversionRate = totalLeads
    ? Number(((wonDeals.length / totalLeads) * 100).toFixed(1))
    : 0;

  const leadsByStatus = LEAD_STATUSES.map((status) => ({
    name: status.replaceAll("_", " "),
    value: leads.filter((lead) => lead.status === status).length,
  }));

  const monthlyBuckets = getLastMonths(6).map((month) => ({
    month: month.label,
    created: 0,
    won: 0,
    lost: 0,
    revenue: 0,
  }));

  const monthIndex = new Map(
    getLastMonths(6).map((month, index) => [month.key, index])
  );

  for (const lead of leads) {
    const createdKey = formatMonthKey(lead.createdAt);
    const createdMonth = monthIndex.get(createdKey);
    if (createdMonth !== undefined) {
      monthlyBuckets[createdMonth].created += 1;
    }

    const updatedKey = formatMonthKey(lead.updatedAt);
    const updatedMonth = monthIndex.get(updatedKey);
    if (updatedMonth !== undefined && lead.status === "WON") {
      monthlyBuckets[updatedMonth].won += 1;
      monthlyBuckets[updatedMonth].revenue += lead.expectedDealValue;
    }
    if (updatedMonth !== undefined && lead.status === "LOST") {
      monthlyBuckets[updatedMonth].lost += 1;
    }
  }

  let activityFilter = {};
  if (req.user.role !== "admin") {
    const leadIds = leads.map((lead) => lead._id);
    activityFilter = { leadId: { $in: leadIds } };
  }

  const recentActivities = await Activity.find(activityFilter)
    .populate("userId", "name role")
    .populate("leadId", "companyName status")
    .sort({ timestamp: -1 })
    .limit(8);

  const teamPerformance = computeTeamPerformance(
    leads,
    req.user.role === "admin" ? bdas : [req.user]
  );

  res.json({
    metrics: {
      totalLeads,
      activeLeads,
      wonDeals: wonDeals.length,
      lostDeals,
      revenueForecast,
      conversionRate,
    },
    charts: {
      leadsByStatus,
      monthlyDealProgress: monthlyBuckets.map(({ month, created, won, lost }) => ({
        month,
        created,
        won,
        lost,
      })),
      revenueTrend: monthlyBuckets.map(({ month, revenue }) => ({
        month,
        revenue,
      })),
      bdaPerformance: teamPerformance.map((entry) => ({
        name: entry.name,
        revenue: entry.revenueGenerated,
        conversions: entry.convertedLeads,
        assignedLeads: entry.assignedLeads,
      })),
    },
    teamPerformance,
    recentActivities,
  });
});

