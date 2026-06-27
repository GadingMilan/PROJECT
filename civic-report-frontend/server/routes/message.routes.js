// server/routes/message.routes.js
import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { sendMessage, getMessages, getConversations } from "../controllers/message.controller.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", sendMessage);
router.get("/conversations", getConversations);
router.get("/:userId", getMessages);

export default router;
