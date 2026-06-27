// server/routes/notification.routes.js

import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { getNotifications, markAllAsRead } from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", verifyToken, getNotifications);
router.put("/read-all", verifyToken, markAllAsRead);

export default router;
