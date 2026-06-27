// server/scripts/check-db.js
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

async function checkDb() {
  const connection = await mysql.createConnection({
    host,
    user,
    password,
    database: dbName,
    port,
  });

  try {
    const [users] = await connection.query("SELECT id, name, email, role FROM users");
    console.log("=== USERS ===");
    console.table(users);

    const [messages] = await connection.query("SELECT * FROM messages ORDER BY id DESC LIMIT 5");
    console.log("=== RECENT MESSAGES ===");
    console.table(messages);

    const [notifications] = await connection.query("SELECT * FROM notifications ORDER BY id DESC LIMIT 5");
    console.log("=== RECENT NOTIFICATIONS ===");
    console.table(notifications);

  } catch (error) {
    console.error("Error checking DB:", error);
  } finally {
    await connection.end();
  }
}

checkDb();
