// server/scripts/run-migrations.js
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
  console.log("Connecting to MySQL database '%s' at %s:%d...", dbName, host, port);
  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      user,
      password,
      database: dbName,
      port,
    });
  } catch (error) {
    console.error("CRITICAL: Failed to connect to database. Please make sure MySQL is running and configured correctly in .env.");
    console.error(error.message);
    process.exit(1);
  }

  try {
    console.log("Checking columns in 'users' table...");

    // Check status column
    const [statusCols] = await connection.query("SHOW COLUMNS FROM users LIKE 'status'");
    if (statusCols.length === 0) {
      console.log("- Adding 'status' column to 'users' table...");
      await connection.query("ALTER TABLE users ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'Active'");
      console.log("  Successfully added 'status' column.");
    } else {
      console.log("- Column 'status' already exists, skipping.");
    }

    // Check headquarters column
    const [hqCols] = await connection.query("SHOW COLUMNS FROM users LIKE 'headquarters'");
    if (hqCols.length === 0) {
      console.log("- Adding 'headquarters' column to 'users' table...");
      await connection.query("ALTER TABLE users ADD COLUMN headquarters VARCHAR(255) DEFAULT NULL");
      console.log("  Successfully added 'headquarters' column.");
    } else {
      console.log("- Column 'headquarters' already exists, skipping.");
    }

    console.log("Creating 'likes', 'comments', and 'messages' tables if they do not exist...");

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
    console.log("- Table 'likes' verified/created.");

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
    console.log("- Table 'comments' verified/created.");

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
    console.log("- Table 'messages' verified/created.");

    console.log("Migrations applied successfully!");
  } catch (error) {
    console.error("Error during migrations:", error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();
