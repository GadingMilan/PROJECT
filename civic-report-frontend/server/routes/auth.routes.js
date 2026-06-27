import express from "express";
import multer from "multer";
import path from "path";
import { verifyToken } from "../middleware/auth.middleware.js";

import {
  login,
  register,
  forgotPassword,
  updateProfile,
  uploadAvatar,
} from "../controllers/auth.controller.js";

const router = express.Router();

// Multer storage for avatars
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "server/uploads/avatars/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "avatar-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/* =========================
   ROUTES
========================= */

// LOGIN
router.post("/login", login);

// REGISTER
router.post("/register", register);

router.post("/forgot-password", forgotPassword);

// UPDATE PROFILE
router.put(
  "/update-profile",
  updateProfile
);

// UPLOAD AVATAR
router.post("/upload-avatar", verifyToken, upload.single("avatar"), uploadAvatar);

export default router;