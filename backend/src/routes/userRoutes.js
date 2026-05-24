import express from "express";
import {
  getUsers,
  updateProfile,
  updateUser,
} from "../controllers/userController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", authorize("admin"), getUsers);
router.put("/profile", updateProfile);
router.put("/:id", authorize("admin"), updateUser);

export default router;

