import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../../.env") });

const host = process.env.DB_HOST || "localhost";
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const dbName = process.env.DB_NAME || "civic_report";
const port = parseInt(process.env.DB_PORT || "3306");

async function main() {
  console.log("Connecting to MySQL server at %s:%d...", host, port);
  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      user,
      password,
      port,
    });
  } catch (error) {
    console.error("CRITICAL: Failed to connect to MySQL server. Please make sure your MySQL server is running!");
    console.error(error.message);
    process.exit(1);
  }

  try {
    console.log("Creating database '%s' if not exists...", dbName);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.end();

    // Reconnect to the specific database
    connection = await mysql.createConnection({
      host,
      user,
      password,
      database: dbName,
      port,
    });

    console.log("Creating tables...");

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        nik VARCHAR(50) DEFAULT NULL,
        phone VARCHAR(50) DEFAULT NULL,
        address VARCHAR(255) DEFAULT NULL,
        avatar VARCHAR(255) DEFAULT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Active',
        headquarters VARCHAR(255) DEFAULT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'users' created or verified.");

    // Create reports table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        location VARCHAR(255) NOT NULL,
        latitude DOUBLE NOT NULL,
        longitude DOUBLE NOT NULL,
        image VARCHAR(255) DEFAULT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        citizenId INT NOT NULL,
        createdAt VARCHAR(50) NOT NULL,
        FOREIGN KEY (citizenId) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'reports' created or verified.");

    // Create notifications table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        time VARCHAR(50) NOT NULL DEFAULT 'Just now',
        type VARCHAR(50) NOT NULL DEFAULT 'review',
        userId INT NOT NULL,
        \`read\` TINYINT(1) NOT NULL DEFAULT 0,
        senderId INT DEFAULT NULL,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'notifications' created or verified.");

    // Create likes table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS likes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        reportId VARCHAR(50) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_report (userId, reportId),
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reportId) REFERENCES reports(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'likes' created or verified.");

    // Create comments table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        reportId VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reportId) REFERENCES reports(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'comments' created or verified.");

    // Create messages table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        senderId INT NOT NULL,
        receiverId INT NOT NULL,
        content TEXT NOT NULL,
        isRead TINYINT(1) NOT NULL DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (receiverId) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("- Table 'messages' created or verified.");

    // Seed default users if users table is empty
    const [rows] = await connection.query("SELECT COUNT(*) as count FROM users");
    if (rows[0].count === 0) {
      console.log("Seeding default users...");
      const defaultUsers = [
        {
          name: "Super Admin",
          email: "superadmin@gmail.com",
          password: "123456",
          role: "superadmin",
        },
        {
          name: "Admin",
          email: "admin@gmail.com",
          password: "123456",
          role: "admin",
        },
        {
          name: "User",
          email: "user@gmail.com",
          password: "123456",
          role: "user",
        },
      ];

      for (const u of defaultUsers) {
        await connection.query(
          "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
          [u.name, u.email, u.password, u.role]
        );
      }
      console.log("Successfully seeded default users.");
    } else {
      console.log("Users table already has data, skipping seed.");
    }

    console.log("Database initialization completed successfully!");
  } catch (error) {
    console.error("Error during database initialization:", error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();
