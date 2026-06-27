// server/scripts/migrate.js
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

async function runMigration() {
  console.log("Connecting to database:", dbName, "at", host);
  const connection = await mysql.createConnection({
    host,
    user,
    password,
    database: dbName,
    port,
  });

  try {
    console.log("Checking if 'senderId' column already exists in 'notifications'...");
    const [columns] = await connection.query("SHOW COLUMNS FROM notifications LIKE 'senderId'");
    
    if (columns.length === 0) {
      console.log("Adding 'senderId' column to 'notifications' table...");
      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN senderId INT DEFAULT NULL,
        ADD CONSTRAINT fk_notifications_sender 
          FOREIGN KEY (senderId) REFERENCES users(id) 
          ON DELETE SET NULL
      `);
      console.log("Column 'senderId' and foreign key constraint successfully added!");
    } else {
      console.log("Column 'senderId' already exists.");
    }
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await connection.end();
  }
}

runMigration();
