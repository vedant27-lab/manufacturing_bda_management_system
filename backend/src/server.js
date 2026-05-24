import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { seedDatabase } from "./seed/seedData.js";

dotenv.config();

const port = process.env.PORT || 5000;

try {
  await connectDB();
  await seedDatabase();

  app.listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });
} catch (error) {
  console.error("Server startup failed:", error);
  process.exit(1);
}
