// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");
const crypto = require("crypto");
const { URL } = require("url");

// ตรวจสอบ environment variables
if (!process.env.DATABASE_URL || !process.env.FB_APP_SECRET) {
  console.error("DATABASE_URL หรือ FB_APP_SECRET ไม่ได้ตั้งค่าใน .env");
  process.exit(1);
}

const app = express();
app.use(cors());

// รองรับ JSON และ urlencoded สำหรับ Facebook signed_request
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// parse DATABASE_URL
const dbUrl = new URL(process.env.DATABASE_URL);
const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port ? parseInt(dbUrl.port) : 3306,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace(/^\//, ""), // ลบ / ข้างหน้า
});

// test connection
(async () => {
  try {
    const conn = await db.getConnection();
    console.log("MySQL connected");
    conn.release();
  } catch (err) {
    console.error("MySQL connection failed:", err);
    process.exit(1);
  }
})();

// ==========================
// Facebook Login Endpoint
// ==========================
app.post("/auth/facebook", async (req, res) => {
  const { user_id } = req.body;

  if (!user_id || typeof user_id !== "string" || user_id.length > 50) {
    return res.status(400).json({ error: "Invalid user_id" });
  }

  try {
    // insert user_id หากยังไม่มี
    await db.execute("INSERT IGNORE INTO users (user_id) VALUES (?)", [
      user_id,
    ]);
    res.json({ success: true, user_id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ==========================
// Facebook Data Deletion Callback
// ==========================
app.post("/auth/facebook/delete", async (req, res) => {
  const signed_request = req.body.signed_request;
  if (!signed_request) {
    return res.status(400).json({ error: "signed_request is required" });
  }

  let data;
  try {
    data = parseSignedRequest(signed_request, process.env.FB_APP_SECRET);
  } catch (err) {
    console.error("Invalid signed_request:", err);
    return res.status(400).json({ error: "Invalid signed_request" });
  }

  const user_id = data.user_id;
  if (!user_id) {
    return res
      .status(400)
      .json({ error: "user_id not found in signed_request" });
  }

  try {
    // บันทึกการลบข้อมูล
    const confirmation_code = user_id; // หรือ random string
    await db.execute(
      "INSERT INTO deletion_log (confirmation_code) VALUES (?)",
      [confirmation_code]
    );

    // ลบข้อมูลผู้ใช้
    await db.execute("DELETE FROM users WHERE user_id = ?", [user_id]);

    // ส่ง JSON กลับ Facebook
    res.json({
      url: "http://localhost:5173/deletion",
      confirmation_code: user_id,
    });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).json({ error: "Database error" });
  }
});
app.get("/deletion-status/:code", async (req, res) => {
  const code = req.params.code;
  try {
    const [rows] = await db.execute(
      "SELECT * FROM deletion_log WHERE confirmation_code = ?",
      [code]
    );
    res.json({ deleted: rows.length > 0 });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

// ==========================
// ฟังก์ชัน decode signed_request
// ==========================
function parseSignedRequest(signed_request, secret) {
  const [encoded_sig, payload] = signed_request.split(".");
  const sig = Buffer.from(encoded_sig, "base64").toString("binary");
  const data = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));

  // ตรวจสอบ signature
  const expected_sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("binary");

  if (sig !== expected_sig) {
    throw new Error("Invalid signature");
  }

  return data;
}

// ==========================
// Start server
// ==========================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
