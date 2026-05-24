import express from "express";
import {
  createLead,
  deleteLead,
  getLeads,
  updateLead,
} from "../controllers/leadController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/").get(getLeads).post(authorize("admin"), createLead);
router.route("/:id").put(updateLead).delete(authorize("admin"), deleteLead);

export default router;

