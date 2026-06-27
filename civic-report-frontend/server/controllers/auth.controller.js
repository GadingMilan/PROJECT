// server/controllers/auth.controller.js

import jwt from "jsonwebtoken";
import db from "../config/db.js";

/* =========================================
   LOGIN
========================================= */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // cek user
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ? AND password = ?",
      [email, password]
    );

    // kalau user tidak ada
    if (rows.length === 0) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    const user = rows[0];

    // cek jika user di-ban
    if (user.status === "Banned") {
      return res.status(403).json({
        message: "Akun Anda telah dinonaktifkan (banned). Silakan hubungi superadmin.",
      });
    }

    // generate token
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      "SECRET_KEY",
      {
        expiresIn: "1d",
      }
    );

    // response
    res.status(200).json({
      message: "Login berhasil",
      token,
      user,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

/* =========================================
   REGISTER
========================================= */
export const register = async (req, res) => {
  try {
    const { name, email, nik, password } = req.body;

    // cek email sudah ada
    const [existingRows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existingRows.length > 0) {
      return res.status(400).json({
        message: "Email sudah digunakan",
      });
    }

    // insert user baru
    const [result] = await db.query(
      "INSERT INTO users (name, email, nik, password, role) VALUES (?, ?, ?, ?, 'user')",
      [name, email, nik || null, password]
    );

    const newUser = {
      id: result.insertId,
      name,
      email,
      nik: nik || null,
      role: "user",
    };

    // response
    res.status(201).json({
      message: "Register berhasil",
      user: newUser,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

/* =========================================
   FORGOT PASSWORD
========================================= */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // cek email
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    // kalau email tidak ada
    if (rows.length === 0) {
      return res.status(404).json({
        message: "Email tidak ditemukan",
      });
    }

    // sementara fake reset
    res.status(200).json({
      message: "Reset password link sent successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

/* =========================================
   UPDATE PROFILE
========================================= */
export const updateProfile = async (req, res) => {
  try {
    const { email, name, phone, address } = req.body;

    // update data
    const [result] = await db.query(
      "UPDATE users SET name = ?, phone = ?, address = ? WHERE email = ?",
      [name, phone || null, address || null, email]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    // fetch updated user details
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    res.status(200).json({
      message: "Profile updated",
      user: rows[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

/* =========================================
   UPLOAD AVATAR
========================================= */
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = req.user.id;

    const avatarUrl = `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`;
    const [result] = await db.query(
      "UPDATE users SET avatar = ? WHERE id = ?",
      [avatarUrl, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE id = ?",
      [userId]
    );

    res.status(200).json({
      message: "Avatar uploaded successfully",
      avatarUrl,
      user: rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};