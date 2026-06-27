// server/routes/report.routes.js

import express from "express";
import multer from "multer";
import path from "path";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  createReport,
  getReports,
  updateReportStatus,
  getStats,
  getReportById,
  toggleLike,
  getLikes,
  addComment,
  getComments,
} from "../controllers/report.controller.js";

const router = express.Router();

// Multer storage configuration for report images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "server/uploads/reports/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "report-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.get("/stats", getStats);
router.get("/", getReports);
router.post("/", verifyToken, createReport);
router.put("/:id/status", verifyToken, updateReportStatus);
router.get("/:id", getReportById);
router.post("/:id/like", verifyToken, toggleLike);
router.get("/:id/likes", getLikes);
router.post("/:id/comments", verifyToken, addComment);
router.get("/:id/comments", getComments);

// Endpoint khusus upload gambar laporan
router.post("/upload-image", verifyToken, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    // Store relative path so clients can prepend their own base URL
    const imagePath = `/uploads/reports/${req.file.filename}`;
    // Also build a full URL from the current request for convenience
    const protocol = req.protocol;
    const host = req.get("host");
    const imageUrl = `${protocol}://${host}${imagePath}`;
    res.status(200).json({
      success: true,
      imageUrl,
      imagePath,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed" });
  }
});

export default router;
