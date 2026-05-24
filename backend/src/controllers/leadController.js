import mongoose from "mongoose";
import { Lead, LEAD_STATUSES } from "../models/Lead.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activity.js";

const leadPopulate = [
  { path: "assignedTo", select: "name email role avatar" },
  { path: "createdBy", select: "name email role avatar" },
  { path: "notes.createdBy", select: "name email role avatar" },
];

const applyLeadFilters = (query, user) => {
  const filters = {};

  if (user.role !== "admin") {
    filters.assignedTo = user._id;
  } else if (query.assignedTo) {
    filters.assignedTo = query.assignedTo;
  }

  if (query.status && LEAD_STATUSES.includes(query.status)) {
    filters.status = query.status;
  }

  if (query.search) {
    const regex = new RegExp(query.search, "i");
    filters.$or = [
      { companyName: regex },
      { contactPerson: regex },
      { email: regex },
      { industry: regex },
      { productInterested: regex },
    ];
  }

  return filters;
};

const getSortConfig = (sort) => {
  switch (sort) {
    case "value_asc":
      return { expectedDealValue: 1 };
    case "value_desc":
      return { expectedDealValue: -1 };
    case "oldest":
      return { createdAt: 1 };
    case "followup_asc":
      return { followUpDate: 1, createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
};

const ensureLeadAccess = (lead, user) => {
  if (user.role === "admin") {
    return true;
  }

  return lead.assignedTo && String(lead.assignedTo._id || lead.assignedTo) === String(user._id);
};

export const getLeads = asyncHandler(async (req, res) => {
  const filters = applyLeadFilters(req.query, req.user);
  const sort = getSortConfig(req.query.sort);

  const leads = await Lead.find(filters).populate(leadPopulate).sort(sort);
  res.json({ leads, statuses: LEAD_STATUSES });
});

export const createLead = asyncHandler(async (req, res) => {
  const payload = req.body;

  const lead = await Lead.create({
    companyName: payload.companyName,
    contactPerson: payload.contactPerson,
    email: payload.email,
    phone: payload.phone,
    industry: payload.industry,
    productInterested: payload.productInterested,
    expectedDealValue: Number(payload.expectedDealValue || 0),
    leadSource: payload.leadSource,
    status: payload.status || "NEW",
    assignedTo: payload.assignedTo || null,
    followUpDate: payload.followUpDate || null,
    notes: payload.newNote
      ? [{ body: payload.newNote, createdBy: req.user._id }]
      : [],
    createdBy: req.user._id,
  });

  await logActivity({
    userId: req.user._id,
    leadId: lead._id,
    action: "Lead created",
  });

  if (lead.assignedTo) {
    const assignedUser = await User.findById(lead.assignedTo).select("name");
    await logActivity({
      userId: req.user._id,
      leadId: lead._id,
      action: `Lead assigned to ${assignedUser?.name || "BDA"}`,
    });
  }

  const createdLead = await Lead.findById(lead._id)
    .populate(leadPopulate)
    .orFail(() => new Error("Lead not found after creation"));

  res.status(201).json({ lead: createdLead });
});

export const updateLead = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid lead id");
  }

  const lead = await Lead.findById(req.params.id).populate(leadPopulate);

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  if (!ensureLeadAccess(lead, req.user)) {
    res.status(403);
    throw new Error("You do not have access to this lead");
  }

  const previousStatus = lead.status;
  const previousAssignedTo = lead.assignedTo?._id
    ? String(lead.assignedTo._id)
    : lead.assignedTo
    ? String(lead.assignedTo)
    : null;

  const allowedFields =
    req.user.role === "admin"
      ? [
          "companyName",
          "contactPerson",
          "email",
          "phone",
          "industry",
          "productInterested",
          "expectedDealValue",
          "leadSource",
          "status",
          "assignedTo",
          "followUpDate",
        ]
      : ["status", "followUpDate"];

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      lead[field] = req.body[field] || (field === "assignedTo" ? null : req.body[field]);
    }
  }

  if (req.body.newNote?.trim()) {
    lead.notes.push({
      body: req.body.newNote.trim(),
      createdBy: req.user._id,
    });
  }

  await lead.save();

  if (req.body.status && req.body.status !== previousStatus) {
    await logActivity({
      userId: req.user._id,
      leadId: lead._id,
      action: `Status updated from ${previousStatus} to ${lead.status}`,
    });

    if (lead.status === "QUOTATION_SENT") {
      await logActivity({
        userId: req.user._id,
        leadId: lead._id,
        action: "Quotation sent",
      });
    }

    if (lead.status === "WON" || lead.status === "LOST") {
      await logActivity({
        userId: req.user._id,
        leadId: lead._id,
        action: `Deal closed as ${lead.status}`,
      });
    }
  }

  const updatedAssignedTo = lead.assignedTo?._id
    ? String(lead.assignedTo._id)
    : lead.assignedTo
    ? String(lead.assignedTo)
    : null;

  if (
    req.user.role === "admin" &&
    Object.prototype.hasOwnProperty.call(req.body, "assignedTo") &&
    previousAssignedTo !== updatedAssignedTo &&
    updatedAssignedTo
  ) {
    const assignedUser = await User.findById(updatedAssignedTo).select("name");
    await logActivity({
      userId: req.user._id,
      leadId: lead._id,
      action: `Lead assigned to ${assignedUser?.name || "BDA"}`,
    });
  }

  if (req.body.newNote?.trim()) {
    await logActivity({
      userId: req.user._id,
      leadId: lead._id,
      action: "Note added",
    });
  }

  const updatedLead = await Lead.findById(lead._id).populate(leadPopulate);

  res.json({ lead: updatedLead });
});

export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  await lead.deleteOne();

  res.json({ message: "Lead deleted" });
});

