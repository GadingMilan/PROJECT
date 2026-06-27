// server/server.js
import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

// Test DB Connection
pool.getConnection()
  .then((conn) => {
    console.log("Database connection successful!");
    conn.release();
  })
  .catch((err) => {
    console.error("WARNING: Could not connect to MySQL database.");
    console.error("Please make sure your MySQL server is running on port 3306 and configured correctly in .env.");
    console.error("Error details:", err.message);
  });

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});