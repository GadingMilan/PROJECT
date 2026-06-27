// server/data/users.js

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "users.json");

const defaultUsers = [
  {
    id: 1,
    name: "Super Admin",
    email: "superadmin@gmail.com",
    password: "123456",
    role: "superadmin",
  },

  {
    id: 2,
    name: "Admin",
    email: "admin@gmail.com",
    password: "123456",
    role: "admin",
  },

  {
    id: 3,
    name: "User",
    email: "user@gmail.com",
    password: "123456",
    role: "user",
  },
];

let users = [];

try {
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, "utf-8");
    users = JSON.parse(data);
  } else {
    users = [...defaultUsers];
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), "utf-8");
  }
} catch (error) {
  console.error("Failed to load users data, using defaults:", error);
  users = [...defaultUsers];
}

export const saveUsers = () => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save users data:", error);
  }
};

export default users;