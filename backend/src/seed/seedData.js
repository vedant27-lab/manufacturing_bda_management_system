import { Activity } from "../models/Activity.js";
import { Lead } from "../models/Lead.js";
import { User } from "../models/User.js";

const sampleUsers = [
  {
    name: "Aarav Kapoor",
    email: "admin@manufacturingbda.com",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "Riya Sen",
    email: "riya@manufacturingbda.com",
    password: "Bda@1234",
    role: "bda",
  },
  {
    name: "Karan Mehta",
    email: "karan@manufacturingbda.com",
    password: "Bda@1234",
    role: "bda",
  },
  {
    name: "Neha Iyer",
    email: "neha@manufacturingbda.com",
    password: "Bda@1234",
    role: "bda",
  },
];

const sampleLeads = [
  {
    companyName: "Apex Precision Components",
    contactPerson: "Nikhil Sharma",
    email: "nikhil@apexprecision.in",
    phone: "+91 98990 10203",
    industry: "Automotive Components",
    productInterested: "CNC Machining Line",
    expectedDealValue: 145000,
    leadSource: "Trade Expo",
    status: "NEGOTIATION",
    followUpDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    note: "Customer requested a revised production throughput estimate.",
  },
  {
    companyName: "NovaFab Robotics",
    contactPerson: "Ananya Desai",
    email: "ananya@novafab.ai",
    phone: "+91 99882 00145",
    industry: "Industrial Automation",
    productInterested: "Assembly Robot Cells",
    expectedDealValue: 220000,
    leadSource: "Inbound Website",
    status: "QUOTATION_SENT",
    followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    note: "Quotation shared for phase-1 deployment.",
  },
  {
    companyName: "Titan Steel Systems",
    contactPerson: "Rahul Verma",
    email: "rahul@titansteel.com",
    phone: "+91 98765 44551",
    industry: "Heavy Fabrication",
    productInterested: "Automated Welding Fixtures",
    expectedDealValue: 168000,
    leadSource: "Referral",
    status: "CONTACTED",
    followUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    note: "First discovery call completed with plant engineering lead.",
  },
  {
    companyName: "EcoMold Packaging",
    contactPerson: "Meera Nair",
    email: "meera@ecomoldpack.com",
    phone: "+91 99111 73121",
    industry: "Packaging",
    productInterested: "Injection Molding Tooling",
    expectedDealValue: 98000,
    leadSource: "LinkedIn Outreach",
    status: "NEW",
    followUpDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    note: "Prospect asked for introductory product deck.",
  },
  {
    companyName: "Orion Industrial Controls",
    contactPerson: "Sanjay Bhat",
    email: "sanjay@orioncontrols.com",
    phone: "+91 98330 61212",
    industry: "Electrical Panels",
    productInterested: "PLC Retrofit Package",
    expectedDealValue: 127500,
    leadSource: "Channel Partner",
    status: "WON",
    followUpDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    note: "PO confirmed for retrofit and commissioning scope.",
  },
  {
    companyName: "Zenith Auto Pressings",
    contactPerson: "Priya Malhotra",
    email: "priya@zenithpressings.com",
    phone: "+91 98200 88774",
    industry: "Sheet Metal",
    productInterested: "Servo Press Upgrade",
    expectedDealValue: 154000,
    leadSource: "Cold Email",
    status: "LOST",
    followUpDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    note: "Budget reallocated to another capex project.",
  },
  {
    companyName: "ForgeFlow Castings",
    contactPerson: "Vikas Rao",
    email: "vikas@forgeflow.co",
    phone: "+91 99555 44110",
    industry: "Foundry",
    productInterested: "Melt Monitoring Sensors",
    expectedDealValue: 113000,
    leadSource: "Trade Expo",
    status: "CONTACTED",
    followUpDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    note: "Plant visit requested for heat-loss audit.",
  },
  {
    companyName: "PrimeAxis Mobility",
    contactPerson: "Devansh Jain",
    email: "devansh@primeaxismobility.com",
    phone: "+91 98123 88850",
    industry: "EV Assembly",
    productInterested: "Battery Pack Conveyor",
    expectedDealValue: 265000,
    leadSource: "Inbound Website",
    status: "NEGOTIATION",
    followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    note: "Commercial review in progress with procurement team.",
  },
];

export const seedDatabase = async () => {
  let users = await User.find();

  if (users.length === 0) {
    await User.create(sampleUsers);
    users = await User.find();
  }

  const leadsCount = await Lead.countDocuments();
  if (leadsCount > 0) {
    return;
  }

  const admin = users.find((user) => user.role === "admin");
  const bdas = users.filter((user) => user.role === "bda");

  if (!admin || bdas.length === 0) {
    return;
  }

  const createdLeads = [];

  for (let index = 0; index < sampleLeads.length; index += 1) {
    const item = sampleLeads[index];
    const bda = bdas[index % bdas.length];

    const createdLead = await Lead.create({
      companyName: item.companyName,
      contactPerson: item.contactPerson,
      email: item.email,
      phone: item.phone,
      industry: item.industry,
      productInterested: item.productInterested,
      expectedDealValue: item.expectedDealValue,
      leadSource: item.leadSource,
      status: item.status,
      assignedTo: bda._id,
      followUpDate: item.followUpDate,
      notes: [{ body: item.note, createdBy: bda._id }],
      createdBy: admin._id,
      createdAt: new Date(Date.now() - index * 6 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - index * 2 * 24 * 60 * 60 * 1000),
    });

    createdLeads.push({ lead: createdLead, bda });
  }

  const activities = createdLeads.flatMap(({ lead, bda }) => {
    const baseTimestamp = lead.createdAt;
    return [
      {
        userId: admin._id,
        leadId: lead._id,
        action: "Lead created",
        timestamp: baseTimestamp,
      },
      {
        userId: admin._id,
        leadId: lead._id,
        action: `Lead assigned to ${bda.name}`,
        timestamp: new Date(baseTimestamp.getTime() + 60 * 60 * 1000),
      },
      {
        userId: bda._id,
        leadId: lead._id,
        action: `Status updated to ${lead.status}`,
        timestamp: new Date(baseTimestamp.getTime() + 2 * 60 * 60 * 1000),
      },
    ];
  });

  if (activities.length > 0) {
    await Activity.insertMany(activities);
  }
};

