import mongoose from "mongoose";

export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "NEGOTIATION",
  "QUOTATION_SENT",
  "WON",
  "LOST",
];

const noteSchema = new mongoose.Schema(
  {
    body: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    industry: {
      type: String,
      required: true,
      trim: true,
    },
    productInterested: {
      type: String,
      required: true,
      trim: true,
    },
    expectedDealValue: {
      type: Number,
      required: true,
      min: 0,
    },
    leadSource: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "NEW",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Lead = mongoose.model("Lead", leadSchema);

