// server/controllers/report.controller.js

import db from "../config/db.js";

/* =========================================
   CREATE REPORT
========================================= */
export const createReport = async (req, res) => {
  try {
    const { title, category, description, location, latitude, longitude, image } = req.body;
    const userId = req.user.id;

    // Cari info user pembuat laporan
    const [userRows] = await db.query("SELECT * FROM users WHERE id = ?", [userId]);
    if (userRows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    const user = userRows[0];

    const reportId = `CR-${Date.now()}`;
    const lat = parseFloat(latitude) || -6.200000;
    const lng = parseFloat(longitude) || 106.816666;
    const img = image || "";
    const status = "Pending";
    const createdAt = new Date().toISOString();

    await db.query(
      "INSERT INTO reports (id, title, category, description, location, latitude, longitude, image, status, citizenId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [reportId, title, category, description, location, lat, lng, img, status, userId, createdAt]
    );

    const newReport = {
      id: reportId,
      title,
      category,
      description,
      location,
      latitude: lat,
      longitude: lng,
      image: img,
      status,
      citizenId: userId,
      citizenName: user.name,
      citizenAvatar: user.avatar || "",
      createdAt,
    };

    res.status(201).json({
      message: "Laporan berhasil dibuat",
      report: newReport,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   GET REPORTS
========================================= */
export const getReports = async (req, res) => {
  try {
    const { status, citizenId, search } = req.query;

    let query = `
      SELECT r.*, u.name AS citizenName, u.avatar AS citizenAvatar 
      FROM reports r
      LEFT JOIN users u ON r.citizenId = u.id
    `;
    const params = [];
    const conditions = [];

    if (status) {
      conditions.push("LOWER(r.status) = LOWER(?)");
      params.push(status);
    }

    if (citizenId) {
      conditions.push("r.citizenId = ?");
      params.push(parseInt(citizenId));
    }

    if (search) {
      conditions.push("(LOWER(r.title) LIKE LOWER(?) OR LOWER(r.description) LIKE LOWER(?) OR LOWER(r.location) LIKE LOWER(?))");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY r.createdAt DESC";

    const [rows] = await db.query(query, params);

    // Format fields
    const formattedRows = rows.map((r) => ({
      ...r,
      latitude: parseFloat(r.latitude),
      longitude: parseFloat(r.longitude),
    }));

    res.status(200).json(formattedRows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   UPDATE REPORT STATUS (ADMIN)
========================================= */
export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Approved, Rejected, Resolved

    const [reportRows] = await db.query("SELECT * FROM reports WHERE id = ?", [id]);
    if (reportRows.length === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }
    const report = reportRows[0];

    await db.query("UPDATE reports SET status = ? WHERE id = ?", [status, id]);

    // Fetch updated report
    const [updatedReportRows] = await db.query(
      `SELECT r.*, u.name AS citizenName, u.avatar AS citizenAvatar 
       FROM reports r 
       LEFT JOIN users u ON r.citizenId = u.id 
       WHERE r.id = ?`,
      [id]
    );
    const updatedReport = updatedReportRows[0];

    // Buat notifikasi untuk user pembuat laporan
    let type = "review";
    let title = "Report Under Review";
    let desc = `Laporan Anda '${report.title}' sedang ditinjau.`;

    if (status === "Approved") {
      type = "success";
      title = "Report Approved";
      desc = `Laporan Anda '${report.title}' telah disetujui oleh admin dan masuk ke sistem monitoring.`;
    } else if (status === "Rejected") {
      type = "alert";
      title = "Report Rejected";
      desc = `Laporan Anda '${report.title}' ditolak oleh admin.`;
    } else if (status === "Resolved") {
      type = "success";
      title = "Report Resolved";
      desc = `Laporan Anda '${report.title}' telah selesai diperbaiki oleh petugas. Terima kasih atas kontribusi Anda!`;
    }

    const notifId = `notif-${Date.now()}`;
    await db.query(
      "INSERT INTO notifications (id, title, description, time, type, userId, `read`) VALUES (?, ?, ?, 'Just now', ?, ?, 0)",
      [notifId, title, desc, type, report.citizenId]
    );

    res.status(200).json({
      message: `Status laporan berhasil diperbarui menjadi ${status}`,
      report: {
        ...updatedReport,
        latitude: parseFloat(updatedReport.latitude),
        longitude: parseFloat(updatedReport.longitude),
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   GET STATS
========================================= */
export const getStats = async (req, res) => {
  try {
    const { citizenId } = req.query;

    let activeCount = 0;
    let resolvedCount = 0;
    let pendingCount = 0;
    let totalCount = 0;

    if (citizenId) {
      const parsedId = parseInt(citizenId);

      const [activeRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE citizenId = ? AND status IN ('Approved', 'In Progress', 'Reviewing')",
        [parsedId]
      );
      activeCount = activeRows[0].count;

      const [resolvedRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE citizenId = ? AND status = 'Resolved'",
        [parsedId]
      );
      resolvedCount = resolvedRows[0].count;

      const [pendingRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE citizenId = ? AND status = 'Pending'",
        [parsedId]
      );
      pendingCount = pendingRows[0].count;

      const [totalRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE citizenId = ? AND status != 'Rejected'",
        [parsedId]
      );
      totalCount = totalRows[0].count;
    } else {
      const [activeRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE status IN ('Approved', 'In Progress', 'Reviewing')"
      );
      activeCount = activeRows[0].count;

      const [resolvedRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE status = 'Resolved'"
      );
      resolvedCount = resolvedRows[0].count;

      const [pendingRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE status = 'Pending'"
      );
      pendingCount = pendingRows[0].count;

      const [totalRows] = await db.query(
        "SELECT COUNT(*) AS count FROM reports WHERE status != 'Rejected'"
      );
      totalCount = totalRows[0].count;
    }

    // Critical (Public Safety / Disaster / Urgent status AND not resolved)
    const [criticalRows] = await db.query(
      "SELECT COUNT(*) AS count FROM reports WHERE (category IN ('Public Safety', 'Disaster') OR status = 'Urgent') AND status != 'Resolved'"
    );
    const critical = criticalRows[0].count;

    // Registered Citizens (role = 'user')
    const [citizenRows] = await db.query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'user'"
    );
    const registeredCitizens = citizenRows[0].count;

    res.status(200).json({
      active: activeCount,
      resolved: resolvedCount,
      pending: pendingCount,
      total: totalCount,
      critical,
      registeredCitizens,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   GET REPORT BY ID
   ========================================= */
export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT r.*, u.name AS citizenName, u.avatar AS citizenAvatar, u.email AS citizenEmail, u.phone AS citizenPhone, u.address AS citizenAddress, u.nik AS citizenNik
       FROM reports r
       LEFT JOIN users u ON r.citizenId = u.id
       WHERE r.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }

    const report = {
      ...rows[0],
      latitude: parseFloat(rows[0].latitude),
      longitude: parseFloat(rows[0].longitude),
    };

    res.status(200).json(report);
  } catch (error) {
    console.error("Error in getReportById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   TOGGLE LIKE
   ========================================= */
export const toggleLike = async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;

    // Check if like exists
    const [existing] = await db.query(
      "SELECT id FROM likes WHERE userId = ? AND reportId = ?",
      [userId, reportId]
    );

    let liked = false;
    if (existing.length > 0) {
      // Unlike
      await db.query(
        "DELETE FROM likes WHERE userId = ? AND reportId = ?",
        [userId, reportId]
      );
    } else {
      // Like
      await db.query(
        "INSERT INTO likes (userId, reportId) VALUES (?, ?)",
        [userId, reportId]
      );
      liked = true;
    }

    // Get updated like count
    const [countRows] = await db.query(
      "SELECT COUNT(*) AS count FROM likes WHERE reportId = ?",
      [reportId]
    );
    const likeCount = countRows[0].count;

    res.status(200).json({ liked, likeCount });
  } catch (error) {
    console.error("Error in toggleLike:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   GET LIKES
   ========================================= */
export const getLikes = async (req, res) => {
  try {
    const reportId = req.params.id;
    const { userId } = req.query;

    const [countRows] = await db.query(
      "SELECT COUNT(*) AS count FROM likes WHERE reportId = ?",
      [reportId]
    );
    const likeCount = countRows[0].count;

    let liked = false;
    if (userId) {
      const [likedRows] = await db.query(
        "SELECT id FROM likes WHERE userId = ? AND reportId = ?",
        [parseInt(userId), reportId]
      );
      liked = likedRows.length > 0;
    }

    res.status(200).json({ liked, likeCount });
  } catch (error) {
    console.error("Error in getLikes:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   ADD COMMENT
   ========================================= */
export const addComment = async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    await db.query(
      "INSERT INTO comments (userId, reportId, content) VALUES (?, ?, ?)",
      [userId, reportId, content]
    );

    res.status(201).json({ message: "Comment added successfully" });
  } catch (error) {
    console.error("Error in addComment:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================================
   GET COMMENTS
   ========================================= */
export const getComments = async (req, res) => {
  try {
    const reportId = req.params.id;
    const [rows] = await db.query(
      `SELECT c.*, u.name AS userName, u.avatar AS userAvatar, u.role AS userRole
       FROM comments c
       LEFT JOIN users u ON c.userId = u.id
       WHERE c.reportId = ?
       ORDER BY c.createdAt ASC`,
      [reportId]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error("Error in getComments:", error);
    res.status(500).json({ message: "Server error" });
  }
};
