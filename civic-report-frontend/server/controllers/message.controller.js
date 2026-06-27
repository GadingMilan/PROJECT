// server/controllers/message.controller.js
import db from "../config/db.js";

// Send message
export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ message: "Receiver and content are required" });
    }

    // Insert message
    await db.query(
      "INSERT INTO messages (senderId, receiverId, content) VALUES (?, ?, ?)",
      [senderId, receiverId, content]
    );

    // Get sender name for notification
    const [senderRows] = await db.query("SELECT name FROM users WHERE id = ?", [senderId]);
    const senderName = senderRows[0]?.name || "Admin";

    // Insert notification for receiver
    const notifId = `notif-${Date.now()}`;
    const notifTitle = "Pesan Baru";
    const notifDesc = `${senderName} mengirim pesan pribadi kepada Anda: "${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"`;
    
    await db.query(
      "INSERT INTO notifications (id, title, description, time, type, userId, `read`, senderId) VALUES (?, ?, ?, 'Just now', 'message', ?, 0, ?)",
      [notifId, notifTitle, notifDesc, receiverId, senderId]
    );

    res.status(201).json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get chat history
export const getMessages = async (req, res) => {
  try {
    const userId1 = req.user.id;
    const userId2 = req.params.userId;

    const [rows] = await db.query(
      `SELECT * FROM messages 
       WHERE (senderId = ? AND receiverId = ?) OR (senderId = ? AND receiverId = ?)
       ORDER BY createdAt ASC`,
      [userId1, userId2, userId2, userId1]
    );

    // Mark messages from other user as read
    await db.query(
      "UPDATE messages SET isRead = 1 WHERE senderId = ? AND receiverId = ?",
      [userId2, userId1]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error("Error in getMessages:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get conversations list
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let rows;
    if (userRole === "user") {
      // For a regular citizen user, return all admin and superadmin users,
      // plus any other users they have chatted with
      [rows] = await db.query(
        `SELECT DISTINCT u.id, u.name, u.email, u.avatar, u.role
         FROM users u
         LEFT JOIN messages m ON (m.senderId = u.id OR m.receiverId = u.id)
         WHERE u.role IN ('admin', 'superadmin') 
            OR ((m.senderId = ? OR m.receiverId = ?) AND u.id != ?)`,
        [userId, userId, userId]
      );
    } else {
      // For admins/superadmins, return users they have conversed with
      [rows] = await db.query(
        `SELECT DISTINCT u.id, u.name, u.email, u.avatar, u.role
         FROM users u
         INNER JOIN messages m ON (m.senderId = u.id OR m.receiverId = u.id)
         WHERE (m.senderId = ? OR m.receiverId = ?) AND u.id != ?`,
        [userId, userId, userId]
      );
    }

    res.status(200).json(rows);
  } catch (error) {
    console.error("Error in getConversations:", error);
    res.status(500).json({ message: "Server error" });
  }
};
