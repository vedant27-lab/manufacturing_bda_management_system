import { Activity } from "../models/Activity.js";
import { Lead } from "../models/Lead.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getActivities = asyncHandler(async (req, res) => {
  let filters = {};

  if (req.user.role !== "admin") {
    const leadIds = await Lead.find({ assignedTo: req.user._id }).distinct("_id");
    filters = {
      $or: [{ userId: req.user._id }, { leadId: { $in: leadIds } }],
    };
  }

  const activities = await Activity.find(filters)
    .populate("userId", "name role avatar")
    .populate("leadId", "companyName status assignedTo")
    .sort({ timestamp: -1 })
    .limit(100);

  res.json({ activities });
});

