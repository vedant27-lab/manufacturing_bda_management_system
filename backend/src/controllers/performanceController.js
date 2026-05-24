import { Lead } from "../models/Lead.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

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

const buildPerformanceEntry = (user, leads, monthKeys) => {
  const monthlyMap = new Map(
    monthKeys.map((month) => [
      month.key,
      { month: month.label, assigned: 0, won: 0, revenue: 0 },
    ])
  );

  let assignedLeads = 0;
  let convertedLeads = 0;
  let revenueGenerated = 0;

  for (const lead of leads) {
    const assignedTo = String(lead.assignedTo?._id || lead.assignedTo || "");
    if (assignedTo !== String(user._id)) {
      continue;
    }

    assignedLeads += 1;
    const createdKey = formatMonthKey(lead.createdAt);
    const createdMonth = monthlyMap.get(createdKey);
    if (createdMonth) {
      createdMonth.assigned += 1;
    }

    if (lead.status === "WON") {
      convertedLeads += 1;
      revenueGenerated += lead.expectedDealValue;

      const wonKey = formatMonthKey(lead.updatedAt);
      const wonMonth = monthlyMap.get(wonKey);
      if (wonMonth) {
        wonMonth.won += 1;
        wonMonth.revenue += lead.expectedDealValue;
      }
    }
  }

  return {
    userId: user._id,
    name: user.name,
    avatar: user.avatar,
    assignedLeads,
    convertedLeads,
    conversionRate: assignedLeads
      ? Number(((convertedLeads / assignedLeads) * 100).toFixed(1))
      : 0,
    revenueGenerated,
    monthlyPerformance: Array.from(monthlyMap.values()),
  };
};

export const getPerformance = asyncHandler(async (req, res) => {
  const monthKeys = getLastMonths(6);
  const leads = await Lead.find(
    req.user.role === "admin" ? {} : { assignedTo: req.user._id }
  ).populate("assignedTo", "name avatar");

  const users =
    req.user.role === "admin"
      ? await User.find({ role: "bda" }).select("name avatar role")
      : [req.user];

  const performance = users.map((user) =>
    buildPerformanceEntry(user, leads, monthKeys)
  );

  const overview = {
    totalRevenue: performance.reduce(
      (sum, entry) => sum + entry.revenueGenerated,
      0
    ),
    totalAssignedLeads: performance.reduce(
      (sum, entry) => sum + entry.assignedLeads,
      0
    ),
    totalConvertedLeads: performance.reduce(
      (sum, entry) => sum + entry.convertedLeads,
      0
    ),
  };

  res.json({ performance, overview });
});

