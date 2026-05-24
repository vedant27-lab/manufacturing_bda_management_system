import { Activity } from "../models/Activity.js";

export const logActivity = async ({ userId, leadId, action, timestamp }) => {
  if (!userId || !leadId || !action) {
    return;
  }

  await Activity.create({
    userId,
    leadId,
    action,
    timestamp: timestamp || new Date(),
  });
};

