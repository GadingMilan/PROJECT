// server/scripts/check-reports.js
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

async function checkReports() {
  const connection = await mysql.createConnection({
    host,
    user,
    password,
    database: dbName,
    port,
  });

  try {
    const [rows] = await connection.query("SELECT * FROM reports LIMIT 1");
    console.log("=== REPORT ROW ===");
    if (rows.length > 0) {
      console.log(rows[0]);
      console.log("Keys:", Object.keys(rows[0]));
    } else {
      console.log("No reports found in database.");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await connection.end();
  }
}

checkReports();
