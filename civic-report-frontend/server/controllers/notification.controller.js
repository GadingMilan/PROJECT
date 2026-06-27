// server/controllers/notification.controller.js

import db from "../config/db.js";

/* =========================================
   GET NOTIFICATIONS
========================================= */
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT n.*, u.name as senderName, u.avatar as senderAvatar 
       FROM notifications n
       LEFT JOIN users u ON n.senderId = u.id
       WHERE n.userId = ? 
       ORDER BY n.id DESC`,
      [userId]
    );

    // Convert tinint/number to boolean for frontend compatibility
    const formatted = rows.map((n) => ({
      ...n,
      read: !!n.read,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   MARK ALL AS READ
========================================= */
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await db.query(
      "UPDATE notifications SET `read` = 1 WHERE userId = ?",
      [userId]
    );

    res.status(200).json({ message: "Semua notifikasi ditandai sebagai telah dibaca" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
