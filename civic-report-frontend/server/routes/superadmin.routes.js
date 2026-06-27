// server/routes/superadmin.routes.js
import express from "express";
import { verifyToken, allowRoles } from "../middleware/auth.middleware.js";
import {
  getStats,
  getAdmins,
  createAdmin,
  deleteAdmin,
  getUsers,
  banUser,
  deleteUser,
  updateProfile,
  changePassword,
} from "../controllers/superadmin.controller.js";

const router = express.Router();

// Apply auth middleware to all superadmin routes
router.use(verifyToken);
router.use(allowRoles("superadmin"));

router.get("/stats", getStats);
router.get("/admins", getAdmins);
router.post("/admins", createAdmin);
router.delete("/admins/:id", deleteAdmin);
router.get("/users", getUsers);
router.put("/users/:id/ban", banUser);
router.delete("/users/:id", deleteUser);
router.put("/profile", updateProfile);
router.put("/change-password", changePassword);

export default router;
