// server/data/reports.js

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "reports.json");

let reports = [];

try {
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, "utf-8");
    reports = JSON.parse(data);
  } else {
    reports = [];
    fs.writeFileSync(filePath, JSON.stringify(reports, null, 2), "utf-8");
  }
} catch (error) {
  console.error("Failed to load reports, using empty array:", error);
  reports = [];
}

export const saveReports = () => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(reports, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save reports:", error);
  }
};

export default reports;
