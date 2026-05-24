import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { seedDatabase } from "./seedData.js";

dotenv.config();

try {
  await connectDB();
  await seedDatabase();
  console.log("Seed completed.");
  process.exit(0);
} catch (error) {
  console.error("Seed failed:", error);
  process.exit(1);
}

