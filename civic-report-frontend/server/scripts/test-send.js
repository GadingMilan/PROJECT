// server/scripts/test-send.js
import jwt from "jsonwebtoken";
import fetch from "node-fetch"; // Node 24 supports native fetch, let's try native fetch or axios

async function testSend() {
  // Generate Admin JWT token (ID = 2, role = 'admin')
  const token = jwt.sign(
    {
      id: 2,
      role: "admin",
    },
    "SECRET_KEY",
    {
      expiresIn: "1h",
    }
  );

  console.log("Generated Admin Token:", token);

  try {
    const res = await fetch("http://localhost:5000/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        receiverId: 3, // User ID
        content: "Halo, ini adalah pesan tes dari Admin mengenai laporan Anda.",
      }),
    });

    console.log("Response Status:", res.status);
    const data = await res.json();
    console.log("Response Data:", data);
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

testSend();
