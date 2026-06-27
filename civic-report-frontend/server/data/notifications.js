// server/data/notifications.js

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "notifications.json");

let notifications = [];

try {
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, "utf-8");
    notifications = JSON.parse(data);
  } else {
    notifications = [];
    fs.writeFileSync(filePath, JSON.stringify(notifications, null, 2), "utf-8");
  }
} catch (error) {
  console.error("Failed to load notifications, using empty array:", error);
  notifications = [];
}

export const saveNotifications = () => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(notifications, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save notifications:", error);
  }
};

export default notifications;
